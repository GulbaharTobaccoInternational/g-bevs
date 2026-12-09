import { randomUUID } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import bannerMedia from "../../data/sippy-banner-media.json";
import translations from "../../../docs/translations/translations.json";
import { sippyProductOrder } from "../sippy-catalog";
import {
  contentSchema,
  type Content,
  type Locale,
  type MediaSlot,
} from "./model";
import type { Database, SQL } from "./db";
import type { FieldSource, TextSourceRecord } from "./translation-metadata";

const archive = translations as TextSourceRecord[];
const folder = "/assets/sippy-2026/";
const originalScenes = [
  "mango-nectar",
  "apple-drink",
  "guava-nectar",
  "tropical-drink",
];
const flavours: Record<Locale, string[]> = {
  en: [
    "Bright orange flavour",
    "Mellow peach flavour",
    "A lively tropical blend",
    "Fragrant guava flavour",
    "Chaunsa mango flavour",
    "Crisp apple flavour",
    "Golden mango flavour",
    "Mango and coconut flavour",
    "A sunny tropical flavour",
  ],
  "fa-AF": [
    "طعم دلپذیر مالته",
    "طعم ملایم شفتالو",
    "طعم میوه‌های گرمسیری",
    "طعم خوشبوی امرود",
    "طعم ام چونسـا",
    "طعم دلنشین سیب",
    "طعم ام رسیده",
    "طعم ام و ناریال",
    "طعم دلنشین میوه‌های گرمسیری",
  ],
  "ps-AF": [
    "د مالټې تازه خوند",
    "د شفتالو نرم خوند",
    "د استوایي مېوو ګډ خوند",
    "د امرود خوشبویه خوند",
    "د چونسا ام خوند",
    "د مڼې تازه خوند",
    "د پخې ام خوند",
    "د ام او کوپرې خوند",
    "د استوایي مېوو خوند",
  ],
};
const captions = {
  en: {
    a: "Refreshment.\nThat Fits Your Life",
    b: "Good for You.\nGood for Every Day.",
    features: ["For an afternoon break", "Enjoy with friends", "Take it along"],
    daily: [
      "Best served chilled",
      "Pour over ice",
      "Pair with lunch",
      "Enjoy at a picnic",
    ],
  },
  "fa-AF": {
    a: "طراوت هماهنگ\nبا زندگی شما",
    b: "برای لحظه‌های شما.\nبرای هر روز.",
    features: [
      "برای استراحت بعد از چاشت",
      "همراه دوستان لذت ببرید",
      "همراه خود ببرید",
    ],
    daily: [
      "سرد بنوشید",
      "روی یخ بریزید",
      "با غذای چاشت بنوشید",
      "همراه تفریح ببرید",
    ],
  },
  "ps-AF": {
    a: "تازه‌والی\nستاسې له ژوند سره سم",
    b: "ستاسې د شېبو لپاره.\nد هرې ورځې لپاره.",
    features: [
      "د ماسپښین د دمې لپاره",
      "له ملګرو سره یې وڅښئ",
      "له ځان سره یې یوسئ",
    ],
    daily: [
      "یخ یې وڅښئ",
      "پر یخ یې توی کړئ",
      "له غرمې ډوډۍ سره",
      "مېلې ته یې یوسئ",
    ],
  },
};
// Serving ideas refer to the occasion and flavour, without adding ingredient or nutrition claims.
const occasions: Record<Locale, string[]> = {
  en: [
    "At the breakfast table",
    "For a slow afternoon",
    "A colourful picnic break",
    "For a pause in the shade",
    "For an afternoon break",
    "Alongside your lunch",
    "A break between classes",
    "For a sunny afternoon",
    "For an outdoor lunch",
  ],
  "fa-AF": [
    "سر سفرهٔ صبحانه",
    "برای عصرهای آرام",
    "برای یک پیک‌نیک رنگارنگ",
    "برای دمی آسودن در سایه",
    "برای استراحت بعد از چاشت",
    "همراه غذای چاشت",
    "در وقفهٔ میان درس‌ها",
    "برای یک عصر آفتابی",
    "همراه چاشت در هوای آزاد",
  ],
  "ps-AF": [
    "د سهارنۍ پر مېز",
    "د ارام ماسپښین لپاره",
    "د رنګینې مېلې لپاره",
    "په سیوري کې د دمې لپاره",
    "د ماسپښین د دمې لپاره",
    "له غرمې ډوډۍ سره",
    "د درسونو ترمنځ د دمې لپاره",
    "د لمرین ماسپښین لپاره",
    "په ازاده هوا کې له ډوډۍ سره",
  ],
};
type Change = {
  section_id: string;
  field: string;
  value: string;
  original_value: string | null;
};
export function applySippyEdition(
  input: Content,
  id: string,
  locale: Locale,
  sources: FieldSource[],
) {
  const content = structuredClone(input),
    changes: Change[] = [];
  const find = (key: string) => content.sections.find((s) => s.id === key)!;
  const hero = find("hero"),
    feature = find("refreshment"),
    day = find("every-day");
  const slot = (
    src: string,
    base: MediaSlot = hero.media.product,
  ): MediaSlot => ({ ...base, src, alt: "" });
  const original = originalScenes.includes(id);
  feature.media.bannerArt = slot(
    folder + id + (original ? "-feature" : "") + ".webp",
  );
  if (!original) feature.media.cartonOverlay = { ...hero.media.product };
  const glass =
    id === "tropical-nectar"
      ? folder + "tropical-glass.webp"
      : day.media.refreshmentArt?.src;
  day.media.bannerArt = slot(original ? folder + id + "-glass.webp" : glass);
  if (id === "tropical-nectar") {
    hero.media.fruit3 = slot(folder + "grapes.webp");
    find("flavour-notes").media.item1 = slot(
      "/assets/reference/green-apple-single.webp",
    );
  }
  const set = (section: typeof day, field: string, value: string) => {
    const before = section.fields[field];
    if (before === value) return;
    const meta = sources.find(
      (x) => x.section_id === section.id && x.field === field,
    );
    const legacy = archive.find(
      (x) =>
        x.documentId === id &&
        x.locale === locale &&
        x.sectionId === section.id &&
        x.field === field,
    );
    if (
      meta &&
      (meta.review_status !== "needs-review" ||
        meta.source === "manual" ||
        meta.source.startsWith("company-"))
    )
      return;
    const priorRelease =
      meta?.source_reference === "Sippy banner copy and serving suggestions" &&
      before === meta.value;
    if (
      before &&
      !priorRelease &&
      before !== legacy?.value &&
      !legacy?.initialValues?.includes(before)
    )
      return;
    section.fields[field] = value;
    changes.push({
      section_id: section.id,
      field,
      value,
      original_value: meta?.original_value ?? before ?? null,
    });
  };
  const words = captions[locale],
    flavour = flavours[locale][sippyProductOrder.indexOf(id)];
  if (id === "mango-nectar") set(day, "item3Title", words.daily[1]);
  else {
    set(feature, "heading", words.a);
    set(day, "heading", words.b);
    [
      occasions[locale][sippyProductOrder.indexOf(id)],
      flavour,
      ...words.features.slice(1),
    ].forEach((v, i) => set(feature, `item${i + 1}Title`, v));
    [flavour, ...words.daily].forEach((v, i) =>
      set(day, `item${i + 1}Title`, v),
    );
  }
  return { content: contentSchema.parse(content), changes };
}
/** Upgrade published and working copies independently; existing publication history is retained. */
export async function releaseSippy(db: Database) {
  const versions = async (sql: SQL) =>
    (
      await sql.query<{ version: number }>(
        "SELECT version FROM schema_migrations WHERE version IN (6,7)",
      )
    ).rows.map((r) => r.version);
  if ((await versions(db)).length === 2) return;
  await db.transaction(async (tx) => {
    await tx.query("LOCK TABLE schema_migrations IN EXCLUSIVE MODE");
    const applied = await versions(tx);
    if (!applied.includes(7)) {
      await tx.query(
        `INSERT INTO media(id,name,src,mime,width,height,bytes,alpha,kind)
        SELECT 'sippy-banner-' || x.name,x.name,x.src,'image/webp',x.width,x.height,x.bytes,x.alpha,'image'
        FROM jsonb_to_recordset($1::jsonb) AS x(name text,src text,width int,height int,bytes bigint,alpha boolean)
        ON CONFLICT(src) DO NOTHING`,
        [JSON.stringify(bannerMedia)],
      );
      await tx.query("INSERT INTO schema_migrations(version) VALUES(7)");
    }
    if (applied.includes(6)) return;
    const rows = (
      await tx.query<{
        document_id: string;
        locale: Locale;
        content: Content;
        published: Content | null;
        status: string;
      }>(
        "SELECT d.document_id,d.locale,d.content,d.status,r.content AS published FROM drafts d LEFT JOIN publications p USING(document_id,locale) LEFT JOIN revisions r ON r.id=p.revision_id WHERE d.document_id=ANY($1::text[]) ORDER BY d.document_id,d.locale FOR UPDATE OF d",
        [sippyProductOrder],
      )
    ).rows;
    const metadata = (
      await tx.query<FieldSource>(
        "SELECT * FROM content_field_sources WHERE document_id=ANY($1::text[]) AND section_id IN ('refreshment','every-day')",
        [sippyProductOrder],
      )
    ).rows;
    for (const row of rows) {
      const id = row.document_id,
        l = row.locale,
        sources = metadata.filter(
          (s) => s.document_id === id && s.locale === l,
        );
      const draft = applySippyEdition(row.content, id, l, sources);
      const revision = async (content: Content, action: string) => {
        const uuid = randomUUID();
        await tx.query(
          "INSERT INTO revisions(id,document_id,locale,content,action) VALUES ($1,$2,$3,$4,$5)",
          [uuid, id, l, JSON.stringify(content), action],
        );
        return uuid;
      };
      if (!isDeepStrictEqual(row.content, row.published))
        await revision(row.content, "Before Sippy banner release");
      if (row.published) {
        const publication = applySippyEdition(row.published, id, l, sources);
        const uuid = await revision(
          publication.content,
          "Sippy product banners",
        );
        await tx.query(
          "UPDATE publications SET revision_id=$3 WHERE document_id=$1 AND locale=$2",
          [id, l, uuid],
        );
      }
      await tx.query(
        "UPDATE drafts SET content=$3,version=version+1,updated_at=now() WHERE document_id=$1 AND locale=$2",
        [id, l, JSON.stringify(draft.content)],
      );
      await tx.query(
        `INSERT INTO content_field_sources(document_id,locale,section_id,field,value,original_value,source,source_reference,review_status)
    SELECT $1,$2,x.*,'ai-translation','Sippy banner copy and serving suggestions','needs-review'
    FROM jsonb_to_recordset($3::jsonb) AS x(section_id text,field text,value text,original_value text)
    ON CONFLICT(document_id,locale,section_id,field) DO UPDATE SET value=excluded.value,original_value=excluded.original_value,source=excluded.source,source_reference=excluded.source_reference,review_status=excluded.review_status,updated_at=now()`,
        [id, l, JSON.stringify(draft.changes)],
      );
    }
    await tx.query("INSERT INTO schema_migrations(version) VALUES(6)");
  });
}
