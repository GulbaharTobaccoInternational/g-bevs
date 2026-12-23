import { test, before } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { getPublished, saveDraft, getDraft } from "../src/lib/cms/service";
import { ensureSeed } from "../src/lib/cms/seed";
import { database, connectionForEnvironment } from "../src/lib/cms/db";
import {
  authenticator,
  signIn,
  sessionUser,
  endSession,
  setupGTI,
  activate,
  manage,
} from "../src/lib/cms/accounts";
import {
  decide,
  editWorkspace,
  management,
  overview,
  rollback,
  seen,
  visualSnapshot,
} from "../src/lib/cms/visual-service";
import type { User, Locale } from "../src/lib/cms/model";
let gti: User, writer: User, other: User;
const password = () => randomBytes(24).toString("hex");
const pass = password(),
  email = "writer@example.test",
  client = "test";
async function enroll(email: string) {
  const result = await manage(gti, "invite", { name: "QA Writer", email });
  const form = { token: result.token, password: pass };
  await activate(form, client);
  await assert.rejects(activate(form, client), { status: 400 });
  const { token } = await signIn({ email, password: pass }, client);
  return (await sessionUser(token))!;
}
before(async () => {
  delete process.env.DATABASE_URL;
  delete process.env.VERCEL;
  process.env.CMS_DATA_DIR = await mkdtemp(
    path.join(tmpdir(), "gbevs-visual-"),
  );
  process.env.CMS_MFA_KEY = randomBytes(32).toString("hex");
  await ensureSeed();
  const db = await database();
  for (const sql of (await readFile("db/008_approvals.sql", "utf8"))
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean))
    await db.query(sql);
  const address = "reviewer@example.test",
    otp = authenticator(address),
    credentials = { email: address, password: password() };
  await setupGTI(
    { email: address, name: "QA GTI" },
    credentials.password,
    otp.secret.base32,
    otp.generate(),
  );
  await assert.rejects(signIn(credentials, client), { status: 401 });
  const login = {
    ...credentials,
    code: otp.generate({ timestamp: Date.now() + 30000 }),
  };
  gti = (await sessionUser((await signIn(login, client)).token))!;
  await assert.rejects(signIn(login, client), { status: 401 });
  writer = await enroll(email);
  other = await enroll("other@example.test");
});
const cursor = async (u: User) => (await overview(u)).desk.version;
const send = async (u: User) =>
  (await editWorkspace(u, { op: "submit", cursor: await cursor(u) }))
    .requestId!;
const id = "orange-nectar",
  locale = "ps-AF";
const get = async (l: Locale = locale) => (await getPublished(id, l))!.content;
async function save(
  u: User,
  value: string,
  l: Locale = locale,
  field = "heading",
) {
  const { desk, editions } = await visualSnapshot(u);
  const row = editions.find((e) => e.id === id && e.locale === l)!;
  return editWorkspace(u, {
    op: "saveChange",
    base: row.revision,
    cursor: desk.version,
    data: {
      id,
      locale: l,
      section: "refreshment",
      field,
      value,
      version: row.version,
      typography: { weight: 500 },
    },
  });
}
test("private workspaces, immutable batches, conflict detection, transactional recovery and audited rollback", async () => {
  const original = await get(),
    fa = await get("fa-AF"),
    en = await get("en");
  const d = await getDraft(id, locale);
  d.content.sections.find((s) => s.id === "details")!.fields.body =
    "Private draft";
  await saveDraft(gti, id, locale, d.content, d.version);
  const v = await cursor(writer);
  await save(writer, "تازه والی");
  await assert.rejects(editWorkspace(writer, { op: "submit", cursor: v }), {
    status: 409,
  });
  await save(writer, "تازه", "ps-AF", "item1Title");
  await save(writer, "Fresh", "en");
  assert.deepEqual(await get(), original);
  assert.deepEqual(await get("en"), en);
  const first = await send(writer);
  await save(writer, "Later");
  assert.equal((await overview(writer)).desk.changes.length, 1);
  assert.equal((await overview(gti)).requests[0].changes.length, 3);
  assert.equal((await overview(other)).requests.length, 0);
  await assert.rejects(visualSnapshot(other, first), { status: 403 });
  const preview = (await visualSnapshot(gti, first)).editions.find(
    (e) => e.id === id && e.locale === locale,
  )!;
  assert.equal(
    preview.content.sections.find((s) => s.id === "refreshment")!.fields
      .heading,
    "تازه والی",
  );
  const decision = { id: first, status: "approved", comment: "OK" };
  await assert.rejects(decide(writer, decision), { status: 403 });
  await assert.rejects(management(writer), { status: 403 });
  await assert.rejects(rollback(writer, "x", "y"), { status: 403 });
  await assert.rejects(manage(writer, "invite", {}), { status: 403 });
  await save(other, "Conflict");
  const second = await send(other);
  const db = await database();
  await db.query(
    "ALTER TABLE review_decisions ADD CONSTRAINT forced_failure CHECK(comment <> 'fail deliberately')",
  );
  await assert.rejects(
    decide(gti, { ...decision, comment: "fail deliberately" }),
    /forced_failure/,
  );
  assert.deepEqual(await get(), original);
  assert.deepEqual(await get("en"), en);
  assert.equal((await overview(writer)).requests[0].status, "pending");
  const results = await Promise.allSettled([
    decide(gti, decision),
    decide(gti, decision),
  ]);
  assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
  const live = (await get()).sections.find((s) => s.id === "refreshment")!;
  assert.equal(live.fields.heading, "تازه والی");
  assert.equal(live.elementTypography.heading.weight, 500);
  assert.equal(live.fields.item1Title, "تازه");
  assert.deepEqual(await get("fa-AF"), fa);
  assert.equal(
    (await getDraft(id, locale)).content.sections.find(
      (s) => s.id === "details",
    )!.fields.body,
    "Private draft",
  );
  assert.equal((await overview(writer)).requests[0].seen, false);
  await seen(writer, first);
  assert.equal((await overview(writer)).requests[0].seen, true);
  await assert.rejects(decide(gti, { ...decision, id: second }), {
    status: 409,
  });
  await assert.rejects(send(writer), { status: 409 });
  await decide(gti, { id: second, status: "returned", comment: "Revise" });
  await editWorkspace(other, {
    op: "revise",
    id: second,
    cursor: await cursor(other),
  });
  await save(other, "Corrected");
  await save(other, "تازه", "fa-AF");
  const third = await send(other);
  assert.equal((await overview(other)).requests[0].parent, second);
  await assert.rejects(
    editWorkspace(other, {
      op: "revise",
      id: second,
      cursor: await cursor(other),
    }),
    { status: 403 },
  );
  await decide(gti, {
    id: third,
    status: "rejected",
    comment: "Keep original",
  });
  assert.deepEqual(await get("fa-AF"), fa);
  const entry = (await overview(writer)).requests[0].changes[0];
  const current = (await management(gti)).history.find(
    (r) =>
      r.document_id === id && r.locale === locale && r.action === "approval",
  )!;
  await rollback(gti, entry.revision, current.id);
  assert.deepEqual(await get(), original);
  await assert.rejects(rollback(gti, entry.revision, current.id), {
    status: 409,
  });
  assert.ok(
    (
      await db.query(
        "SELECT actor_id FROM activity WHERE action='rollback' AND actor_id=$1",
        [gti.id],
      )
    ).rows.length,
  );
});
test("layout, navigation, footer, languages, media and malformed typography are protected", async () => {
  const edit = {
    id,
    locale,
    version: 1,
    section: "refreshment",
    field: "heading",
    value: "blocked",
    typography: {},
  };
  const attempt = (patch: object) =>
    editWorkspace(writer, {
      op: "saveChange",
      cursor: 1,
      base: "x",
      data: { ...edit, ...patch },
    });
  for (const [id, section, field] of [
    ["navigation", "main", "href"],
    ["navigation", "sippy", "presentation"],
    ["navigation", "main", "label"],
    ["navigation", "labels", "products"],
    ["settings", "identity", "email"],
    ["settings", "identity", "phone"],
    ["settings", "identity", "copyright"],
    ["milano-home", "motion", "backToTop"],
    ["milano-home", "classic", "eyebrow"],
    ["milano-home", "classic", "cta"],
    ["chillup-home", "pure", "subtitle"],
    ["orange-nectar", "hero", "footerTitle"],
    ["orange-nectar", "hero", "flavour"],
    ["orange-nectar", "hero", "product"],
    ["settings", "fonts", "english"],
    ["orange-nectar", "refreshment", "editorNote"],
    ["sippy-home", "intro", "href"],
    ["milano-home", "hero", "notAField"],
  ]) {
    await assert.rejects(attempt({ id, section, field }), { status: 403 });
  }
  for (const l of ["en", "fa-AF", "ps-AF"])
    for (const field of [
      "english",
      "dari",
      "pashto",
      "switchEnglish",
      "switchDari",
      "switchPashto",
    ])
      await assert.rejects(
        attempt({ id: "navigation", locale: l, section: "labels", field }),
        { status: 403 },
      );
  for (const patch of [
    { media: {} },
    { typography: { size: 300 } },
    { typography: { font: "unknown" } },
  ])
    await assert.rejects(attempt(patch));
  await assert.rejects(save({ ...writer, role: "administrator" }, "blocked"), {
    status: 403,
  });
});
test("account controls end sessions, prevent role escalation and throttle failures", async () => {
  const cred = { email, password: pass };
  const first = await signIn(cred, client);
  await endSession(first.token);
  assert.equal(await sessionUser(first.token), null);
  const second = await signIn(cred, client);
  const db = await database();
  await db.query(
    "UPDATE editorial_accounts SET valid_until=now()-interval '1 minute' WHERE user_id=$1",
    [writer.id],
  );
  assert.equal(await sessionUser(second.token), null);
  await assert.rejects(signIn(cred, client), { status: 401 });
  await db.query(
    "UPDATE editorial_accounts SET valid_until=NULL WHERE user_id=$1",
    [writer.id],
  );
  assert.equal((await sessionUser(second.token))?.id, writer.id);
  await manage(gti, "suspend", writer.id);
  assert.equal(await sessionUser(second.token), null);
  await assert.rejects(signIn(cred, client), { status: 401 });
  await assert.rejects(manage(gti, "suspend", gti.id), { status: 403 });
  await assert.rejects(
    manage(gti, "invite", { email, name: "QA", role: "administrator" }),
  );
  await manage(gti, "resume", writer.id);
  const third = await signIn(cred, client);
  await manage(gti, "revoke", writer.id);
  assert.equal(await sessionUser(third.token), null);
  await assert.rejects(manage(gti, "resume", writer.id), { status: 403 });
  for (let i = 0; i < 8; i++)
    await assert.rejects(signIn(cred, client), { status: 401 });
  await assert.rejects(signIn(cred, client), { status: 429 });
});

test("preview requires isolated credentials even when a production URL exists", () => {
  const stage =
    "postgresql://gbevs_preview@host/gbevs_stage?sslmode=verify-full";
  const env = {
    NODE_ENV: "test",
    VERCEL_ENV: "preview",
    DATABASE_URL: "postgresql://live/production",
  } as const;
  assert.throws(() => connectionForEnvironment(env));
  assert.throws(() =>
    connectionForEnvironment({
      ...env,
      GBEVS_STAGING_DATABASE_URL: env.DATABASE_URL,
    }),
  );
  assert.equal(
    connectionForEnvironment({ ...env, GBEVS_STAGING_DATABASE_URL: stage }),
    stage,
  );
  assert.equal(
    connectionForEnvironment({ ...env, VERCEL_ENV: "production" }),
    env.DATABASE_URL,
  );
});
