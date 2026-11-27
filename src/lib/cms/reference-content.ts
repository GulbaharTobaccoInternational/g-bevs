import type { Content, MediaSlot } from "./model";
const media = (file: string, alt = ""): MediaSlot => ({
  src: `/assets/reference/${file}`,
  alt,
  fit: "contain",
  x: 50,
  y: 50,
});
/** Verified visual-reference mappings. Called for new seeds and the versioned local migration. */
export function applyReferenceContent(id: string, c: Content) {
  const s = (name: string) => c.sections.find((s) => s.id === name)!;
  if (id === "home")
    Object.assign(s("hero").media, {
      scene: media("group-scene.webp"),
      logo: media("gulbahar.svg", "Gulbahar General Trading Ltd"),
      sippySceneProduct: media(
        "group-sippy.webp",
        "Sippy Mango and Tropical Fruit Drink",
      ),
      chillupSceneProduct: media(
        "group-chillup.webp",
        "Chillup Lemon and Lime",
      ),
      milanoSceneProduct: media(
        "group-milano.webp",
        "Milano Classic Energy Drink",
      ),
    });
  if (id === "home") s("hero").fields.sceneSlogan = "LIVE\nCHILL";
  if (id === "milano")
    s("identity").media.logo = media("milano-logo.webp", "Milano");
  if (id === "mango-nectar") {
    Object.assign(s("hero").media, {
      product: media("mango-pack.webp", "Sippy Chaunsa Mango Nectar"),
      fruit: media("mango-round.webp"),
      fruit1: media("mango-round.webp"),
      fruit2: media("mango-round.webp"),
      fruit3: media("mango-round.webp"),
    });
    s("hero").fields.flavour = "CHAUNSA";
    s("refreshment").media.scene = media(
      "mango-life-scene.webp",
      "Mango nectar with mangoes, ice and leaves",
    );
    s("every-day").media.scene = media(
      "mango-daily-scene.webp",
      "Mango juice glass with fresh mangoes",
    );
  }
  if (c.theme === "sippy" && s("hero") && s("flavour-notes")) {
    const b = s("flavour-notes");
    Object.assign(b.media, {
      item1: s("hero").media.fruit,
      item2: media("benefit-ice.webp"),
      item3: media("benefit-leaf.webp"),
      item4: media("benefit-splash.webp"),
    });
    if (id === "mango-nectar") b.media.item1 = media("benefit-mango.webp");
    if (id === "tropical-drink")
      Object.assign(b.media, {
        item1: { ...media(""), src: "/assets/guava.webp" },
        item2: { ...media(""), src: "/assets/mango-top.webp" },
        item3: { ...media(""), src: "/assets/orange.webp" },
        item4: media("benefit-splash.webp"),
      });
  }
  if (id === "chillup-home") {
    for (const [section, file] of [
      ["hero", "chillup-hero"],
      ["pure", "chillup-podium"],
      ["citrus", "chillup-citrus"],
    ])
      s(section).media.scene = media(file + "-scene.webp");
    s("hero").media.productOverlay = s("hero").media.product;
    s("pure").media.productOverlay = s("pure").media.product;
    delete s("pure").fields.button;
    delete s("pure").fields.href;
    Object.assign(s("pure").fields, {
      side1Title: "REFRESHING TASTE",
      side1Body: "Sharp lemon lime\nwith a crisp finish.",
      side2Title: "ENERGIZING FIZZ",
      side2Body: "Bubbles that energize\nyour every moment.",
      side3Title: "MADE TO CHILL",
      side3Body: "Whether it’s a party or\na break, Chillup fits in.",
    });
    Object.assign(s("citrus").fields, {
      benefit1: "NO ARTIFICIAL\nCOLOURS",
      benefit1Body: "Only natural flavours",
      benefit2: "QUALITY\nINGREDIENTS",
      benefit2Body: "Selected with care",
      benefit3: "TRUSTED\nBRAND",
      benefit3Body: "Loved by thousands",
      benefit4: "RECYCLABLE\nCAN",
      benefit4Body: "Better for tomorrow",
      benefit5: "PERFECTLY\nCARBONATED",
      benefit5Body: "For a crisp, refreshing taste",
    });
  }
  if (id === "milano-home") {
    for (const [section, file] of [
      ["hero", "milano-hero"],
      ["classic", "milano-classic"],
      ["two-sides", "milano-variants"],
      ["motion", "milano-motion"],
    ])
      s(section).media.scene = media(file + "-scene.webp");
    s("hero").media.productOverlay = s("hero").media.product;
    s("classic").media.productOverlay = s("classic").media.product;
    delete s("classic").fields.button;
    delete s("classic").fields.href;
    Object.assign(s("classic").fields, {
      benefit1Body: "For instant boost",
      benefit2Body: "For endurance",
      benefit3Body: "For daily energy",
    });
    Object.assign(s("two-sides").fields, {
      body: "Choose your power.\nSame Milano. Different drive.",
      greenBody: "Clean. Strong.\nNaturally energizing.",
      button: "GET IN TOUCH",
      href: "#contact",
    });
  }
  return c;
}
