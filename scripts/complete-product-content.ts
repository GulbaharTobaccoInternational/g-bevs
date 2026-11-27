/** Local-only additive product presentation migration. Stop the local server first. */
import { mkdir, writeFile } from "node:fs/promises";
import { database } from "../src/lib/cms/db";
import { applyProductCompletion } from "../src/lib/cms/product-completion";
import {
  contentSchema,
  type Document,
  type Draft,
  type User,
} from "../src/lib/cms/model";
import { getDraft, publish, saveDraft } from "../src/lib/cms/service";

async function main() {
  if (process.env.DATABASE_URL)
    throw Error("This migration is limited to the local review database.");
  const db = await database();
  const user = (
    await db.query<User>(
      "SELECT * FROM users WHERE role='administrator' AND active=true LIMIT 1",
    )
  ).rows[0];
  if (!user) throw Error("A local administrator is required.");
  const docs = (
    await db.query<Document>(
      "SELECT * FROM documents WHERE kind='product' ORDER BY position",
    )
  ).rows;
  const before = (await db.query<Draft>("SELECT * FROM drafts")).rows;
  await mkdir(".data/product-completion-backups", { recursive: true });
  await writeFile(
    `.data/product-completion-backups/${Date.now()}.json`,
    JSON.stringify(before),
    { mode: 0o600 },
  );
  for (const doc of docs) {
    const draft = await getDraft(doc.id, "en");
    if (!draft || draft.status === "archived") continue;
    const next = applyProductCompletion(doc, structuredClone(draft.content));
    contentSchema.parse(next);
    if (JSON.stringify(next) === JSON.stringify(draft.content)) continue;
    const saved = await saveDraft(
      user,
      doc.id,
      "en",
      next,
      draft.version,
      "draft",
      "import",
    );
    // Never replace an unpublished author's edition or publish another language.
    if (draft.status === "published")
      await publish(user, doc.id, "en", saved.version);
    console.log(`Completed local English presentation: ${doc.id}`);
  }
}
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
