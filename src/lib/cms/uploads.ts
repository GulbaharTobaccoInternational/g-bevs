import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import * as fontkit from "fontkit";
import { database } from "./db";
import { audit, HttpError } from "./auth";
import type { Font, Locale, User } from "./model";
export const uploadDirectory = () =>
  process.env.CMS_UPLOAD_DIR || path.join(process.cwd(), ".data", "uploads");
export async function limitedForm(request: Request) {
  const limit = 14 * 1024 * 1024;
  if (Number(request.headers.get("content-length")) > limit)
    throw new HttpError(413, "Upload limit is 12 MB.");
  const reader = request.body?.getReader();
  if (!reader) throw new HttpError(400, "Select a file.");
  let bytes = 0;
  const chunks: Uint8Array[] = [];
  for (;;) {
    const r = await reader.read();
    if (r.done) break;
    bytes += r.value.byteLength;
    if (bytes > limit) {
      await reader.cancel();
      throw new HttpError(413, "Upload limit is 12 MB.");
    }
    chunks.push(r.value);
  }
  return new Response(Buffer.concat(chunks), {
    headers: { "content-type": request.headers.get("content-type") || "" },
  }).formData();
}
export async function storeUpload(user: User, file: File, licensed: boolean) {
  if (file.size > 12 * 1024 * 1024 || file.size < 12)
    throw new HttpError(400, "Select a file between 12 bytes and 12 MB.");
  const data = Buffer.from(await file.arrayBuffer());
  const id = randomUUID();
  let output: Buffer,
    mime: string,
    ext: string,
    width: number | null = null,
    height: number | null = null,
    alpha = false,
    kind: "font" | "image",
    metadata: unknown = {};
  if (data.toString("ascii", 0, 4) === "wOF2") {
    if (!licensed)
      throw new HttpError(
        400,
        "Confirm that you have permission to use this font.",
      );
    if (
      data.length > 4 * 1024 * 1024 ||
      data.readUInt32BE(8) !== data.length ||
      data.readUInt32BE(16) > 32 * 1024 * 1024
    )
      throw new HttpError(400, "Invalid or oversized WOFF2 font.");
    let f: fontkit.Font;
    try {
      const decoded = fontkit.create(data);
      if (!("characterSet" in decoded)) throw new Error();
      f = decoded as fontkit.Font;
    } catch {
      throw new HttpError(400, "This WOFF2 font could not be decoded.");
    }
    const samples: Record<Locale, string> = {
      en: "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz",
      "fa-AF": "ابتثجحخدذرزسشصضطظعغفقکگلمنوهیپچژ",
      "ps-AF": "ابتثجحخدذرزسشصضطظعغفقکگلمنوهیپچژټځڅډړږښڼۍېګ",
    };
    const supported = (Object.entries(samples) as [Locale, string][])
      .filter(([, chars]) =>
        [...chars].every((c) => f.hasGlyphForCodePoint(c.codePointAt(0)!)),
      )
      .map(([l]) => l);
    if (!supported.length)
      throw new HttpError(
        400,
        "This font does not cover the required English, Dari, or Pashto character set.",
      );
    kind = "font";
    ext = "woff2";
    mime = "font/woff2";
    output = data;
    metadata = {
      id,
      name: (f.fullName || file.name).slice(0, 100),
      family: `Custom-${id}`,
      src: `/media/${id}.woff2`,
      locales: supported,
      weight: "400",
      licensed: true,
    } satisfies Font;
  } else {
    if (!/\.(png|jpe?g|webp)$/i.test(file.name))
      throw new HttpError(
        400,
        "Use PNG, JPEG, WebP, or a licensed WOFF2 font. SVG uploads are not accepted.",
      );
    try {
      const m = await sharp(data, {
        limitInputPixels: 40000000,
        animated: false,
      }).metadata();
      if (
        !["png", "jpeg", "webp"].includes(m.format || "") ||
        !m.width ||
        !m.height ||
        (m.pages || 1) > 1
      )
        throw new Error();
      alpha = m.hasAlpha || false;
      const result = await sharp(data, { limitInputPixels: 40000000 })
        .rotate()
        .resize({
          width: 4096,
          height: 4096,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality: 92, alphaQuality: 100 })
        .toBuffer({ resolveWithObject: true });
      output = result.data;
      width = result.info.width;
      height = result.info.height;
    } catch {
      throw new HttpError(
        400,
        "The image is invalid, animated, or exceeds 40 megapixels.",
      );
    }
    kind = "image";
    ext = "webp";
    mime = "image/webp";
    metadata = { originalName: file.name, originalBytes: file.size };
  }
  const name = `${id}.${ext}`,
    src = `/media/${name}`;
  await (
    await database()
  ).transaction(async (tx) => {
    await tx.query(
      "INSERT INTO media(id,name,src,mime,width,height,bytes,alpha,kind,metadata,created_by) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)",
      [
        id,
        file.name.slice(0, 150),
        src,
        mime,
        width,
        height,
        output.length,
        alpha,
        kind,
        JSON.stringify(metadata),
        user.id,
      ],
    );
    // Store uploads with their metadata atomically. Serverless filesystems are ephemeral.
    await tx.query("INSERT INTO media_files(src,data) VALUES($1,$2)", [
      src,
      output,
    ]);
    await audit(tx, user.id, `upload ${kind}`, null, null, { id });
  });
  return {
    id,
    src,
    width,
    height,
    kind,
    alpha,
    metadata,
    warnings:
      kind === "image" && ((width || 0) < 1200 || (height || 0) < 800)
        ? [
            "This image is smaller than the recommended 1200 × 800 for a large composition. Review its crop and sharpness in the page preview.",
          ]
        : [],
  };
}
export async function mediaUsage(src: string) {
  const db = await database();
  return (
    await db.query<{ id: string; name: string; locale: string }>(
      "SELECT DISTINCT d.id,d.name,r.locale FROM documents d JOIN revisions r ON r.document_id=d.id WHERE r.content::text LIKE $1 UNION SELECT d.id,d.name,f.locale FROM documents d JOIN drafts f ON f.document_id=d.id WHERE f.content::text LIKE $1",
      [`%${src}%`],
    )
  ).rows;
}
export async function deleteUpload(user: User, id: string) {
  if (user.role !== "administrator")
    throw new HttpError(403, "Administrator access is required.");
  const db = await database();
  const m = (
    await db.query<{ src: string }>("SELECT src FROM media WHERE id=$1", [id])
  ).rows[0];
  if (!m) throw new HttpError(404, "Media not found.");
  if (!m.src.startsWith("/media/"))
    throw new HttpError(400, "Original assets are protected.");
  if (
    (await mediaUsage(m.src)).length ||
    (
      await db.query("SELECT id FROM revisions WHERE content::text LIKE $1", [
        `%${id}%`,
      ])
    ).rows.length ||
    (
      await db.query(
        "SELECT document_id FROM drafts WHERE content::text LIKE $1",
        [`%${id}%`],
      )
    ).rows.length
  )
    throw new HttpError(
      409,
      "This asset is used by a draft or revision and cannot be removed.",
    );
  await db.transaction(async (tx) => {
    await tx.query("DELETE FROM media WHERE id=$1", [id]);
    await audit(tx, user.id, "remove unused media", null, null, { id });
  }); /* Bytes retained for recovery; no destructive deletion. */
}
export async function readUpload(name: string, user: User | null) {
  if (!/^[a-f0-9-]+\.(webp|woff2)$/.test(name))
    throw new HttpError(404, "Not found.");
  const src = `/media/${name}`,
    db = await database();
  const m = (
    await db.query<{ mime: string; id: string }>(
      "SELECT id,mime FROM media WHERE src=$1",
      [src],
    )
  ).rows[0];
  if (!m) throw new HttpError(404, "Not found.");
  if (!user) {
    const refs = (
      await db.query(
        "SELECT p.document_id FROM publications p JOIN revisions r ON r.id=p.revision_id WHERE r.content::text LIKE $1 OR r.content::text LIKE $2",
        [`%${src}%`, `%${m.id}%`],
      )
    ).rows;
    if (!refs.length) throw new HttpError(404, "Not found.");
  }
  const stored = (
    await db.query<{ data: Uint8Array }>(
      "SELECT data FROM media_files WHERE src=$1",
      [src],
    )
  ).rows[0];
  return {
    mime: m.mime,
    data: stored
      ? Buffer.from(stored.data)
      : await readFile(
          /* turbopackIgnore: true */ path.join(
            /* turbopackIgnore: true */ uploadDirectory(),
            name,
          ),
        ),
  };
}
