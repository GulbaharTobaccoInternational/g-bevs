import type { Content, MediaSlot } from "./model";
export const productFlavourArtwork: Record<string, string> = {
  "orange-nectar": "orange",
  "peach-nectar": "peach",
  "tropical-nectar": "tropical-nectar",
  "guava-nectar": "guava",
  "mango-nectar": "mango",
  "apple-drink": "apple",
  "mango-drink": "mango",
  "colada-drink": "colada",
  "tropical-drink": "tropical-drink",
};
const media = (file: string): MediaSlot => ({
  src: "/assets/generated/" + file,
  alt: "",
  fit: "contain",
  x: 50,
  y: 50,
});
export function applyGeneratedArtwork(id: string, c: Content) {
  const f = productFlavourArtwork[id];
  if (!f) return c;
  for (const s of c.sections) {
    if (
      s.id === "flavour-notes" &&
      ["peach-nectar", "tropical-nectar"].includes(id) &&
      (!s.media.item1 || s.media.item1.src === `/assets/${id}.webp`)
    )
      s.media.item1 = media(f + "-fruit.webp");
    if (!["refreshment", "every-day"].includes(s.id) || s.media.scene) continue;
    if (!s.media.fruitComposition)
      s.media.fruitComposition = media(f + "-fruit.webp");
    if (!s.media.refreshmentArt)
      s.media.refreshmentArt = media(f + "-glass.webp");
    if (!s.media.splash)
      s.media.splash = {
        src: "/assets/orange-splash.webp",
        alt: "",
        fit: "contain",
        x: 50,
        y: 50,
      };
  }
  return c;
}
