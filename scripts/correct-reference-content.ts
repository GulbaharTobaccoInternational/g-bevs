/** One-time local visual migration. Retains authored fields, prior revisions, users and translations. Stop the local server before running. */
import { readFile, readdir, stat, writeFile, mkdir } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { database } from "../src/lib/cms/db";
import { initialDocuments } from "../src/lib/cms/seed";
import { referenceFonts } from "../src/lib/cms/reference-fonts";
import { saveDraft, publish, getDraft } from "../src/lib/cms/service";
import type { Content, User, Draft } from "../src/lib/cms/model";
async function main() {
  if (process.env.DATABASE_URL)
    throw Error("This migration is scoped to the local review database.");
  const db = await database();
  const users = await db.query<User>(
    "SELECT * FROM users WHERE role='administrator' LIMIT 1",
  );
  const user = users.rows[0];
  if (!user) throw Error("Local administrator missing");
  const before = (await db.query<Draft>("SELECT * FROM drafts")).rows;
  for (const font of referenceFonts) {
    const info = await stat("public" + font.src);
    await db.query(
      "INSERT INTO media(id,name,src,mime,bytes,kind,metadata) VALUES($1,$2,$3,$4,$5,'font',$6) ON CONFLICT (id) DO NOTHING",
      [
        font.id,
        font.name,
        font.src,
        font.src.endsWith(".ttf") ? "font/ttf" : "font/woff2",
        info.size,
        JSON.stringify(font),
      ],
    );
  }
  await mkdir(".data/visual-correction-backups", { recursive: true });
  await writeFile(
    `.data/visual-correction-backups/${Date.now()}.json`,
    JSON.stringify(before),
  );
  for (const file of await readdir("public/assets/reference")) {
    const src = "/assets/reference/" + file;
    if (
      (await db.query("SELECT id FROM media WHERE src=$1", [src])).rows.length
    )
      continue;
    const m = await sharp("public" + src).metadata();
    const st = await stat("public" + src);
    await db.query(
      "INSERT INTO media(id,name,src,mime,width,height,bytes,alpha,kind) VALUES($1,$2,$3,$4,$5,$6,$7,$8,'image')",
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
  const previous = JSON.parse(
    await readFile("docs/visual-correction/previous-seed.json", "utf8"),
  );
  for (const entry of initialDocuments()) {
    const old = previous.find((e: any) => e.doc.id === entry.doc.id)
      ?.content as Content;
    if (!old || JSON.stringify(old) === JSON.stringify(entry.content)) continue;
    for (const locale of ["en", "fa-AF", "ps-AF"] as const) {
      const draft = await getDraft(entry.doc.id, locale);
      if (!draft) continue;
      const content = structuredClone(draft.content);
      for (const ns of entry.content.sections) {
        const cs = content.sections.find((s) => s.id === ns.id),
          os = old.sections.find((s) => s.id === ns.id);
        if (!cs || !os) continue;
        for (const [key, val] of Object.entries(ns.media)) {
          if (
            !(key in cs.media) ||
            JSON.stringify(cs.media[key]) === JSON.stringify(os.media[key])
          )
            cs.media[key] = val;
        }
        if (locale === "en") {
          for (const [key, val] of Object.entries(ns.fields)) {
            if (!(key in cs.fields) || cs.fields[key] === os.fields[key])
              cs.fields[key] = val;
          }
          for (const key of Object.keys(os.fields)) {
            if (!(key in ns.fields) && cs.fields[key] === os.fields[key])
              delete cs.fields[key];
          }
        }
      }
      if (JSON.stringify(content) === JSON.stringify(draft.content)) continue;
      const saved = await saveDraft(
        user,
        entry.doc.id,
        locale,
        content,
        draft.version,
        "draft",
        "import",
      );
      if (draft.status === "published")
        await publish(user, entry.doc.id, locale, saved.version);
      console.log(`Corrected reference mapping: ${entry.doc.id} ${locale}`);
    }
  }
}
main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
