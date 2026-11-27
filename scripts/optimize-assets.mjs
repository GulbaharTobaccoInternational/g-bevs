import fs from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
const directory =
  process.env.GBEVS_SOURCE_ASSETS ||
  [
    new URL("../source-assets/", import.meta.url),
    new URL("../../sippy-homepage-archive/source-assets/", import.meta.url),
  ]
    .map((url) => fileURLToPath(url))
    .find(existsSync);
if (!directory) {
  throw new Error(
    "Set GBEVS_SOURCE_ASSETS to the folder with the artwork masters.",
  );
}
const outputDirectory = new URL("../public/assets/", import.meta.url);
const report = [];
for (const file of await fs.readdir(directory)) {
  if (!file.endsWith(".png")) continue;
  const source = path.join(directory, file);
  const target = new URL(file.replace(".png", ".webp"), outputDirectory);
  const before = (await fs.stat(source)).size;
  const metadata = await sharp(source).metadata();
  const limit = file === "landscape.png" ? 2400 : 2048;
  await sharp(source)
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
