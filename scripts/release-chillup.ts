import { database } from "../src/lib/cms/db";
import { releaseChillup } from "../src/lib/cms/chillup-release";
import { mkdir, writeFile } from "node:fs/promises";
async function main() {
  const db = await database(),
    dir = ".data/chillup-release";
  await mkdir(dir, { recursive: true, mode: 0o700 });
  const before = (
    await db.query(
      "SELECT d.*,p.revision_id AS publication FROM drafts d LEFT JOIN publications p USING(document_id,locale) WHERE d.document_id='chillup-home' ORDER BY d.locale",
    )
  ).rows;
  const sources = (
    await db.query(
      "SELECT * FROM content_field_sources WHERE document_id='chillup-home'",
    )
  ).rows;
  const file = dir + "/" + Date.now() + "-before.json";
  await writeFile(file, JSON.stringify({ before, sources }), { mode: 0o600 });
  await releaseChillup(db);
  console.log("Chillup release checked. Original editions saved in " + file);
}
main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
