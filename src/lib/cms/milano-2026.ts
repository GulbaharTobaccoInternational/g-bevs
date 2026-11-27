import type { Content, Locale } from "./model";
/** New user-authored PDF, 27 Nov 2026. English/Pashto transcribed and encoding defects corrected. */
export const milanoFonts = [
  {
    id: "milano-barlow-bold",
    name: "Milano · Barlow Condensed Bold",
    family: "Milano Barlow",
    src: "/fonts/milano/barlow-bold.ttf",
    weight: "700",
    locales: ["en"],
    licensed: true,
  },
  {
    id: "milano-barlow-black",
    name: "Milano · Barlow Condensed Black Italic",
    family: "Milano Barlow Black",
    src: "/fonts/milano/barlow-black-italic.ttf",
    weight: "900",
    locales: ["en"],
    licensed: true,
  },
  {
    id: "milano-fjalla",
    name: "Milano · Fjalla One",
    family: "Milano Fjalla",
    src: "/fonts/milano/fjalla-one.otf",
    weight: "400",
    locales: ["en"],
    licensed: true,
  },
  {
    id: "milano-bahij",
    name: "Milano · Bahij Aban Bold",
    family: "Milano Bahij",
    src: "/fonts/milano/bahij-bold.ttf",
    weight: "700",
    locales: ["fa-AF", "ps-AF"],
    licensed: true,
  },
];
const ps: Record<string, Record<string, string>> = {
  hero: {
    eyebrow: "خپله کړه",
    heading: "انرژي",
    subtitle: "هره شېبه په ځواک سره تېره کړئ.",
    body: "پیاوړی شخصیت. خپل ځانګړی ریتم.\nمیلانو د هغو شېبو لپاره چې په خپل سبک یې تېروئ.",
    benefit1: "په خپل سرعت",
    benefit2: "ستاسو راتلونکې شېبه",
    benefit3: "حرکت ته دوام ورکړئ",
    benefit4: "ځانګړی سټایل",
  },
  classic: {
    heading: "کلاسیکه انرژي",
    body: "ستاسو د ځانګړو شېبو لپاره یو پیاوړی ملګری.",
    benefit1: "شخصیت",
    benefit1Body: "په ډیزاین کې زړورتیا",
    benefit2: "شېبې",
    benefit2Body: "ستاسو د ځانګړې ورځې لپاره",
    benefit3: "سټایل",
    benefit3Body: "خپل یې کړئ",
  },
  "two-sides": {
    eyebrow: "د انرژۍ",
    heading: "دوه اړخونه",
    body: "خپل ځواک وټاکئ.\nهماغه میلانو. بېل ځواک.",
    classic: "کلاسیک",
    green: "شنه ځواک",
    classicBody: "زړور. پیاوړی.\nنه درېدوونکی.",
    greenBody: "ساده کرښې.\nپیاوړی شخصیت.",
    cta: "اړیکه ونیسئ",
  },
  motion: {
    eyebrow: "انرژي",
    heading: "په حرکت کې",
    body: "د هغو کسانو لپاره چې هېڅکله خپل سرعت نه کموي.\nحرکت ته دوام ورکړئ. بریا ته دوام ورکړئ.",
  },
};
export function applyMilano2026(c: Content, locale: Locale) {
  // This explicit redesign migration replaces legacy type overrides; pre-change
  // content (including all previous typography) is backed up before it runs.
  c.typography = {};
  const en: Record<string, Record<string, string>> = {
    hero: {
      body: "Bold character. Your own rhythm. Milano for the moments you make your own.",
      benefit1: "YOUR OWN PACE",
      benefit2: "YOUR NEXT MOMENT",
      benefit3: "KEEP MOVING",
      benefit4: "DISTINCTIVE STYLE",
    },
    classic: {
      benefit1: "CHARACTER",
      benefit1Body: "Bold by design",
      benefit2: "MOMENTS",
      benefit2Body: "For your kind of day",
      benefit3: "Style",
      benefit3Body: "Make it yours",
      body: "A bold companion for your own kind of moment.",
    },
    "two-sides": {
      body: "Choose your power.\nSame Milano. Different drive.",
      greenBody: "Clean lines.\nBold character.",
      cta: "GET IN TOUCH",
    },
    motion: {
      body: "For those who never slow down.\nKeep moving. Keep winning.",
    },
  };
  for (const s of c.sections) {
    s.typography = {};
    s.elementTypography = {};
    if (locale === "en") Object.assign(s.fields, en[s.id] || {});
    if (locale === "ps-AF") Object.assign(s.fields, ps[s.id] || {});
    // Dari stays independent: preserve existing approved text and add the one missing CTA.
    if (locale === "fa-AF" && s.id === "two-sides")
      s.fields.cta = "با ما تماس بگیرید";
    // Keep the same required field structure in each edition.
    if (s.id === "classic") s.fields.eyebrow = "01";
  }
  return c;
}
