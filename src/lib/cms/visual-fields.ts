import { z } from "zod";
import {
  locales,
  typographySchema,
  type Content,
  type Locale,
  type Typography,
} from "./model";
import { sippyProductOrder } from "../sippy-catalog";

export const visualEditSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    locale: z.enum(locales),
    version: z.number().int().positive(),
    section: z.string().regex(/^[a-z0-9-]+$/),
    field: z.string().regex(/^[a-zA-Z0-9]+$/),
    value: z.string().trim().min(1).max(2000),
    typography: typographySchema,
  })
  .strict();
export type VisualEdit = z.infer<typeof visualEditSchema>;
export type Edition = {
  id: string;
  locale: Locale;
  version: number;
  content: Content;
};
export type TextTarget = Pick<VisualEdit, "id" | "section" | "field">;

export const topLabel = {
  en: "Back to top",
  "fa-AF": "بازگشت به بالا",
  "ps-AF": "بېرته پورته",
};
export const languageCaptions: Record<string, string> = {
  switchEnglish: "English",
  switchDari: "Dari",
  switchPashto: "Pashto",
};
export const menuLabel: Record<string, string> = {
  sippy: "Sippy Juices",
  milano: "Milano Energy Drink",
  chillup: "Chillup Soft Drink",
};

// Shared by pencil placement and server-side publishing. Only copy rendered in
// these exact page sections is writable. Site chrome and artwork stay read-only.
const story = ["heading", "subtitle", "body"];
const threeBenefits = ["benefit1", "benefit2", "benefit3"];
const fourItems = ["item1Title", "item2Title", "item3Title", "item4Title"];
const products = {
  details: ["heading", "body"],
  "flavour-notes": [
    ...fourItems,
    "item1Body",
    "item2Body",
    "item3Body",
    "item4Body",
  ],
  refreshment: ["heading", ...fourItems],
  "every-day": ["heading", ...fourItems, "item5Title"],
};
const fields: Record<string, Record<string, string[]>> = {
  home: {
    hero: [
      "heading",
      "sceneSlogan",
      "sippyName",
      "chillupName",
      "milanoName",
      "sippy",
      "milano",
      "chillup",
    ],
  },
  "sippy-home": {
    intro: ["eyebrow", ...story, "button"],
    benefits: ["leaf", "flask", "fruit", "snow", "carton"],
    "real-fruit": story,
    "natural-flavour": story,
    "every-moment": story,
  },
  "milano-home": {
    hero: ["eyebrow", ...story, ...threeBenefits, "benefit4"],
    classic: [
      "heading",
      "body",
      ...threeBenefits,
      "benefit1Body",
      "benefit2Body",
      "benefit3Body",
    ],
    "two-sides": [
      "eyebrow",
      "heading",
      "body",
      "cta",
      "classic",
      "classicBody",
      "green",
      "greenBody",
    ],
    motion: ["eyebrow", "heading", "body"],
  },
  "chillup-home": {
    hero: ["eyebrow", ...story, ...threeBenefits],
    pure: [
      "eyebrow",
      "heading",
      "body",
      ...threeBenefits,
      "side1Title",
      "side1Body",
      "side2Title",
      "side2Body",
      "side3Title",
      "side3Body",
    ],
    moments: [
      ...story,
      "gatheringTitle",
      "gatheringBody",
      "freshTitle",
      "freshBody",
      "coolTitle",
      "coolBody",
      "togetherTitle",
      "togetherBody",
    ],
    citrus: [
      "eyebrow",
      "heading",
      "body",
      ...threeBenefits,
      "benefit4",
      "benefit5",
      "benefit1Body",
      "benefit2Body",
      "benefit3Body",
      "benefit4Body",
      "benefit5Body",
    ],
  },
};
export function editable({ id, section, field }: TextTarget) {
  const page: Record<string, string[]> | undefined = sippyProductOrder.includes(
    id,
  )
    ? products
    : Object.hasOwn(fields, id)
      ? fields[id]
      : undefined;
  return (
    !!page && Object.hasOwn(page, section) && page[section].includes(field)
  );
}
export function readVisual(edition: Edition, target: TextTarget) {
  const s = edition.content.sections.find((x) => x.id === target.section);
  if (!s?.visible || !editable(target) || target.id !== edition.id) return null;
  const key = target.field;
  const value = s.fields[key];
  if (!value || typeof value !== "string") return null;
  return {
    ...target,
    version: edition.version,
    locale: edition.locale,
    value,
    typography: s.elementTypography[key] ?? ({} as Typography),
  };
}
export function applyVisual(content: Content, edit: VisualEdit) {
  const next = structuredClone(content);
  const s = next.sections.find((x) => x.id === edit.section)!;
  s.fields[edit.field] = edit.value;
  if (Object.keys(edit.typography).length)
    s.elementTypography[edit.field] = edit.typography;
  else delete s.elementTypography[edit.field];
  return next;
}
