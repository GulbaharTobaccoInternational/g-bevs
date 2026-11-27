import { test, before } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import sharp from "sharp";
import { database } from "../src/lib/cms/db";
import {
  bootstrapAdmin,
  checkOrigin,
  getUser,
  HttpError,
  login,
} from "../src/lib/cms/auth";
import { ensureSeed } from "../src/lib/cms/seed";
import { recordFieldSource } from "../src/lib/cms/translation-metadata";
import {
  archive,
  createDocument,
  dashboard,
  getDraft,
  getPublished,
  publish,
  restore,
  saveDraft,
  upsertUser,
} from "../src/lib/cms/service";
import {
  blankTranslation,
  contentSchema,
  translationProgress,
  type User,
} from "../src/lib/cms/model";
import {
  deleteUpload,
  mediaUsage,
  readUpload,
  storeUpload,
} from "../src/lib/cms/uploads";
let admin: User, editor: User, publisher: User, scoped: User;
before(async () => {
  delete process.env.DATABASE_URL;
  const dir = await mkdtemp(path.join(tmpdir(), "gbevs-cms-test-"));
  process.env.CMS_DATA_DIR = path.join(dir, "db");
  process.env.CMS_UPLOAD_DIR = path.join(dir, "uploads");
  await ensureSeed();
  await bootstrapAdmin("admin@example.test", "Strong-Test-Password-2026");
  admin = (await login("admin@example.test", "Strong-Test-Password-2026")).user;
  for (const [name, role, brands] of [
    ["Editor", "editor", []],
    ["Publisher", "publisher", []],
    ["Scoped", "editor", ["chillup"]],
  ] as const) {
    await upsertUser(admin, {
      email: `${name.toLowerCase()}@example.test`,
      name,
      role,
      brands: [...brands],
      active: true,
      password: "Strong-Test-Password-2026",
    });
  }
  editor = (await login("editor@example.test", "Strong-Test-Password-2026"))
    .user;
  publisher = (
    await login("publisher@example.test", "Strong-Test-Password-2026")
  ).user;
  scoped = (await login("scoped@example.test", "Strong-Test-Password-2026"))
    .user;
});
test("fresh seed prepopulates complete language editions with traceable sources", async () => {
  const snapshot = await dashboard(admin);
  for (const doc of snapshot.documents) {
    const english = snapshot.drafts.find(
      (d) => d.document_id === doc.id && d.locale === "en",
    )!;
    for (const locale of ["fa-AF", "ps-AF"] as const) {
      const translated = snapshot.drafts.find(
        (d) => d.document_id === doc.id && d.locale === locale,
      )!;
      assert.equal(
        translationProgress(english.content, translated.content).percent,
        100,
        `${doc.id}/${locale} incomplete`,
      );
      if (await getPublished(doc.id, "en"))
        assert(
          await getPublished(doc.id, locale),
          `${doc.id}/${locale} not published`,
        );
    }
  }
  const sources = snapshot.fieldSources as { source: string }[];
  for (const source of ["company-pdf", "company-powerpoint", "ai-translation"])
    assert(
      sources.some((record) => record.source === source),
      `Missing provenance for ${source}`,
    );
});
test("bootstrap is single-use; authentication rejects invalid credentials; sessions are server-side", async () => {
  await assert.rejects(
    () => bootstrapAdmin("second@example.test", "Strong-Test-Password-2026"),
    (e: unknown) => e instanceof HttpError && e.status === 409,
  );
  await assert.rejects(
    () => login("admin@example.test", "wrong"),
    (e: unknown) => e instanceof HttpError && e.status === 401,
  );
  assert.equal(await getUser("bad"), null);
  const result = await login(
    "editor@example.test",
    "Strong-Test-Password-2026",
  );
  assert.equal((await getUser(result.token))?.id, editor.id);
  const db = await database();
  assert.equal(
    (
      await db.query("SELECT * FROM sessions WHERE token_hash=$1", [
        result.token,
      ])
    ).rows.length,
    0,
  );
});
test("draft, publication and rollback remain distinct and durable", async () => {
  let d = await getDraft("sippy-home", "en");
  const original = (await getPublished("sippy-home", "en"))!.content;
  const old = (
    await (
      await database()
    ).query<{ revision_id: string }>(
      "SELECT revision_id FROM publications WHERE document_id=$1 AND locale=$2",
      ["sippy-home", "en"],
    )
  ).rows[0].revision_id;
  const next = structuredClone(d.content);
  next.sections[0].fields.heading = "Reviewed Tropical\nGoodness";
  d = await saveDraft(editor, "sippy-home", "en", next, d.version);
  assert.equal(
    (await getPublished("sippy-home", "en"))!.content.sections[0].fields
      .heading,
    original.sections[0].fields.heading,
  );
  assert.equal(
    (await getDraft("sippy-home", "en")).content.sections[0].fields.heading,
    next.sections[0].fields.heading,
  );
  await assert.rejects(
    () => publish(editor, "sippy-home", "en", d.version),
    (e: unknown) => e instanceof HttpError && e.status === 403,
  );
  d = await publish(publisher, "sippy-home", "en", d.version);
  assert.equal(
    (await getPublished("sippy-home", "en"))!.content.sections[0].fields
      .heading,
    next.sections[0].fields.heading,
  );
  d = await restore(publisher, "sippy-home", "en", old, d.version);
  assert.equal(
    (await getPublished("sippy-home", "en"))!.content.sections[0].fields
      .heading,
    next.sections[0].fields.heading,
  );
  await publish(publisher, "sippy-home", "en", d.version);
  assert.equal(
    (await getPublished("sippy-home", "en"))!.content.sections[0].fields
      .heading,
    original.sections[0].fields.heading,
  );
});
test("optimistic concurrency prevents stale writes and publishes", async () => {
  const d = await getDraft("milano-home", "en");
  await saveDraft(editor, "milano-home", "en", d.content, d.version);
  await assert.rejects(
    () => saveDraft(editor, "milano-home", "en", d.content, d.version),
    (e: unknown) => e instanceof HttpError && e.status === 409,
  );
  await assert.rejects(
    () => publish(publisher, "milano-home", "en", d.version),
    (e: unknown) => e instanceof HttpError && e.status === 409,
  );
});
test("brand permissions protect saving, publishing, revisions and dashboard drafts", async () => {
  const d = await getDraft("sippy-home", "en");
  await assert.rejects(
    () => saveDraft(scoped, "sippy-home", "en", d.content, d.version),
    (e: unknown) => e instanceof HttpError && e.status === 403,
  );
  const view = await dashboard(scoped);
  assert(!view.drafts.some((d) => d.document_id === "sippy-home"));
  assert(view.drafts.some((d) => d.document_id === "chillup-home"));
  await assert.rejects(
    () => upsertUser(editor, { name: "x" }),
    (e: unknown) => e instanceof HttpError && e.status === 403,
  );
});
test("prefilled translations remain independent and cannot publish incomplete drafts", async () => {
  const en = await getDraft("chillup-home", "en");
  for (const locale of ["fa-AF", "ps-AF"] as const) {
    let d = await getDraft("chillup-home", locale);
    assert.equal(translationProgress(en.content, d.content).percent, 100);
    const publishedBefore = await getPublished("chillup-home", locale);
    assert(publishedBefore);
    d.content = blankTranslation(en.content);
    d.content.title = "آزمایش";
    d.content.sections[0].fields.heading = "ازموینه";
    d = await saveDraft(editor, "chillup-home", locale, d.content, d.version);
    assert.equal(
      (await getDraft("chillup-home", locale)).content.sections[0].fields
        .heading,
      "ازموینه",
    );
    assert.deepEqual(
      (await getPublished("chillup-home", locale))!.content,
      publishedBefore.content,
    );
    await assert.rejects(
      () => publish(publisher, "chillup-home", locale, d.version),
      (e: unknown) => e instanceof HttpError && e.status === 400,
    );
  }
  assert.equal(
    (await getDraft("chillup-home", "en")).content.title,
    en.content.title,
  );
});
test("editor notes remain editorial metadata and do not block translations", async () => {
  const doc = await createDocument(admin, {
    name: "Editorial note fixture",
    slug: "editorial-note-fixture",
    kind: "page",
    brand: null,
  });
  let en = await getDraft(doc.id, "en");
  en.content.sections[0].fields.editorNote =
    "Creative copy proposal; review before release.";
  const blank = blankTranslation(en.content);
  assert.equal(
    blank.sections[0].fields.editorNote,
    en.content.sections[0].fields.editorNote,
  );
  assert.deepEqual(translationProgress(en.content, blank), {
    total: 2,
    done: 0,
    percent: 0,
  });
  en = await saveDraft(editor, doc.id, "en", en.content, en.version);
  let translated = await getDraft(doc.id, "ps-AF");
  assert.equal(
    translated.content.sections[0].fields.editorNote,
    en.content.sections[0].fields.editorNote,
  );
  translated.content.title = "د ازموینې پاڼه";
  translated.content.sections[0].fields.editorNote = "";
  translated = await saveDraft(
    editor,
    doc.id,
    "ps-AF",
    translated.content,
    translated.version,
  );
  await assert.rejects(
    () => publish(publisher, doc.id, "ps-AF", translated.version),
    (e: unknown) => e instanceof HttpError && e.status === 400,
  );
  translated.content.sections[0].fields.heading = "د ازموینې سرلیک";
  assert.equal(
    translationProgress(en.content, translated.content).percent,
    100,
  );
  translated = await saveDraft(
    editor,
    doc.id,
    "ps-AF",
    translated.content,
    translated.version,
  );
  await publish(publisher, doc.id, "ps-AF", translated.version);
  assert.equal(
    (await getPublished(doc.id, "ps-AF"))!.content.sections[0].fields.heading,
    "د ازموینې سرلیک",
  );
});
test("field provenance changes only for text edits and remains administrator-only", async () => {
  const doc = await createDocument(admin, {
    name: "Text provenance fixture",
    slug: "text-provenance-fixture",
    kind: "page",
    brand: null,
  });
  const db = await database();
  const original = "Company supplied original";
  await recordFieldSource(db, {
    documentId: doc.id,
    sectionId: "hero",
    field: "heading",
    locale: "en",
    value: "Text provenance fixture",
    source: "company-pdf",
    originalValue: original,
    sourceReference: "Company PDF, page 1",
    reviewStatus: "company-provided",
  });
  let draft = await getDraft(doc.id, "en");
  draft.content.sections[0].typography.size = 36;
  draft = await saveDraft(editor, doc.id, "en", draft.content, draft.version);
  const company = (
    await db.query<{ source: string; updated_at: string }>(
      "SELECT source,updated_at FROM content_field_sources WHERE document_id=$1 AND field='heading'",
      [doc.id],
    )
  ).rows[0];
  assert.equal(company.source, "company-pdf");
  assert.equal((await dashboard(editor)).fieldSources.length, 0);
  assert(
    (await dashboard(admin)).fieldSources.some(
      (row: any) => row.document_id === doc.id,
    ),
  );
  draft.content.sections[0].fields.heading = "A newer team edit";
  draft = await saveDraft(editor, doc.id, "en", draft.content, draft.version);
  const edited = (
    await db.query<{
      source: string;
      value: string;
      original_value: string;
      updated_at: string;
    }>(
      "SELECT * FROM content_field_sources WHERE document_id=$1 AND field='heading'",
      [doc.id],
    )
  ).rows[0];
  assert.equal(edited.source, "manual");
  assert.equal(edited.value, "A newer team edit");
  assert.equal(edited.original_value, original);
  await saveDraft(editor, doc.id, "en", draft.content, draft.version);
  const unchanged = (
    await db.query<{ updated_at: string }>(
      "SELECT updated_at FROM content_field_sources WHERE document_id=$1 AND field='heading'",
      [doc.id],
    )
  ).rows[0];
  assert.deepEqual(unchanged.updated_at, edited.updated_at);
});
test("language font IDs are shared configuration and coverage is still enforced", async () => {
  const english = await getDraft("settings", "en");
  const originalFonts = english.content.sections.find((s) => s.id === "fonts")!;
  assert.deepEqual(
    blankTranslation(english.content).sections.find((s) => s.id === "fonts")!
      .fields,
    originalFonts.fields,
  );
  for (const locale of ["fa-AF", "ps-AF"] as const) {
    let translated = await getDraft("settings", locale);
    const fontSettings = translated.content.sections.find(
      (s) => s.id === "fonts",
    )!;
    for (const key of Object.keys(fontSettings.fields))
      fontSettings.fields[key] = "";
    translated = await saveDraft(
      admin,
      "settings",
      locale,
      translated.content,
      translated.version,
    );
    translated = await publish(admin, "settings", locale, translated.version);
    assert(await getPublished("settings", locale));
    translated.content.sections.find((s) => s.id === "fonts")!.fields.dari =
      "prata";
    translated = await saveDraft(
      admin,
      "settings",
      locale,
      translated.content,
      translated.version,
    );
    await assert.rejects(
      () => publish(admin, "settings", locale, translated.version),
      (e: unknown) => e instanceof HttpError && e.status === 400,
    );
  }
});
test("unsafe destinations, typography and invalid schemas are rejected", async () => {
  const d = await getDraft("sippy-home", "en");
  d.content.sections[0].fields.href = "javascript:alert(1)";
  assert.equal(contentSchema.safeParse(d.content).success, false);
  d.content.sections[0].fields.href = "//evil.test";
  assert.equal(contentSchema.safeParse(d.content).success, false);
  d.content.sections[0].fields.href = "/en";
  d.content.sections[0].typography.size = 900;
  assert.equal(contentSchema.safeParse(d.content).success, false);
  assert.throws(() =>
    checkOrigin(
      new Request("http://localhost/api/cms", {
        headers: { origin: "https://evil.test" },
      }),
    ),
  );
});
test("image decoding rejects disguised files, warns on dimensions, protects usage and drafts", async () => {
  await assert.rejects(() =>
    storeUpload(
      editor,
      new File(["<svg><script>bad</script></svg>"], "bad.png"),
      false,
    ),
  );
  const bytes = await sharp({
    create: { width: 120, height: 80, channels: 4, background: "#009944" },
  })
    .png()
    .toBuffer();
  const image = await storeUpload(
    editor,
    new File([bytes], "small.png"),
    false,
  );
  assert.equal(image.width, 120);
  assert(image.warnings.length > 0);
  await assert.rejects(() => readUpload(image.src.split("/").pop()!, null));
  let d = await getDraft("milano-home", "en");
  d.content.sections[0].media.product = {
    src: image.src,
    alt: "Test product",
    fit: "contain",
    x: 25,
    y: 75,
  };
  d = await saveDraft(editor, "milano-home", "en", d.content, d.version);
  assert((await mediaUsage(image.src)).length > 0);
  await assert.rejects(
    () => deleteUpload(admin, image.id),
    (e: unknown) => e instanceof HttpError && e.status === 409,
  );
  await publish(publisher, "milano-home", "en", d.version);
  assert.equal(
    (await readUpload(image.src.split("/").pop()!, null)).mime,
    "image/webp",
  );
});
test("licensed WOFF2 fonts are decoded and language glyph coverage is checked", async () => {
  const bytes = await readFile("public/fonts/noto-naskh-arabic.woff2"),
    file = new File([bytes], "noto.woff2");
  await assert.rejects(() => storeUpload(admin, file, false));
  const f = await storeUpload(admin, file, true);
  assert.equal(f.kind, "font");
  const m = f.metadata as { locales: string[] };
  assert(m.locales.includes("fa-AF"));
  assert(m.locales.includes("ps-AF"));
  await assert.rejects(() =>
    storeUpload(
      admin,
      new File([Buffer.from("wOF2invalid-invalid-invalid")], "fake.woff2"),
      true,
    ),
  );
});
test("product creation is unpublished and archive preserves revisions", async () => {
  const doc = await createDocument(editor, {
    name: "Test product",
    slug: "products/test-product",
    kind: "product",
    brand: "sippy",
  });
  assert.equal(await getPublished(doc.id, "en"), null);
  let d = await getDraft(doc.id, "en");
  d = await publish(publisher, doc.id, "en", d.version);
  assert(await getPublished(doc.id, "en"));
  await archive(publisher, doc.id, "en", d.version);
  assert.equal(await getPublished(doc.id, "en"), null);
  assert(
    (
      await (
        await database()
      ).query("SELECT id FROM revisions WHERE document_id=$1", [doc.id])
    ).rows.length > 0,
  );
});
test("disabled user sessions are revoked and self-demotion is denied", async () => {
  const session = await login(
    "editor@example.test",
    "Strong-Test-Password-2026",
  );
  await upsertUser(admin, { ...editor, active: false });
  assert.equal(await getUser(session.token), null);
  await assert.rejects(
    () => upsertUser(admin, { ...admin, role: "editor" }),
    (e: unknown) => e instanceof HttpError && e.status === 400,
  );
});

test("new source navigation slots appear as blank translation drafts without publishing", async () => {
  const en = await getDraft("navigation", "en");
  const fa = await getDraft("navigation", "fa-AF");
  const publishedBefore = await getPublished("navigation", "fa-AF");
  const content = structuredClone(en.content);
  content.sections.push({
    id: "new-link",
    name: "New link",
    layout: "links",
    visible: true,
    order: 10,
    fields: { label: "New reference link", href: "/en/chillup" },
    media: {},
    typography: {},
    elementTypography: {},
  });
  await saveDraft(admin, "navigation", "en", content, en.version);
  const synced = await getDraft("navigation", "fa-AF");
  assert.equal(synced.version, fa.version + 1);
  assert.equal(
    synced.content.sections.find((s) => s.id === "new-link")!.fields.label,
    "",
  );
  assert.equal(
    synced.content.sections.find((s) => s.id === "new-link")!.fields.href,
    "/en/chillup",
  );
  assert.deepEqual(
    (await getPublished("navigation", "fa-AF"))?.content,
    publishedBefore?.content,
  );
  await assert.rejects(
    () => saveDraft(admin, "navigation", "fa-AF", fa.content, fa.version),
    (e: unknown) => e instanceof HttpError && e.status === 409,
  );
});
