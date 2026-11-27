/** Read-only local database validation; stop the application before running. */
import assert from "node:assert/strict";
import { writeFile, mkdir } from "node:fs/promises";
import { database } from "../src/lib/cms/db";
import { getDraft, getPublished, listDocuments } from "../src/lib/cms/service";
import { translationProgress, locales } from "../src/lib/cms/model";
async function main() {
  if (process.env.DATABASE_URL) throw Error("Local review only");
  const docs = await listDocuments(),
    rows = [];
  for (const doc of docs) {
    const en = await getDraft(doc.id, "en");
    if (!en) continue;
    for (const locale of locales) {
      const d = await getDraft(doc.id, locale);
      assert(d, `${doc.id}/${locale} missing`);
      const p = translationProgress(en.content, d.content);
      assert.equal(p.percent, 100, `${doc.id}/${locale} incomplete`);
      const enPub = await getPublished(doc.id, "en"),
        pub = await getPublished(doc.id, locale);
      if (enPub) assert(pub, `${doc.id}/${locale} publication missing`);
      rows.push({
        document: doc.id,
        locale,
        percent: p.percent,
        fields: p.total,
        published: !!pub,
      });
    }
  }
  const db = await database();
  const sources = (
    await db.query<{ source: string; count: string }>(
      "SELECT source,count(*) AS count FROM content_field_sources GROUP BY source",
    )
  ).rows;
  await mkdir("docs/november-corrections", { recursive: true });
  await writeFile(
    "docs/november-corrections/content-completeness.json",
    JSON.stringify({ rows, sources }, null, 2),
  );
  console.log(
    JSON.stringify({
      editions: rows.length,
      complete: rows.filter((r) => r.percent === 100).length,
      published: rows.filter((r) => r.published).length,
      sources,
    }),
  );
}
main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
