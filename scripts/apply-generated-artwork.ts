/** Local artwork integration. Stop the application before running. */
import { readdir, stat, mkdir, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { database } from "../src/lib/cms/db";
import {
  applyGeneratedArtwork,
  productFlavourArtwork,
} from "../src/lib/cms/generated-artwork";
import { getDraft, saveDraft, publish } from "../src/lib/cms/service";
import type { User, Draft } from "../src/lib/cms/model";
async function main() {
  if (process.env.DATABASE_URL) throw Error("Local review only");
  const db = await database();
  const user = (
    await db.query<User>(
      "SELECT * FROM users WHERE role='administrator' AND active=true LIMIT 1",
    )
  ).rows[0];
  if (!user) throw Error("Administrator missing");
  await mkdir(".data/artwork-backups", { recursive: true });
  await writeFile(
    `.data/artwork-backups/${Date.now()}.json`,
    JSON.stringify((await db.query<Draft>("SELECT * FROM drafts")).rows),
    { mode: 0o600 },
  );
  for (const file of await readdir("public/assets/generated")) {
    const src = "/assets/generated/" + file,
      m = await sharp("public" + src).metadata(),
      st = await stat("public" + src);
    await db.query(
      "INSERT INTO media(id,name,src,mime,width,height,bytes,alpha,kind) VALUES($1,$2,$3,'image/webp',$4,$5,$6,$7,'image') ON CONFLICT(src) DO NOTHING",
      [
        randomUUID(),
        "Sippy " + file,
        src,
        m.width,
        m.height,
        st.size,
        m.hasAlpha || false,
      ],
    );
  }
  let changed = 0;
  for (const id of Object.keys(productFlavourArtwork))
    for (const locale of ["en", "fa-AF", "ps-AF"] as const) {
      const old = await getDraft(id, locale);
      if (!old) continue;
      const next = applyGeneratedArtwork(id, structuredClone(old.content));
      if (JSON.stringify(next) === JSON.stringify(old.content)) continue;
      const saved = await saveDraft(
        user,
        id,
        locale,
        next,
        old.version,
        "draft",
        "import",
      );
      if (old.status === "published")
        await publish(user, id, locale, saved.version);
      changed++;
    }
  console.log(JSON.stringify({ artworkEditionsUpdated: changed }));
}
main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
