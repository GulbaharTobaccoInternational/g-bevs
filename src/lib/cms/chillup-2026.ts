import type { Content, Locale } from "./model";

const en = {
  hero: {
    eyebrow: "Live",
    heading: "CHILL",
    subtitle: "Live Loud",
    body: "Carbonated refreshment\nwith bold lemon lime flavor",
    benefit1: "REFRESHING TASTE",
    benefit2: "ENERGISING FIZZ",
    benefit3: "MADE TO CHILL",
  },
  pure: {
    eyebrow: "ONE FLAVOUR",
    heading: "PURE CHILL",
    body: "Bold lemon lime. Perfectly carbonated. Made to keep you cool, wherever you go.",
    benefit1: "PERFECTLY CARBONATED",
    benefit2: "BOLD LEMON LIME",
    benefit3: "ENJOY ICE COLD",
    side1Title: "REFRESHING TASTE",
    side1Body: "Sharp lemon lime with a crisp finish.",
    side2Title: "ENERGIZING FIZZ",
    side2Body: "Bubbles that energize your every moment.",
    side3Title: "MADE TO CHILL",
    side3Body: "Whether it’s a party or a break, Chillup fits in.",
  },
  moments: {
    heading: "THE CHILLUP MOMENT",
    body: "Made for your family. Made for your guests. Made for you.",
    gatheringTitle: "FOR EVERY GATHERING",
    gatheringBody:
      "Eid, a wedding, or a simple evening at home. Chill Up belongs on every table",
    freshTitle: "FRESH TO THE LAST SIP",
    freshBody:
      "Crisp lemon-lime taste that stays fresh from the first sip to the last drop",
    coolTitle: "COOL IN THE HEAT",
    coolBody:
      "Eid, a wedding, or a simple evening at home. Chill Up belongs on every table",
    togetherTitle: "BETTER TOGETHER",
    togetherBody:
      "Family, friends and honoured guests. Share a Chill Up and make the moment one to remember.",
    subtitle: "LIVE EVERY MOMENT. CHILL UP.",
  },
  citrus: {
    eyebrow: "BURST OF",
    heading: "CITRUS",
    body: "A refreshing splash of lemon and lime\nthat awakens your senses.",
    benefit1: "NO ARTIFICIAL\nCOLORS",
    benefit1Body: "Only natural flavours",
    benefit2: "QUALITY\nINGREDIENTS",
    benefit2Body: "Selected with care",
    benefit3: "TRUSTED\nBRAND",
    benefit3Body: "Loved by thousands",
    benefit4: "RECYCLABLE\nCAN",
    benefit4Body: "Better for tomorrow",
    benefit5: "PERFECTLY\nCARBONATED",
    benefit5Body: "Crisp and refreshing",
  },
};
const ps: typeof en = {
  hero: {
    eyebrow: "ژوند وکړئ",
    heading: "په ارامۍ",
    subtitle: "په جوش ژوند وکړئ",
    body: "ګاز لرونکی تازه کوونکی څښاک\nد لیمو او شنه لیمو په پیاوړي خوند",
    benefit1: "تازه کوونکی خوند",
    benefit2: "انرژي بښونکي بلبلونه",
    benefit3: "د ارامۍ لپاره جوړ شوی",
  },
  pure: {
    eyebrow: "یو خوند",
    heading: "خالصه تازګي",
    body: "د لیمو او شنه لیمو پیاوړی خوند.\nپه مناسبه اندازه ګاز لرونکی.\nهر چېرې چې ځئ، تازه مو ساتي.",
    benefit1: "په مناسبه اندازه ګاز لرونکی",
    benefit2: "د لیمو پیاوړی خوند",
    benefit3: "یخ یې وڅښئ",
    side1Title: "تازه کوونکی خوند",
    side1Body: "د لیمو او شنه لیمو پیاوړی خوند، له تازه احساس سره.",
    side2Title: "انرژي بښونکي بلبلونه",
    side2Body: "بلبلونه چې ستاسو هرې شېبې ته انرژي ورکوي.",
    side3Title: "د ارامۍ لپاره جوړ شوی",
    side3Body: "که مېله وي یا د استراحت وخت، ChillUp درسره دی.",
  },
  moments: {
    heading: "د ChillUp شېبه",
    body: "ستاسو د کورنۍ لپاره. ستاسو د مېلمنو لپاره. ستاسو لپاره.",
    gatheringTitle: "د هرې غونډې لپاره",
    gatheringBody:
      "که اختر وي، واده وي یا په کور کې یو عادي ماښام، ChillUp د هر دسترخوان برخه ده.",
    freshTitle: "تر وروستي غوړپ پورې تازه",
    freshBody:
      "د لیمو او شنه لیمو تازه خوند، چې له لومړي غوړپ څخه تر وروستي څاڅکي پورې پاتې کېږي.",
    coolTitle: "په ګرمۍ کې یخوالی",
    coolBody:
      "که اختر وي، واده وي یا په کور کې یو عادي ماښام، ChillUp د هر دسترخوان برخه ده.",
    togetherTitle: "یوځای لا ښه",
    togetherBody:
      "کورنۍ، ملګري او قدرمن مېلمانه. ChillUp له یو بل سره شریک کړئ او دا شېبه په یادګاري شېبه بدله کړئ.",
    subtitle: "له هرې شېبې خوند واخلئ. ChillUp.",
  },
  citrus: {
    eyebrow: "د خوند چاودنه",
    heading: "لیمو",
    body: "د لیمو او شنه لیمو تازه خوند،\nچې ستاسو حواس راویښوي.",
    benefit1: "له مصنوعي رنګونو پرته",
    benefit1Body: "یوازې طبیعي خوندونه",
    benefit2: "د لوړ کیفیت مواد",
    benefit2Body: "په دقت سره غوره شوي",
    benefit3: "د باور وړ برانډ",
    benefit3Body: "د زرګونو خلکو خوښ",
    benefit4: "د بیا کارونې وړ قوطي",
    benefit4Body: "د ښه سبا لپاره",
    benefit5: "په مناسبه اندازه ګاز لرونکی",
    benefit5Body: "تازه او خوندور",
  },
};
export const chillupSections = Object.keys(en) as (keyof typeof en)[];
export const chillupNames = [
  "Live Chill, Live Loud",
  "One Flavour, Pure Chill",
  "The Chillup Moment",
  "Burst of Citrus",
];
export const chillupFields = (section: string) =>
  Object.keys(en[section as keyof typeof en] || {});
export function applyChillup2026(c: Content, l: Locale) {
  c.typography = {};
  c.sections = chillupSections.map((id, i) => {
    const old = c.sections.find((s) => s.id === id)!;
    const fields: Record<string, string> =
      l === "fa-AF"
        ? Object.fromEntries(
            chillupFields(id).map((k) => [k, old.fields[k] || ""]),
          )
        : { ...(l === "en" ? en : ps)[id] };
    return {
      ...old,
      name: chillupNames[i],
      order: i,
      visible: true,
      fields,
      media: {},
      typography: {},
      elementTypography: {},
    };
  });
  return c;
}
export const claimField = (section: string, field: string) =>
  section === "citrus" && /^benefit[1-5](Body)?$/.test(field);
