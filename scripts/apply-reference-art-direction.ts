/** Local-only visual media migration; run with the app stopped. Copy is untouched. */
import { mkdir, readdir, stat, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import sharp from "sharp";
import { database } from "../src/lib/cms/db";
import { getDraft, saveDraft, publish } from "../src/lib/cms/service";
import { applyReferenceArtDirection } from "../src/lib/cms/reference-art-direction";
import type { User, Content, Locale } from "../src/lib/cms/model";
async function main() {
  if (process.env.DATABASE_URL) throw Error("Local database only");
  const db = await database();
  const user = (
    await db.query<User>(
      "SELECT * FROM users WHERE role='administrator' AND active=true LIMIT 1",
    )
  ).rows[0];
  if (!user) throw Error("Administrator missing");
  await mkdir(".data/changes-2-backups", { recursive: true });
  await writeFile(
    ".data/changes-2-backups/" + Date.now() + ".json",
    JSON.stringify({
      drafts: (await db.query("SELECT * FROM drafts")).rows,
      published: (
        await db.query(
          "SELECT p.*,r.content FROM publications p JOIN revisions r ON r.id=p.revision_id",
        )
      ).rows,
    }),
    { mode: 0o600 },
  );
  for (const file of await readdir("public/assets/reference")) {
    const src = "/assets/reference/" + file;
    const m = await sharp("public" + src).metadata(),
      st = await stat("public" + src);
    await db.query(
      "INSERT INTO media(id,name,src,mime,width,height,bytes,alpha,kind) VALUES($1,$2,$3,$4,$5,$6,$7,$8,'image') ON CONFLICT(src) DO NOTHING",
      [
        randomUUID(),
        file,
        src,
        file.endsWith(".svg") ? "image/svg+xml" : "image/webp",
        m.width,
        m.height,
        st.size,
        m.hasAlpha || false,
      ],
    );
  }
  const ids = [
    "sippy-home",
    "orange-nectar",
    "peach-nectar",
    "tropical-nectar",
    "guava-nectar",
    "mango-nectar",
    "apple-drink",
    "mango-drink",
    "colada-drink",
    "tropical-drink",
  ];
  let changed = 0,
    publications = 0;
  for (const id of ids)
    for (const locale of ["en", "fa-AF", "ps-AF"] as const) {
      const old = await getDraft(id, locale);
      if (!old) continue;
      const c = applyReferenceArtDirection(id, structuredClone(old.content));
      if (isDeepStrictEqual(c, old.content)) continue;
      const saved = await saveDraft(
        user,
        id,
        locale,
        c,
        old.version,
        "draft",
        "import",
      );
      if (old.status === "published") {
        await publish(user, id, locale, saved.version);
        publications++;
      }
      changed++;
    }
  // Apply the same media correction to public baselines without publishing any
  // pending editorial draft. All copy and publication audiences stay unchanged.
  const publicRows = (
    await db.query<{ document_id: string; locale: Locale; content: Content }>(
      "SELECT p.document_id,p.locale,r.content FROM publications p JOIN revisions r ON r.id=p.revision_id",
    )
  ).rows;
  for (const row of publicRows) {
    if (!ids.includes(row.document_id)) continue;
    const next = applyReferenceArtDirection(
      row.document_id,
      structuredClone(row.content),
    );
    if (isDeepStrictEqual(next, row.content)) continue;
    const copy = (c: Content) =>
      JSON.stringify(c.sections.map((s) => [s.id, s.fields]));
    if (copy(next) !== copy(row.content))
      throw Error("Media migration changed copy");
    await db.transaction(async (tx) => {
      const revision = randomUUID();
      await tx.query(
        "INSERT INTO revisions(id,document_id,locale,content,action,actor_id) VALUES($1,$2,$3,$4,'publish',$5)",
        [revision, row.document_id, row.locale, JSON.stringify(next), user.id],
      );
      await tx.query(
        "UPDATE publications SET revision_id=$1 WHERE document_id=$2 AND locale=$3",
        [revision, row.document_id, row.locale],
      );
      await tx.query(
        "INSERT INTO activity(id,actor_id,action,document_id,locale,details) VALUES($1,$2,'publish',$3,$4,$5)",
        [
          randomUUID(),
          user.id,
          row.document_id,
          row.locale,
          JSON.stringify({
            reason:
              "Changes 2 reference artwork correction; public copy and pending drafts preserved",
          }),
        ],
      );
    });
    publications++;
  }
  console.log(JSON.stringify({ changed, publications, copyChanged: false }));
}
main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
