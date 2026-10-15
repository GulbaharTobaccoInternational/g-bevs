import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
const directory = new URL("../source-assets/", import.meta.url);
const outputDirectory = new URL("../public/assets/", import.meta.url);
const report = [];
for (const file of await fs.readdir(directory)) {
  if (!file.endsWith(".png")) continue;
  const source = new URL(file, directory);
  const target = new URL(file.replace(".png", ".webp"), outputDirectory);
  const before = (await fs.stat(source)).size;
  const metadata = await sharp(fileURLToPath(source)).metadata();
  const limit = file === "landscape.png" ? 2400 : 2048;
  await sharp(fileURLToPath(source))
    .resize({
      width: limit,
      height: limit,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality: 94, alphaQuality: 100, effort: 6 })
    .toFile(fileURLToPath(target));
  report.push({
    source: file,
    output: path.basename(fileURLToPath(target)),
    originalBytes: before,
    deliveredBytes: (await fs.stat(target)).size,
    originalWidth: metadata.width,
    originalHeight: metadata.height,
  });
}
await fs.writeFile(
  new URL("../docs/asset-optimization.json", import.meta.url),
  JSON.stringify(report, null, 2),
);
console.log(
  JSON.stringify(
    {
      files: report.length,
      originalBytes: report.reduce((n, a) => n + a.originalBytes, 0),
      deliveredBytes: report.reduce((n, a) => n + a.deliveredBytes, 0),
    },
    null,
    2,
  ),
);
