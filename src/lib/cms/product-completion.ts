import type { Content, Document, MediaSlot, Section } from "./model";

const note =
  "Creative copy proposal — review wording before public launch. Ingredients, nutrition and health claims have not been added or verified.";
const promoHeadlines: Record<string, [string, string]> = {
  "orange-nectar": [
    "Orange, with a sunny side.",
    "Pour a brighter orange moment.",
  ],
  "peach-nectar": ["Peach in full colour.", "Make room for a peach moment."],
  "tropical-nectar": [
    "A whole world of fruit.",
    "Bright fruit. Brilliant moments.",
  ],
  "guava-nectar": [
    "Go your own guava way.",
    "A little guava. A great little pause.",
  ],
  "apple-drink": [
    "Apple, with a fresh outlook.",
    "Turn the page. Take an apple break.",
  ],
  "mango-drink": [
    "Mango made for your moment.",
    "Bring a little mango to the day.",
  ],
  "colada-drink": [
    "Mango meets the colada mood.",
    "A tropical twist on your day.",
  ],
  "tropical-drink": [
    "Let your tropical side out.",
    "A colourful escape, one sip away.",
  ],
  "milano-classic": [
    "Classic character. Your own rhythm.",
    "Make your next moment Milano.",
  ],
  "chillup-lemon-lime": [
    "Lemon, lime and a moment to unwind.",
    "Bring on the Chillup moment.",
  ],
};
const asset = (src: string, alt = ""): MediaSlot => ({
  src,
  alt,
  fit: "contain",
  x: 50,
  y: 50,
});
const section = (
  id: string,
  name: string,
  layout: Section["layout"],
  order: number,
  fields: Record<string, string>,
  media: Record<string, MediaSlot>,
): Section => ({
  id,
  name,
  layout,
  order,
  visible: true,
  fields: { ...fields, editorNote: note },
  media,
  typography: {},
  elementTypography: {},
});

/** The supplied peach and grape/berry nectar artwork has no matching isolated fruit. */
function removeUnverifiedSeedFruit(
  doc: Pick<Document, "id">,
  content: Content,
) {
  if (!["peach-nectar", "tropical-nectar"].includes(doc.id)) return;
  const oldMango = (slot?: MediaSlot) =>
    slot?.src === "/assets/mango-cut.webp" &&
    slot.alt === "" &&
    slot.fit === "contain" &&
    slot.x === 50 &&
    slot.y === 50;
  for (const s of content.sections) {
    // Only repair the exact old default or our own generated presentation slots.
    if (s.id !== "hero" && s.fields.editorNote !== note) continue;
    for (const key of ["fruit", "fruit1", "fruit2", "fruit3"])
      if (oldMango(s.media[key])) delete s.media[key];
    if (s.id === "flavour-notes" && oldMango(s.media.item1)) {
      const pack = content.sections.find((s) => s.id === "hero")?.media.product;
      if (pack) s.media.item1 = structuredClone(pack);
    }
  }
}

/** Add presentation copy and verified source artwork without replacing authored content. */
export function applyProductCompletion(
  doc: Pick<Document, "id" | "kind" | "brand" | "name">,
  content: Content,
) {
  if (doc.kind !== "product") return content;
  removeUnverifiedSeedFruit(doc, content);
  const hero = content.sections.find((s) => s.id === "hero");
  if (!hero?.media.product) return content;
  const sippy = doc.brand === "sippy";
  const milano = doc.brand === "milano";
  const flavour = hero.fields.flavour || doc.name;
  const name = content.title || doc.name;
  const headlines = promoHeadlines[doc.id];
  const body = sippy
    ? `Make a little room for ${name.toLowerCase()}. A fruity pause for your everyday plans, from a quiet break to time with friends.`
    : milano
      ? "Bring your own rhythm. Milano Classic is a bold companion for the moments you make your own."
      : "Make room for a lemon-and-lime moment. Take a pause, share the occasion and let Chillup join the day.";
  if (!hero.fields.body?.trim()) {
    hero.fields.body = body;
    hero.fields.editorNote = note;
  }
  const details = content.sections.find((s) => s.id === "details");
  if (details) {
    let proposed = false;
    if (!details.fields.heading?.trim()) {
      details.fields.heading = `A moment for ${flavour}`;
      proposed = true;
    }
    if (!details.fields.body?.trim()) {
      details.fields.body = hero.fields.body;
      proposed = true;
    }
    if (proposed) details.fields.editorNote = note;
  }
  // Where no isolated fruit was supplied (e.g. peach), use the verified packshot.
  const flavourArt = hero.media.fruit || hero.media.product;
  const shared = {
    product: structuredClone(hero.media.product),
    ...(hero.media.fruit ? { fruit: structuredClone(hero.media.fruit) } : {}),
  };
  const missing = [
    section(
      "flavour-notes",
      "Flavour and moments",
      "benefits",
      2,
      {
        heading: sippy ? "Find your flavour moment" : "Make the moment yours",
        item1Title: flavour,
        item1Body: sippy
          ? "A familiar flavour with its own colourful character."
          : "An unmistakable look for your kind of occasion.",
        item2Title: "Take a pause",
        item2Body: "Make space for a break in your day.",
        item3Title: "Your own rhythm",
        item3Body: "Enjoy it your way, wherever the day takes you.",
        item4Title: "Share the moment",
        item4Body: "Bring a little more character to time together.",
      },
      {
        ...shared,
        item1: structuredClone(flavourArt),
        item2: asset("/assets/reference/benefit-ice.webp"),
        item3: asset("/assets/reference/benefit-leaf.webp"),
        item4: asset("/assets/reference/benefit-splash.webp"),
      },
    ),
    section(
      "refreshment",
      "Your everyday moments",
      "story",
      3,
      {
        heading: headlines?.[0] || "Your flavour.\nYour kind of day.",
        body: sippy
          ? `${name} brings a splash of colour to the moments between your plans.`
          : "From a change of scene to time with your favourite people, make the occasion your own.",
        item1Title: "A pause between plans",
        item2Title: "Time with friends",
        item3Title: "A change of scene",
        item4Title: "A moment of your own",
      },
      shared,
    ),
    section(
      "every-day",
      "Make every day your own",
      "story",
      4,
      {
        heading: headlines?.[1] || "A little colour.\nAn everyday moment.",
        body: "There is more than one way to enjoy the day. Find your moment and make it yours.",
        item1Title: "Pick your moment",
        item2Title: "Find your favourite",
        item3Title: "Bring your own style",
        item4Title: "Enjoy the occasion",
      },
      shared,
    ),
  ];
  for (const proposed of missing) {
    const existing = content.sections.find((s) => s.id === proposed.id);
    if (!existing) content.sections.push(proposed);
    else if (
      existing.fields.editorNote === note &&
      [
        "Your flavour.\nYour kind of day.",
        "A little colour.\nAn everyday moment.",
        "Your pace.\nYour moment.",
        "Make your next\nmoment count.",
      ].includes(existing.fields.heading)
    ) {
      existing.fields.heading = proposed.fields.heading;
    }
  }
  return content;
}
