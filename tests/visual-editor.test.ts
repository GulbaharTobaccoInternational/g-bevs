import { test, before } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { publishText, visualSnapshot } from "../src/lib/cms/visual-service";
import { getPublished, saveDraft, getDraft } from "../src/lib/cms/service";
import { stagingPublisher } from "../src/lib/cms/staging-publisher";
import { ensureSeed } from "../src/lib/cms/seed";
import { database } from "../src/lib/cms/db";

before(async () => {
  delete process.env.DATABASE_URL;
  delete process.env.VERCEL;
  process.env.CMS_DATA_DIR = await mkdtemp(
    path.join(tmpdir(), "gbevs-visual-"),
  );
  await ensureSeed();
});

test("one visual update preserves a separate private field and the other locales", async () => {
  const actor = await stagingPublisher(),
    id = "orange-nectar",
    locale = "ps-AF";
  const get = async () => (await getPublished(id, locale))!.content;
  const en = await getPublished(id, "en"),
    fa = await getPublished(id, "fa-AF"),
    before = await get();
  const d = await getDraft(id, locale);
  d.content.sections.find((s) => s.id === "details")!.fields.body =
    "Private draft";
  const next = await saveDraft(actor, id, locale, d.content, d.version);
  const edit = {
    id,
    locale,
    section: "refreshment",
    field: "heading",
    value: "تازه والی",
    version: next.version,
    typography: { weight: 500 },
  };
  const saved = await publishText(actor, edit);
  const after = await get();
  const section = before.sections.find((s) => s.id === edit.section)!;
  section.fields.heading = edit.value;
  section.elementTypography.heading = edit.typography;
  assert.deepEqual(after, before);
  assert.deepEqual(await getPublished(id, "en"), en);
  assert.deepEqual(await getPublished(id, "fa-AF"), fa);
  const draft = await getDraft(id, locale);
  assert.equal(draft.status, "draft");
  assert.equal(
    draft.content.sections.find((s) => s.id === "details")!.fields.body,
    "Private draft",
  );
  assert.equal(saved.version, draft.version);
  await assert.rejects(publishText(actor, edit), { status: 409 });
  await assert.rejects(
    publishText(actor, {
      ...edit,
      version: saved.version,
      section: "details",
      field: "body",
    }),
    { status: 409 },
  );
  const again = await publishText(actor, { ...edit, version: saved.version });
  assert.equal(again.version, saved.version);
  const result = await (
    await database()
  ).query("SELECT id FROM revisions WHERE id=$1 AND actor_id=$2", [
    draft.published_id,
    actor.id,
  ]);
  assert.equal(result.rows.length, 1);
});

test("visual editing grants no media, layout, link, settings or account access", async () => {
  const actor = await stagingPublisher(),
    { editions } = await visualSnapshot(actor);
  for (const [id, section, field] of [
    ["navigation", "main", "href"],
    ["settings", "fonts", "english"],
    ["orange-nectar", "refreshment", "editorNote"],
    ["sippy-home", "intro", "href"],
    ["milano-home", "hero", "notAField"],
  ]) {
    const e = editions.find((e) => e.id === id && e.locale === "en")!;
    await assert.rejects(
      publishText(actor, {
        id,
        section,
        field,
        value: "blocked",
        typography: {},
        version: e.version,
        locale: "en",
      }),
      { status: 403 },
    );
  }
  const nav = editions.find((e) => e.id === "navigation" && e.locale === "en")!;
  const edit = {
    id: "navigation",
    section: "labels",
    field: "products",
    value: "Explore",
    typography: {},
    version: nav.version,
    locale: "en",
  };
  await assert.rejects(publishText({ ...actor, active: false }, edit), {
    status: 403,
  });
  await assert.rejects(publishText({ ...actor, id: "other" }, edit), {
    status: 403,
  });
  await assert.rejects(publishText(actor, { ...edit, media: {} }));
  await assert.rejects(
    publishText(actor, { ...edit, typography: { size: 300 } }),
  );
  await assert.rejects(
    publishText(actor, { ...edit, typography: { font: "unknown" } }),
  );
  await publishText(actor, edit);
  assert.equal(
    (await getPublished("navigation", "en"))!.content.sections.find(
      (s) => s.id === "labels",
    )!.fields.products,
    "Explore",
  );
});

test("brand language captions publish by locale without changing group navigation or other revisions", async () => {
  const actor = await stagingPublisher();
  const get = async (locale: "en" | "fa-AF" | "ps-AF") =>
    (await getPublished("navigation", locale))!;
  const en = await get("en"),
    ps = await get("ps-AF"),
    dari = await get("fa-AF");
  const labels = dari.content.sections.find((s) => s.id === "labels")!;
  const draft = await getDraft("navigation", "fa-AF");
  const edit = {
    id: "navigation",
    section: "labels",
    field: "switchDari",
    locale: "fa-AF",
    version: draft.version,
    value: "دری",
    typography: { weight: 700, align: "center", size: 14, lineHeight: 1.3 },
  };
  await publishText(actor, edit);
  labels.fields.switchDari = edit.value;
  labels.elementTypography.switchDari = { ...edit.typography, align: "center" };
  assert.deepEqual((await get("fa-AF")).content, dari.content);
  assert.deepEqual(await get("ps-AF"), ps);
  assert.deepEqual(await get("en"), en);
  const next = await getDraft("navigation", "fa-AF");
  await assert.rejects(
    publishText(actor, { ...edit, version: next.version, field: "switchUrl" }),
    { status: 403 },
  );
});
