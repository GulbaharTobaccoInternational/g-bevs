import type { Content, MediaSlot } from "./model";
const asset = (src: string): MediaSlot => ({
  src,
  alt: "",
  fit: "contain",
  x: 50,
  y: 50,
});
/** Latest reference overrides prior generated piles in the slider only. */
export function applyReferenceArtDirection(id: string, c: Content) {
  if (id === "sippy-home") {
    const art = c.sections.find((s) => s.id === "artwork");
    if (
      art?.media["red-splash.webp"] &&
      [
        "/assets/red-splash.webp",
        "/assets/reference/red-splash-continuous.webp",
      ].includes(art.media["red-splash.webp"].src)
    )
      art.media["red-splash.webp"] = asset(
        "/assets/reference/red-splash-continuous.webp",
      );
    return c;
  }
  const s = c.sections.find((s) => s.id === "hero");
  const fruit: Record<string, string[]> = {
    "orange-nectar": [
      "reference/orange-single-original",
      "reference/orange-single-original",
      "reference/orange-single-original",
    ],
    "peach-nectar": [
      "reference/peach-single",
      "reference/peach-single",
      "reference/peach-single",
    ],
    "tropical-nectar": [
      "reference/green-apple-single",
      "reference/orange-single-original",
      "reference/guava-single-original",
    ],
    "guava-nectar": [
      "reference/guava-single-original",
      "reference/guava-single-original",
      "reference/guava-single-original",
    ],
    "mango-nectar": [
      "reference/mango-round",
      "reference/mango-round",
      "reference/mango-round",
    ],
    "apple-drink": ["apple", "apple", "apple"],
    "mango-drink": ["mango-top", "mango-top", "mango-top"],
    "colada-drink": ["mango-top", "reference/coconut-single", "mango-top"],
    "tropical-drink": [
      "reference/orange-single-original",
      "mango-top",
      "reference/guava-single-original",
    ],
  };
  if (!s || !fruit[id]) return c;
  delete s.media.fruitComposition;
  fruit[id].forEach(
    (f, i) => (s.media["fruit" + (i + 1)] = asset("/assets/" + f + ".webp")),
  );
  const original: Record<string, string> = {
    "apple-drink": "apple",
    "guava-nectar": "guava",
    "tropical-drink": "tropical",
  };
  if (original[id])
    for (const [section, n] of [
      ["refreshment", 1],
      ["every-day", 2],
    ] as const) {
      const p = c.sections.find((s) => s.id === section);
      if (p && !p.media.scene)
        p.media.scene = asset(
          "/assets/reference/" + original[id] + "-banner-" + n + ".webp",
        );
    }
  return c;
}
