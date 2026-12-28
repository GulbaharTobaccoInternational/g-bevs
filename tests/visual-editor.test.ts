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
  signIn,
  sessionUser,
  teamSession,
  endSession,
  teamRecords,
  configureTeams,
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
let gti: User, writer: User;
const password = () => randomBytes(24).toString("hex");
const pass = password(),
  review = password(),
  client = "isolated";
before(async () => {
  delete process.env.DATABASE_URL;
  delete process.env.VERCEL;
  process.env.CMS_DATA_DIR = await mkdtemp(
    path.join(tmpdir(), "gbevs-visual-"),
  );

  await ensureSeed();
  const db = await database();
  for (const path of [
    "db/008_approvals.sql",
    "db/009_approval_mail.sql",
    "db/010_smtp2go.sql",
  ])
    for (const sql of (await readFile(path, "utf8"))
      .split(";")
      .map((s) => s.trim())
      .filter(Boolean))
      await db.query(sql);
  await configureTeams(await teamRecords(pass, review));
  gti = (await sessionUser(
    (await signIn({ area: "review", password: review }, client)).token,
  ))!;
  writer = (await sessionUser(
    (await signIn({ area: "editor", password: pass }, client)).token,
  ))!;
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
  assert.equal((await overview(gti)).desk.changes.length, 0);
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
  await assert.rejects(
    decide(gti, { ...decision, status: "rejected", comment: "   " }),
    { status: 400 },
  );
  await save(writer, "Conflict");
  const second = await send(writer);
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
  assert.equal(
    (await overview(writer)).requests.find((r) => r.id === first)?.status,
    "pending",
  );
  assert.equal(
    (await db.query("select * from approval_mail where event='approved'")).rows
      .length,
    0,
  );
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
  assert.equal(
    (await overview(writer)).requests.find((r) => r.id === first)!.seen,
    false,
  );
  await seen(writer, first);
  assert.equal(
    (await overview(writer)).requests.find((r) => r.id === first)!.seen,
    true,
  );
  await assert.rejects(decide(gti, { ...decision, id: second }), {
    status: 409,
  });

  await decide(gti, { id: second, status: "rejected", comment: "Revise" });
  await editWorkspace(writer, {
    op: "revise",
    id: second,
    cursor: await cursor(writer),
  });
  await save(writer, "Corrected");
  await save(writer, "تازه", "fa-AF");
  const third = await send(writer);
  assert.equal((await overview(writer)).requests[0].parent, second);
  await assert.rejects(
    editWorkspace(writer, {
      op: "revise",
      id: second,
      cursor: await cursor(writer),
    }),
    { status: 403 },
  );
  await decide(gti, {
    id: third,
    status: "rejected",
    comment: "Keep original",
  });
  assert.deepEqual(await get("fa-AF"), fa);
  const entry = (await overview(writer)).requests.find((r) => r.id === first)!
    .changes[0];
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
test("two tabs keep independent editor and approval sessions during save, rotation and logout", async () => {
  const jar = new Map<string, { value: string }>();
  const login = async (area: "editor" | "review") => {
    const result = await signIn(
      { area, password: area === "editor" ? pass : review },
      "two-tabs",
      jar,
    );
    if (result.replaced) jar.delete(result.replaced);
    jar.set(result.name, { value: result.token });
    return result;
  };
  const editor = await login("editor");
  assert.equal(await teamSession(jar, "review"), null);
  const reviewer = await login("review");
  assert.notEqual(editor.name, reviewer.name);
  const user = (await teamSession(jar, "editor"))!.user;
  assert.equal(user.id, writer.id);
  const before = await overview(user);
  const result = await save(user, "Two open tabs", "en");
  const index = result.desk.changes.findIndex(
    (c) => c.value === "Two open tabs",
  );
  assert.ok(index >= 0);
  await editWorkspace(user, {
    op: "discard",
    index,
    cursor: result.desk.version,
  });
  assert.deepEqual((await overview(user)).desk.changes, before.desk.changes);
  await assert.rejects(management(user), { status: 403 });
  await login("review");
  assert.equal(await sessionUser(reviewer.token), null);
  assert.equal((await teamSession(jar, "editor"))?.user.id, writer.id);
  await endSession(editor.token);
  assert.equal(await teamSession(jar, "editor"), null);
  assert.equal((await teamSession(jar, "review"))?.user.id, gti.id);
  await endSession((await teamSession(jar, "review"))!.token);
});
test("password separation, rotation, strict login input, logout and throttling", async () => {
  const cred = { area: "editor", password: pass };
  await assert.rejects(teamRecords(pass, pass));
  await assert.rejects(teamRecords(pass, "short"));
  await assert.rejects(signIn({ ...cred, role: "administrator" }, client));
  await assert.rejects(signIn({ ...cred, area: "review" }, client), {
    status: 401,
  });
  await assert.rejects(signIn({ ...cred, password: review }, client), {
    status: 401,
  });
  const first = await signIn(cred, client);
  await endSession(first.token);
  assert.equal(await sessionUser(first.token), null);
  const second = await signIn(cred, client);
  await configureTeams(await teamRecords(password(), password()));
  assert.equal(await sessionUser(second.token), null);
  for (let i = 0; i < 8; i++)
    await assert.rejects(signIn(cred, "rate-limit"), { status: 401 });
  await assert.rejects(signIn(cred, "rate-limit"), { status: 429 });
});
test("preview requires isolated credentials even when a production URL exists", () => {
  const stage =
    "postgresql://gbevs_simple_preview@host/gbevs_simple?sslmode=verify-full";
  const env = {
    NODE_ENV: "test",
    VERCEL_ENV: "preview",
    DATABASE_URL: "postgresql://live/production",
  } as const;
  assert.throws(() => connectionForEnvironment(env));
  assert.throws(() =>
    connectionForEnvironment({
      ...env,
      GBEVS_SIMPLE_DATABASE_URL: env.DATABASE_URL,
    }),
  );
  assert.equal(
    connectionForEnvironment({ ...env, GBEVS_SIMPLE_DATABASE_URL: stage }),
    stage,
  );
  assert.equal(
    connectionForEnvironment({ ...env, VERCEL_ENV: "production" }),
    env.DATABASE_URL,
  );
});
