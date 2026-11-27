import fs from "node:fs/promises";
import sharp from "sharp";
import { fileURLToPath } from "node:url";
const dir = fileURLToPath(new URL(".", import.meta.url));
const rows = JSON.parse(await fs.readFile(dir + "production-checks.json"));
const width = Number(process.argv[2] || 390),
  chunk = 1250,
  tileWidth = width > 1200 ? 1200 : width;
for (const locale of ["en", "fa-AF", "ps-AF"]) {
  const tiles = [];
  for (const r of rows.filter(
    (r) => r.width === width && r.locale === locale,
  )) {
    const file = `${dir}screenshots/final-${locale}-${r.page}-${width}.png`,
      m = await sharp(file).metadata();
    for (let top = 0; top < m.height; top += chunk) {
      const input = await sharp(file)
        .extract({
          left: Math.max(0, (width - tileWidth) / 2),
          top,
          width: tileWidth,
          height: Math.min(chunk, m.height - top),
        })
        .resize({ width: 390 })
        .jpeg({ quality: 90 })
        .toBuffer();
      tiles.push({ input, label: `${locale} / ${r.page} / y${top}` });
    }
  }
  for (let n = 0; n < tiles.length; n += 5) {
    const batch = tiles.slice(n, n + 5);
    const layers = [];
    for (let i = 0; i < batch.length; i++)
      layers.push(
        { input: batch[i].input, left: i * 400, top: 25 },
        {
          input: Buffer.from(
            `<svg width="390" height="23"><text x="3" y="16" font-family="Arial" font-size="13">${width}px / ${batch[i].label}</text></svg>`,
          ),
          left: i * 400,
          top: 0,
        },
      );
    await sharp({
      create: {
        width: 2000,
        height: Math.ceil((chunk * 390) / tileWidth) + 35,
        channels: 3,
        background: "white",
      },
    })
      .composite(layers)
      .jpeg({ quality: 90 })
      .toFile(`${dir}screenshots/flow-${width}-${locale}-${n / 5 + 1}.jpg`);
  }
  console.log({
    width,
    locale,
    tiles: tiles.length,
    sheets: Math.ceil(tiles.length / 5),
  });
}
