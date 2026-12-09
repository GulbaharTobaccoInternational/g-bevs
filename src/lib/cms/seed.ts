import { releaseSippy } from "./sippy-release";
import { releaseChillup } from "./chillup-release";
import { applyReferenceArtDirection } from "./reference-art-direction";
import { applyMilano2026, milanoFonts } from "./milano-2026";
import { applyReferenceContent } from "./reference-content";
import { applyProductCompletion } from "./product-completion";
import { applyGeneratedArtwork } from "./generated-artwork";
import translationData from "../../../docs/translations/translations.json";
import {
  recordFieldSource,
  writeTextField,
  type TextSourceRecord,
} from "./translation-metadata";
import { referenceFonts } from "./reference-fonts";
import { randomUUID } from "node:crypto";
import { readdir, stat } from "node:fs/promises";
import path from "node:path";
import sharp, { type Metadata } from "sharp";
import { database } from "./db";
import {
  blankTranslation,
  locales,
  type Content,
  type Section,
  type Document,
  type MediaSlot,
} from "./model";
const img = (src: string, alt = ""): MediaSlot => ({
  src,
  alt,
  fit: "contain",
  x: 50,
  y: 50,
});
const s = (
  id: string,
  name: string,
  fields: Record<string, string>,
  media: Record<string, MediaSlot> = {},
  layout: Section["layout"] = "story",
  order = 0,
): Section => ({
  id,
  name,
  fields,
  media,
  layout,
  visible: true,
  order,
  typography: {},
  elementTypography: {},
});
const c = (
  title: string,
  theme: Content["theme"],
  sections: Section[],
  description = "",
): Content => ({
  title,
  theme,
  sections: sections.map((x, i) => ({ ...x, order: i })),
  description,
  visible: true,
  typography: {},
});
export const productSeeds = [
  ["orange-nectar", "Orange Nectar", "Orange", "", ""],
  ["peach-nectar", "Peach Nectar", "Peach", "", ""],
  ["tropical-nectar", "Tropical Nectar", "Tropical", "", ""],
  ["guava-nectar", "Guava Nectar", "Guava", "Bursting with Guava Goodness", ""],
  [
    "mango-nectar",
    "Chaunsa Mango Nectar",
    "Chaunsa",
    "Bursting with Mango Goodness",
    "Sippy Mango Nectar brings the rich, tropical taste of mango to every sip. Smooth, fruity and refreshing.",
  ],
  [
    "apple-drink",
    "Apple Fruit Drink",
    "Apple",
    "Bursting with Apple Goodness",
    "Sippy Apple Fruit Drink brings the delicious taste of apple to every sip. Light, fruity and refreshing.",
  ],
  ["mango-drink", "Mango Fruit Drink", "Mango", "", ""],
  ["colada-drink", "Mango Colada Fruit Drink", "Mango Colada", "", ""],
  ["tropical-drink", "Tropical Fruit Drink", "Tropical", "", ""],
];
const navigation = c("Website navigation", "neutral", [
  s("labels", "Navigation labels", {
    home: "Home",
    products: "Products",
    contact: "Contact",
    menuOpen: "Open menu",
    menuClose: "Close menu",
    language: "Language",
    english: "English",
    dari: "Dari",
    pashto: "Pashto",
    back: "Back to collection",
    previous: "Previous product",
    next: "Next product",
  }),
  s("main", "Main links", { label: "Home", href: "/en" }, {}, "links"),
  s(
    "sippy",
    "Sippy navigation",
    { label: "Sippy Juices", href: "/en/sippy-home-english" },
    {},
    "links",
  ),
  s(
    "chillup",
    "Chillup navigation",
    { label: "Chillup", href: "/en/chillup" },
    {},
    "links",
  ),
  s(
    "milano",
    "Milano navigation",
    { label: "Milano Energy Drinks", href: "/en/milano" },
    {},
    "links",
  ),
]);
export function initialDocuments(): Array<{
  doc: Document;
  content: Content;
  publish: boolean;
}> {
  const out: Array<{ doc: Document; content: Content; publish: boolean }> = [];
  const add = (
    id: string,
    kind: Document["kind"],
    brand: string | null,
    slug: string,
    name: string,
    content: Content,
    publish = true,
  ) =>
    out.push({
      doc: { id, kind, brand, slug, name, position: out.length },
      content,
      publish,
    });
  for (const brand of ["sippy", "chillup", "milano"] as const)
    add(
      brand,
      "brand",
      null,
      `${brand}-brand`,
      brand === "sippy" ? "Sippy" : brand === "chillup" ? "Chillup" : "Milano",
      c(
        brand === "sippy"
          ? "Sippy Juices"
          : brand === "chillup"
            ? "Chillup"
            : "Milano Energy Drinks",
        brand,
        [
          s(
            "identity",
            "Brand identity",
            {
              name:
                brand === "sippy"
                  ? "Sippy"
                  : brand === "chillup"
                    ? "Chillup"
                    : "MILANO",
              href: `/en/${brand === "sippy" ? "sippy-home-english" : brand}`,
            },
            brand === "milano"
              ? {}
              : {
                  logo: img(
                    brand === "sippy"
                      ? "/assets/logo.svg"
                      : "/assets/brands/chillup-logo.webp",
                    brand,
                  ),
                },
          ),
        ],
      ),
    );
  add("navigation", "navigation", null, "navigation", "Navigation", navigation);
  add(
    "settings",
    "settings",
    null,
    "settings",
    "Website settings",
    c("G-Bevs", "group", [
      s("identity", "Website identity", {
        name: "G-BEVS",
        category: "BEVERAGES",
        copyright: "G-Bevs",
        email: "",
        phone: "",
        translationNotice:
          "This translation is not published yet. English content is shown.",
        unavailable: "Content is being prepared.",
        back: "View English",
        draftNotice: "Draft preview — only visible to signed-in staff.",
      }),
      s("fonts", "Language typography", {
        english: "",
        dari: "noto-arabic",
        pashto: "noto-arabic",
      }),
      s("footer", "Footer links", { label: "Home", href: "/en" }, {}, "links"),
      s(
        "footer-products",
        "Footer product link",
        { label: "Products", href: "/en/sippy-home-english#products" },
        {},
        "links",
      ),
    ]),
  );
  add(
    "home",
    "page",
    null,
    "home",
    "G-Bevs landing",
    c("G-Bevs Beverages", "group", [
      s(
        "hero",
        "Brand selection",
        {
          heading: "BEVERAGES",
          sippy: "Sippy Juices",
          chillup: "Soft Drinks",
          milano: "Energy Drinks",
          sippyName: "Sippy",
          chillupName: "Chillup",
          milanoName: "MILANO",
        },
        {
          sippy: img("/assets/mango-drink.webp", "Sippy Mango Fruit Drink"),
          "sippy-second": img(
            "/assets/tropical-drink.webp",
            "Sippy Tropical Fruit Drink",
          ),
          chillupBackground: img("/assets/brands/chillup-background.webp"),
          milanoBackground: img("/assets/brands/milano-background.webp"),
          sippyName: img("/assets/logo.svg", "Sippy"),
          chillup: img(
            "/assets/brands/chillup-can.webp",
            "Chillup Lemon & Lime",
          ),
          milano: img("/assets/brands/milano-can.webp", "Milano Classic"),
          background: img("/assets/landscape.webp"),
        },
        "hero",
      ),
    ]),
  );
  add(
    "sippy-home",
    "page",
    "sippy",
    "sippy-home-english",
    "Sippy homepage",
    c(
      "Sippy Juices",
      "sippy",
      [
        s(
          "intro",
          "Tropical Goodness",
          {
            eyebrow: "Naturally",
            heading: "Tropical\nGoodness",
            subtitle: "in Every Sip",
            body: "A refreshing blend of handpicked\ntropical fruits made for every moment.",
            button: "Explore Flavors >",
            href: "/en/products/mango-nectar",
          },
          {},
          "hero",
        ),
        s(
          "benefits",
          "Product benefits",
          {
            leaf: "No Artificial\nSweeteners",
            flask: "No Artificial\nFlavours",
            fruit: "Made with\nReal Fruit",
            snow: "Best Served\nChilled",
            carton: "200 ml Convenient\nPack",
          },
          {},
          "benefits",
        ),
        s("real-fruit", "Real Fruit", {
          heading: "Real\nFruit",
          subtitle: "real refreshment",
          body: "Made with carefully selected fruits to deliver\na naturally delicious taste in every sip.",
        }),
        s("natural-flavour", "Natural Flavour", {
          heading: "Bursting\nWith",
          subtitle: "Natural Flavour",
          body: "Every carton is filled with vibrant fruit\nflavours that taste fresh and satisfying.",
        }),
        s("every-moment", "Every Moment", {
          heading: "Made\nFor",
          subtitle: "Every Moment",
          body: "Whether you're at home or on the move,\nSippy is your perfect refreshment.",
        }),
        s("artwork", "Images & decoration", {}, {}, "artwork"),
      ],
      "The interactive website of Sippy juices collection",
    ),
  );
  add(
    "milano-home",
    "page",
    "milano",
    "milano",
    "Milano homepage",
    c("Milano Energy Drinks", "milano", [
      s(
        "hero",
        "Own the Energy",
        {
          eyebrow: "OWN THE",
          heading: "ENERGY",
          subtitle: "POWER THROUGH EVERY MOMENT.",
          body: "Milano Energy Drink is crafted to fuel your mind and body with the perfect boost of caffeine, taurine and B-vitamins.",
          benefit1: "INSTANT ENERGY",
          benefit2: "ENHANCED FOCUS",
          benefit3: "BOOSTS PERFORMANCE",
          benefit4: "PREMIUM QUALITY",
        },
        {
          background: img("/assets/brands/milano-background.webp"),
          product: img(
            "/assets/brands/milano-can.webp",
            "Milano Classic Energy Drink",
          ),
        },
        "hero",
      ),
      s(
        "classic",
        "Classic Energy",
        {
          eyebrow: "01",
          heading: "CLASSIC ENERGY",
          body: "A bold blend that delivers powerful energy, sharpens focus and keeps you unstoppable.",
          benefit1: "CAFFEINE",
          benefit2: "TAURINE",
          benefit3: "B-VITAMINS",
          button: "CLASSIC ENERGY",
          href: "/en/products/milano-classic",
        },
        { product: img("/assets/brands/milano-tilted.webp", "Milano Classic") },
        "story",
      ),
      s(
        "two-sides",
        "Two Sides of Energy",
        {
          eyebrow: "TWO SIDES",
          heading: "OF ENERGY",
          body: "Choose your power.\nSame Milano. Different vibes.",
          classic: "CLASSIC",
          green: "GREEN POWER",
          classicBody: "Bold. Strong.\nUnstoppable.",
          greenBody: "Clean. Sharp.\nNaturally energizing.",
        },
        { product: img("/assets/brands/milano-can.webp", "Milano Classic") },
        "story",
      ),
      s(
        "motion",
        "Energy in Motion",
        {
          eyebrow: "ENERGY",
          heading: "IN MOTION",
          body: "For those who never slow down.\nKeep moving. Keep winning.",
        },
        { product: img("/assets/brands/milano-motion.webp", "Milano Classic") },
        "story",
      ),
    ]),
  );
  add(
    "chillup-home",
    "page",
    "chillup",
    "chillup",
    "Chillup homepage",
    c("Chillup", "chillup", [
      s(
        "hero",
        "Live Chill Live Loud",
        {
          eyebrow: "LIVE",
          heading: "CHILL",
          subtitle: "LIVE LOUD",
          body: "Carbonated refreshment\nwith bold lemon lime flavour.",
          benefit1: "REFRESHING TASTE",
          benefit2: "ENERGIZING FIZZ",
          benefit3: "MADE TO CHILL",
        },
        {
          background: img("/assets/brands/chillup-background.webp"),
          product: img(
            "/assets/brands/chillup-can.webp",
            "Chillup Lemon & Lime",
          ),
        },
        "hero",
      ),
      s(
        "pure",
        "One Flavour Pure Chill",
        {
          eyebrow: "ONE FLAVOUR",
          heading: "PURE CHILL",
          body: "Bold lemon lime. Perfectly carbonated. Made to keep you cool, wherever you go.",
          benefit1: "PERFECTLY CARBONATED",
          benefit2: "BOLD LEMON LIME",
          benefit3: "SERVE ICE COLD",
          button: "LEMON & LIME",
          href: "/en/products/chillup-lemon-lime",
        },
        {
          product: img(
            "/assets/brands/chillup-upright.webp",
            "Chillup Lemon & Lime",
          ),
        },
        "story",
      ),
      s(
        "moments",
        "The Chill Up Moment",
        {
          heading: "THE CHILL UP MOMENT",
          body: "Made for your family. Made for your guests. Made for you.",
          gatheringTitle: "FOR EVERY GATHERING",
          gatheringBody:
            "Eid, a wedding, or a simple evening at home. Chill Up belongs on every table.",
          freshTitle: "FRESH TO THE LAST SIP",
          freshBody:
            "Crisp lemon-lime taste that stays fresh from the first sip to the last drop.",
          coolTitle: "COOL IN THE HEAT",
          coolBody:
            "After a long, hot day, nothing cools you down like an ice-cold Chill Up.",
          togetherTitle: "BETTER TOGETHER",
          togetherBody:
            "Family, friends and honored guests. Share a Chill Up and make the moment one to remember.",
          subtitle: "LIVE EVERY MOMENT. CHILL UP.",
        },
        Object.fromEntries(
          ["gathering", "fresh", "cool", "together"].map((x) => [
            x,
            img(`/assets/brands/chillup-${x}.webp`),
          ]),
        ),
        "cards",
      ),
      s(
        "citrus",
        "Burst of Citrus",
        {
          eyebrow: "BURST OF",
          heading: "CITRUS",
          body: "A refreshing splash of lemon and lime\nthat awakens your senses.",
        },
        {
          background: img("/assets/brands/chillup-background.webp"),
          product: img(
            "/assets/brands/chillup-can.webp",
            "Chillup Lemon & Lime",
          ),
        },
        "story",
      ),
    ]),
  );
  for (const [asset, name, flavour, heading, body] of productSeeds)
    add(
      asset,
      "product",
      "sippy",
      `products/${asset}`,
      name,
      c(name, "sippy", [
        s(
          "hero",
          "Product presentation",
          { heading: name, flavour, body },
          {
            product: img(`/assets/${asset}.webp`, `Sippy ${name}`),
            ...(["peach-nectar", "tropical-nectar"].includes(asset)
              ? {}
              : {
                  fruit: img(
                    `/assets/${asset.includes("apple") ? "apple" : asset.includes("guava") ? "guava" : asset.includes("orange") ? "orange" : "mango-cut"}.webp`,
                  ),
                }),
          },
          "hero",
        ),
        s("details", "Product information", { heading, body }, {}, "details"),
      ]),
    );
  add(
    "milano-classic",
    "product",
    "milano",
    "products/milano-classic",
    "Milano Classic",
    c("Milano Classic", "milano", [
      s(
        "hero",
        "Product presentation",
        {
          heading: "CLASSIC ENERGY",
          flavour: "CLASSIC",
          body: "A bold blend that delivers powerful energy, sharpens focus and keeps you unstoppable.",
        },
        { product: img("/assets/brands/milano-can.webp", "Milano Classic") },
        "hero",
      ),
    ]),
  );
  add(
    "chillup-lemon-lime",
    "product",
    "chillup",
    "products/chillup-lemon-lime",
    "Lemon & Lime",
    c("Chillup Lemon & Lime", "chillup", [
      s(
        "hero",
        "Product presentation",
        {
          heading: "LEMON & LIME",
          flavour: "LEMON & LIME",
          body: "Bold lemon lime. Perfectly carbonated. Made to keep you cool, wherever you go.",
        },
        {
          background: img("/assets/brands/chillup-background.webp"),
          product: img(
            "/assets/brands/chillup-can.webp",
            "Chillup Lemon & Lime",
          ),
        },
        "hero",
      ),
    ]),
  );
  for (const [id, title] of [
    ["contact", "Contact"],
    ["faq", "FAQ"],
    ["terms", "Terms & Conditions"],
    ["careers", "Careers"],
    ["offices", "Offices"],
    ["regulations", "Regulations"],
    ["certifications", "Certifications"],
    ["permissions", "Permissions"],
  ])
    add(
      id,
      "page",
      null,
      id,
      title,
      c(title, "neutral", [
        s(
          "details",
          "Approved content",
          { heading: title, body: "" },
          {},
          "details",
        ),
      ]),
      false,
    );
  // Remaining detail-page copy is transcribed from the live reference; no invented descriptions.
  for (const [id, body, heading] of [
    [
      "guava-nectar",
      "Sippy Guava Nectar brings the sweet, distinctive taste of guava to every sip. Smooth, fruity and refreshing.",
      "Bursting with Guava Goodness",
    ],
    [
      "tropical-drink",
      "Sippy Tropical Fruit Drink brings together the goodness of tropical fruits in every sip. Light, refreshing, and full of flavor.",
      "Bursting with Tropical Goodness",
    ],
  ]) {
    const item = out.find((x) => x.doc.id === id)!;
    item.content.sections[0].fields.body = body;
    item.content.sections[1].fields.heading = heading;
  }
  for (const id of [
    "mango-nectar",
    "guava-nectar",
    "apple-drink",
    "tropical-drink",
  ]) {
    const item = out.find((x) => x.doc.id === id)!;
    item.content.sections[1].fields.body = "";
    const tropical = id === "tropical-drink";
    item.content.sections.push(
      s(
        "flavour-notes",
        "Flavour notes",
        tropical
          ? {
              item1Title: "Guava",
              item1Body: "Soft, sweet and rich in natural goodness.",
              item2Title: "Mango",
              item2Body: "Tropical sweetness that refreshes",
              item3Title: "Orange",
              item3Body: "Zesty and juicy for that citrus punch",
              item4Title: "And More",
              item4Body: "A perfect blend of tropical flavours",
            }
          : {
              item1Title:
                id === "apple-drink"
                  ? "Apple"
                  : id === "guava-nectar"
                    ? "Guava"
                    : "Mango",
              item1Body: "Soft, sweet and rich in natural goodness.",
              item2Title: "Chilled",
              item2Body: "Best enjoyed cold for a crisp refresh.",
              item3Title: "Refreshing",
              item3Body: "Light and fruity for everyday moments.",
              item4Title: "Flavour",
              item4Body: "A fruity taste made to be enjoyed.",
            },
        { fruit: item.content.sections[0].media.fruit },
        "benefits",
        2,
      ),
    );
  }
  const mango = out.find((x) => x.doc.id === "mango-nectar")!;
  mango.content.sections.push(
    s(
      "refreshment",
      "Refreshment that fits your life",
      {
        heading: "Refreshment.\nThat Fits Your Life",
        item1Title: "Perfect for any time of the day",
        item2Title: "Great mango taste the whole family loves",
        item3Title: "On-the-go convenience",
        item4Title: "Less sugar, full mango taste",
      },
      {
        product: img("/assets/mango-nectar.webp", "Sippy Chaunsa Mango Nectar"),
        fruit: img("/assets/mango-cut.webp"),
      },
      "story",
      3,
    ),
  );
  mango.content.sections.push(
    s(
      "every-day",
      "Good for every day",
      {
        heading: "Good for You.\nGood for Every Day.",
        item1Title: "Real Fruit Goodness",
        item2Title: "No Artificial Additives",
        item3Title: "Refreshing & Light",
        item4Title: "Hydrating & Energizing",
        item5Title: "200 ml Convenient Pack",
      },
      { fruit: img("/assets/mango-cut.webp") },
      "story",
      4,
    ),
  );
  for (const id of ["peach-nectar", "tropical-nectar"])
    delete out.find((x) => x.doc.id === id)!.content.sections[0].media.fruit;
  for (const entry of out) {
    applyReferenceContent(entry.doc.id, entry.content);
    applyProductCompletion(entry.doc, entry.content);
    applyGeneratedArtwork(entry.doc.id, entry.content);
    applyReferenceArtDirection(entry.doc.id, entry.content);
  }
  return out;
}
const globals = globalThis as unknown as { gBevsSeed?: Promise<void> };
export function ensureSeed() {
  return (globals.gBevsSeed ??= (async () => {
    const db = await database();
    if ((await db.query("SELECT id FROM documents LIMIT 1")).rows.length)
      return releaseSippy(db);
    const docs = initialDocuments();
    const assetFiles = await readdir("public/assets", { recursive: true });
    const sippy = docs.find((x) => x.doc.id === "sippy-home")!;
    const artwork = sippy.content.sections.find((x) => x.id === "artwork")!;
    for (const file of assetFiles.filter(
      (x) => /\.(webp|svg|webm)$/.test(x) && !x.includes("/"),
    ))
      artwork.media[file] = { ...img(`/assets/${file}`), fit: "cover" };
    await db.transaction(async (tx) => {
      await tx.query("LOCK TABLE documents IN EXCLUSIVE MODE");
      if ((await tx.query("SELECT id FROM documents LIMIT 1")).rows.length)
        return;
      for (const item of docs) {
        const d = item.doc;
        await tx.query(
          "INSERT INTO documents(id,slug,kind,brand,name,position) VALUES($1,$2,$3,$4,$5,$6)",
          [d.id, d.slug, d.kind, d.brand, d.name, d.position],
        );
        for (const locale of locales) {
          const content =
            locale === "en"
              ? structuredClone(item.content)
              : blankTranslation(item.content);
          const textRecords = (translationData as TextSourceRecord[]).filter(
            (r) => r.documentId === d.id && r.locale === locale,
          );
          for (const record of textRecords)
            writeTextField(
              content,
              record.sectionId,
              record.field,
              record.value,
            );
          await tx.query(
            "INSERT INTO drafts(document_id,locale,content,status) VALUES($1,$2,$3,$4)",
            [
              d.id,
              locale,
              JSON.stringify(
                d.id === "milano-home"
                  ? applyMilano2026(content, locale)
                  : content,
              ),
              item.publish ? "published" : "draft",
            ],
          );
          for (const record of textRecords) await recordFieldSource(tx, record);
          if (item.publish) {
            const id = randomUUID();
            await tx.query(
              "INSERT INTO revisions(id,document_id,locale,content,action) VALUES($1,$2,$3,$4,'seed')",
              [id, d.id, locale, JSON.stringify(content)],
            );
            await tx.query(
              "INSERT INTO publications(document_id,locale,revision_id) VALUES($1,$2,$3)",
              [d.id, locale, id],
            );
          }
        }
      }
      for (const file of assetFiles.filter((x) =>
        /\.(webp|svg|webm)$/.test(x),
      )) {
        const src = `/assets/${file}`,
          info = await stat(`public${src}`),
          video = file.endsWith(".webm"),
          m: Partial<Metadata> = video
            ? {}
            : await sharp(`public${src}`).metadata();
        await tx.query(
          "INSERT INTO media(id,name,src,mime,width,height,bytes,alpha,kind) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)",
          [
            randomUUID(),
            file,
            src,
            video
              ? "video/webm"
              : file.endsWith(".svg")
                ? "image/svg+xml"
                : "image/webp",
            m.width || null,
            m.height || null,
            info.size,
            m.hasAlpha || false,
            video ? "video" : "image",
          ],
        );
      }
      const fonts = [
        ...milanoFonts,
        ...referenceFonts,
        {
          id: "inter",
          name: "Inter",
          family: "Inter",
          src: "/fonts/inter-regular.woff2",
          locales: ["en"],
          weight: "400",
        },
        {
          id: "poppins",
          name: "Poppins",
          family: "Poppins",
          src: "/fonts/poppins-regular.woff2",
          locales: ["en"],
          weight: "400",
        },
        {
          id: "kaushan",
          name: "Kaushan Script",
          family: "Kaushan Script",
          src: "/fonts/kaushan-script.woff2",
          locales: ["en"],
          weight: "400",
        },
        {
          id: "noto-arabic",
          name: "Noto Naskh Arabic",
          family: "Noto Naskh Arabic",
          src: "/fonts/noto-naskh-arabic.woff2",
          locales: ["fa-AF", "ps-AF"],
          weight: "400",
        },
      ];
      for (const f of fonts)
        await tx.query(
          "INSERT INTO media(id,name,src,mime,bytes,kind,metadata) VALUES($1,$2,$3,$4,0,'font',$5)",
          [
            f.id,
            f.name,
            f.src,
            f.src.endsWith(".ttf") ? "font/ttf" : "font/woff2",
            JSON.stringify({ ...f, licensed: true }),
          ],
        );
    });
    await releaseChillup(db);
    await releaseSippy(db);
  })());
}
