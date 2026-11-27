/** Local, reversible correction of the ten banner fields requested in the annotated PDF.
 * Stop the managed local server first. Pass explicit locales, e.g. en or fa-AF ps-AF. */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { database } from "../src/lib/cms/db";
import {
  locales,
  type Draft,
  type Locale,
  type User,
} from "../src/lib/cms/model";
import {
  getDraft,
  getPublished,
  publish,
  saveDraft,
} from "../src/lib/cms/service";
import {
  recordFieldSource,
  type TextSourceRecord,
} from "../src/lib/cms/translation-metadata";

async function main() {
  assert(
    !process.env.DATABASE_URL,
    "Only the local review database may be changed.",
  );
  assert(
    !process.env.CMS_DATA_DIR ||
      path.resolve(process.env.CMS_DATA_DIR) === path.resolve(".data/postgres"),
    "Unexpected CMS data directory.",
  );
  try {
    execFileSync(
      "/usr/sbin/lsof",
      ["-t", "-nP", "-iTCP:3000", "-sTCP:LISTEN"],
      { stdio: "pipe" },
    );
    throw Error("Stop the local server before opening its database.");
  } catch (error) {
    if ((error as { status?: number }).status !== 1) throw error;
  }
  const selected = [...new Set(process.argv.slice(2))] as Locale[];
  assert(
    selected.length && selected.every((l) => locales.includes(l)),
    "Pass only explicit locales: en, fa-AF, ps-AF.",
  );
  const records = JSON.parse(
    await readFile("docs/precision-layout/chillup-banner-source.json", "utf8"),
  ) as TextSourceRecord[];
  assert(
    records.length === 30 &&
      records.every(
        (r) =>
          r.documentId === "chillup-home" &&
          r.sectionId === "citrus" &&
          /^benefit[1-5](Body)?$/.test(r.field) &&
          typeof r.value === "string",
      ),
    "Only the reviewed banner fields are allowed.",
  );
  const db = await database();
  const before = (await db.query<Draft>("SELECT * FROM drafts")).rows;
  const publications = (await db.query("SELECT * FROM publications")).rows;
  const sources = (await db.query("SELECT * FROM content_field_sources")).rows;
  const user = (
    await db.query<User>(
      "SELECT * FROM users WHERE role='administrator' AND active=true LIMIT 1",
    )
  ).rows[0];
  assert(user, "A local administrator is required.");
  // Complete every preflight check before saving the first edition.
  for (const locale of selected) {
    const draft = await getDraft("chillup-home", locale);
    const current = await getPublished("chillup-home", locale);
    assert(
      draft.status === "published" && current,
      "Preserve unpublished edits. The target edition must already be published.",
    );
    assert.deepEqual(
      draft.content,
      current.content,
      "The target edition contains unpublished content.",
    );
    const group = records.filter((r) => r.locale === locale);
    assert(
      group.length === 10 && new Set(group.map((r) => r.field)).size === 10,
    );
    const fields = draft.content.sections.find(
      (s) => s.id === "citrus",
    )!.fields;
    for (const r of group)
      assert(
        fields[r.field] === r.value ||
          r.initialValues?.includes(fields[r.field]),
        `Preserve unmatched CMS edit in ${locale}/${r.field}.`,
      );
  }
  const dir = ".data/precision-layout-backups";
  await mkdir(dir, { recursive: true, mode: 0o700 });
  const stamp = Date.now();
  await writeFile(
    `${dir}/${stamp}-before.json`,
    JSON.stringify({ drafts: before, publications, sources }),
    { mode: 0o600 },
  );
  const changed: string[] = [];
  for (const locale of selected) {
    const draft = await getDraft("chillup-home", locale);
    const content = structuredClone(draft.content);
    const fields = content.sections.find((s) => s.id === "citrus")!.fields;
    const group = records.filter((r) => r.locale === locale);
    for (const r of group) fields[r.field] = r.value;
    if (JSON.stringify(content) !== JSON.stringify(draft.content)) {
      const saved = await saveDraft(
        user,
        "chillup-home",
        locale,
        content,
        draft.version,
        "draft",
        "import",
      );
      await publish(user, "chillup-home", locale, saved.version);
      changed.push(locale);
    }
    await db.transaction(async (tx) => {
      for (const record of group) await recordFieldSource(tx, record);
    });
  }
  const after = (await db.query<Draft>("SELECT * FROM drafts")).rows;
  for (const original of before) {
    const result = after.find(
      (r) =>
        r.document_id === original.document_id && r.locale === original.locale,
    )!;
    const strip = (draft: Draft) => {
      const c = structuredClone(draft.content);
      if (
        draft.document_id === "chillup-home" &&
        selected.includes(draft.locale)
      ) {
        const f = c.sections.find((s) => s.id === "citrus")!.fields;
        for (const r of records.filter((r) => r.locale === draft.locale))
          delete f[r.field];
      }
      return c;
    };
    assert.deepEqual(
      strip(result),
      strip(original),
      `Unexpected content change in ${original.document_id}/${original.locale}.`,
    );
  }
  const afterPublications = (
    await db.query<{ document_id: string; locale: Locale }>(
      "SELECT * FROM publications",
    )
  ).rows;
  assert.equal(
    afterPublications.length,
    publications.length,
    "Publication membership must not change.",
  );
  const audit = {
    selected,
    changed,
    contentOutsideBanner: "unchanged",
    draftEditions: after.length,
    publicationCount: afterPublications.length,
    sourceRecords: selected.length * 10,
    reviewStatus: "needs-review",
    backup: `${dir}/${stamp}-before.json`,
  };
  await writeFile(
    `${dir}/${stamp}-audit.json`,
    JSON.stringify(audit, null, 2),
    { mode: 0o600 },
  );
  console.log(JSON.stringify(audit));
}
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
