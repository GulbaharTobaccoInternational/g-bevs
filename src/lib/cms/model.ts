import { z } from "zod";
export const locales = ["en", "fa-AF", "ps-AF"] as const;
export type Locale = (typeof locales)[number];
export const localeNames: Record<Locale, string> = {
  en: "English",
  "fa-AF": "Dari",
  "ps-AF": "Pashto",
};
export const roles = ["administrator", "editor", "publisher"] as const;
export type Role = (typeof roles)[number];
export type User = {
  id: string;
  email: string;
  name: string;
  role: Role;
  brands: string[];
  active: boolean;
};
export const safeLink = (value: string) =>
  value === "" ||
  /^\/(?!\/)[^\\\x00-\x20]*$/.test(value) ||
  /^#[a-zA-Z0-9_-]+$/.test(value) ||
  /^https:\/\/[^\s\\]+$/.test(value) ||
  /^mailto:[^\s@]+@[^\s@]+$/.test(value);
const text = z.string().max(12000);
export const typographySchema = z
  .object({
    font: z.string().max(100).optional(),
    weight: z.number().min(100).max(900).optional(),
    size: z.number().min(12).max(140).optional(),
    lineHeight: z.number().min(0.9).max(2.5).optional(),
    spacing: z.number().min(-2).max(8).optional(),
    align: z.enum(["start", "center", "end"]).optional(),
  })
  .strict();
export type Typography = z.infer<typeof typographySchema>;
export const mediaSchema = z
  .object({
    src: z
      .string()
      .max(500)
      .refine(
        (v) =>
          /^\/(assets|fonts|media)\/[a-zA-Z0-9._/-]+$/.test(v) &&
          !v.includes(".."),
        "Choose a library asset",
      ),
    alt: z.string().max(500),
    fit: z.enum(["contain", "cover"]).default("contain"),
    x: z.number().min(0).max(100).default(50),
    y: z.number().min(0).max(100).default(50),
  })
  .strict();
export type MediaSlot = z.infer<typeof mediaSchema>;
export const sectionSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    name: z.string().min(1).max(120),
    layout: z.enum([
      "hero",
      "story",
      "benefits",
      "cards",
      "artwork",
      "links",
      "details",
    ]),
    visible: z.boolean(),
    order: z.number().int().min(0).max(999),
    fields: z.record(z.string().regex(/^[a-zA-Z0-9_-]+$/), text),
    media: z.record(z.string().regex(/^[a-zA-Z0-9_.-]+$/), mediaSchema),
    typography: typographySchema,
    elementTypography: z.record(z.string(), typographySchema).default({}),
  })
  .strict();
export const contentSchema = z
  .object({
    title: z.string().max(180),
    order: z.number().int().min(0).max(999).optional(),
    description: z.string().max(500),
    visible: z.boolean(),
    theme: z.enum(["group", "sippy", "milano", "chillup", "neutral"]),
    typography: typographySchema,
    sections: z.array(sectionSchema).max(100),
  })
  .strict()
  .superRefine((c, ctx) => {
    const ids = c.sections.map((s) => s.id);
    if (new Set(ids).size !== ids.length)
      ctx.addIssue({ code: "custom", message: "Section IDs must be unique" });
    for (const s of c.sections)
      for (const [k, v] of Object.entries(s.fields))
        if (/(href|url|destination)$/i.test(k) && !safeLink(v))
          ctx.addIssue({
            code: "custom",
            message: `Unsafe destination in ${s.name}`,
          });
  });
export type Content = z.infer<typeof contentSchema>;
export type Section = z.infer<typeof sectionSchema>;
export type Document = {
  id: string;
  slug: string;
  kind: "page" | "brand" | "product" | "navigation" | "settings";
  brand: string | null;
  name: string;
  position: number;
};
export type Draft = {
  document_id: string;
  locale: Locale;
  content: Content;
  version: number;
  status: "draft" | "review" | "published" | "archived";
  updated_at: string;
  published_id: string | null;
};
export type Font = {
  id: string;
  name: string;
  family: string;
  src: string;
  locales: Locale[];
  weight: string;
  licensed: boolean;
};
export function permitted(
  user: User,
  doc: Document,
  action: "edit" | "publish" = "edit",
) {
  return (
    user.active &&
    (user.role === "administrator" ||
      ((!user.brands.length ||
        (!!doc.brand && user.brands.includes(doc.brand))) &&
        (action === "edit" || user.role === "publisher")))
  );
}
export function translationProgress(source: Content, target: Content) {
  let total = 0,
    done = 0;
  const add = (a: string, b?: string) => {
    if (a.trim()) {
      total++;
      if (b?.trim()) done++;
    }
  };
  add(source.title, target.title);
  add(source.description, target.description);
  for (const s of source.sections) {
    const t = target.sections.find((x) => x.id === s.id);
    for (const [k, v] of Object.entries(s.fields))
      if (
        s.id !== "fonts" &&
        k !== "editorNote" &&
        !/(href|url|destination)$/i.test(k)
      )
        add(v, t?.fields[k]);
    for (const [k, v] of Object.entries(s.media)) add(v.alt, t?.media[k]?.alt);
  }
  return {
    total,
    done,
    percent: total ? Math.round((done / total) * 100) : 100,
  };
}
export function blankTranslation(source: Content): Content {
  const c = structuredClone(source);
  c.title = "";
  c.description = "";
  c.typography = { font: "noto-arabic" };
  for (const s of c.sections) {
    s.typography = {};
    s.elementTypography = {};
    for (const k of Object.keys(s.fields))
      if (
        s.id !== "fonts" &&
        k !== "editorNote" &&
        !/(href|url|destination)$/i.test(k)
      )
        s.fields[k] = "";
    for (const m of Object.values(s.media)) m.alt = "";
  }
  return c;
}
export function publicPath(doc: Pick<Document, "slug">, locale: Locale = "en") {
  return `/${locale}${doc.slug === "home" ? "" : `/${doc.slug}`}`;
}
