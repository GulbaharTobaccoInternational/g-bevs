/** One-time local-only, backed-up migration to the user's eight-page Milano redesign. */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises";
import { createHash, randomUUID } from "node:crypto";
import sharp from "sharp";
import { database } from "../src/lib/cms/db";
import { applyMilano2026, milanoFonts } from "../src/lib/cms/milano-2026";
import { getDraft, saveDraft, publish } from "../src/lib/cms/service";
import { locales, type User } from "../src/lib/cms/model";
import { recordFieldSource } from "../src/lib/cms/translation-metadata";

async function main() {
  assert(
    !process.env.DATABASE_URL && !process.env.CMS_DATA_DIR,
    "Only the default local CMS may be migrated.",
  );
  try {
    execFileSync(
      "/usr/sbin/lsof",
      ["-t", "-nP", "-iTCP:3000", "-sTCP:LISTEN"],
      { stdio: "pipe" },
    );
    throw Error("Stop the local website before opening PGlite.");
  } catch (e) {
    if ((e as { status?: number }).status !== 1) throw e;
  }
  const db = await database();
  const user = (
    await db.query<User>(
      "SELECT * FROM users WHERE role='administrator' AND active=true LIMIT 1",
    )
  ).rows[0];
  assert(user, "Existing administrator required.");
  const outside = async () =>
    JSON.stringify(
      (
        await db.query(
          "SELECT d.*,p.revision_id FROM drafts d LEFT JOIN publications p ON p.document_id=d.document_id AND p.locale=d.locale WHERE d.document_id!='milano-home' ORDER BY d.document_id,d.locale",
        )
      ).rows,
    );
  const before = await outside();
  const dir = ".data/milano-rebuild-2026-11-27";
  await mkdir(dir, { recursive: true, mode: 0o700 });
  const stamp = Date.now();
  await writeFile(
    `${dir}/${stamp}-before.json`,
    JSON.stringify({
      drafts: (
        await db.query("SELECT * FROM drafts WHERE document_id='milano-home'")
      ).rows,
      publications: (
        await db.query(
          "SELECT * FROM publications WHERE document_id='milano-home'",
        )
      ).rows,
      provenance: (
        await db.query(
          "SELECT * FROM content_field_sources WHERE document_id='milano-home'",
        )
      ).rows,
    }),
    { mode: 0o600 },
  );
  for (const font of milanoFonts) {
    const bytes = await stat("public" + font.src);
    await db.query(
      "INSERT INTO media(id,name,src,mime,bytes,kind,metadata) VALUES($1,$2,$3,$4,$5,'font',$6) ON CONFLICT(src) DO NOTHING",
      [
        font.id,
        font.name,
        font.src,
        font.src.endsWith(".otf") ? "font/otf" : "font/ttf",
        bytes.size,
        JSON.stringify(font),
      ],
    );
  }
  for (const file of await readdir("public/assets/milano-2026")) {
    const src = "/assets/milano-2026/" + file,
      m = await sharp("public" + src).metadata();
    await db.query(
      "INSERT INTO media(id,name,src,mime,width,height,bytes,alpha,kind) VALUES($1,$2,$3,$4,$5,$6,$7,$8,'image') ON CONFLICT(src) DO NOTHING",
      [
        randomUUID(),
        "Milano 2026 · " + file,
        src,
        file.endsWith("svg") ? "image/svg+xml" : "image/webp",
        m.width,
        m.height,
        (await stat("public" + src)).size,
        m.hasAlpha || false,
      ],
    );
  }
  for (const locale of locales) {
    const draft = await getDraft("milano-home", locale);
    assert(draft);
    const content = applyMilano2026(structuredClone(draft.content), locale);
    if (JSON.stringify(content) !== JSON.stringify(draft.content)) {
      const saved = await saveDraft(
        user,
        "milano-home",
        locale,
        content,
        draft.version,
        "draft",
        "import",
      );
      await publish(user, "milano-home", locale, saved.version);
    }
    for (const s of content.sections)
      for (const [field, value] of Object.entries(s.fields)) {
        if (/(href|url|destination)$/i.test(field) || field === "editorNote")
          continue;
        if (locale === "fa-AF" && field !== "cta") continue;
        await recordFieldSource(db, {
          documentId: "milano-home",
          sectionId: s.id,
          field,
          locale,
          value,
          source: locale === "fa-AF" ? "ai-translation" : "company-pdf",
          sourceReference:
            locale === "fa-AF"
              ? "Existing Dari translation retained; missing CTA translated for the Nov 2026 design."
              : "Milano Can reference PDF.pdf, 27 November 2026; encoding defects corrected against rendered text.",
          reviewStatus:
            locale === "fa-AF" ? "needs-review" : "company-provided",
        });
      }
  }
  assert.equal(
    await outside(),
    before,
    "All other documents/publication pointers must remain untouched.",
  );
  await writeFile(
    `${dir}/${stamp}-result.json`,
    JSON.stringify({
      otherEditionsUnchanged: true,
      outsideMilanoSha256: createHash("sha256").update(before).digest("hex"),
      updatedLocales: locales,
    }),
  );
  console.log(
    JSON.stringify({
      milanoLocales: locales,
      allOtherDraftsAndPublicationPointers: "unchanged",
      backupDirectory: dir,
    }),
  );
}
main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
