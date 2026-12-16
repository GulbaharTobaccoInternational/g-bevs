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
// Brand headers use the same three captions in every locale until an
// editor changes a particular translation. Keep group navigation separate.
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

// Only rendered text slots can be edited, including the few formerly fixed labels.
// Never allow a user-supplied property path, URL or source asset in an update.
export function editable({ id, section: s, field: k }: TextTarget) {
  if (id === "settings")
    return s === "identity" && ["email", "phone", "copyright"].includes(k);
  if (id === "navigation")
    return s === "labels"
      ? ["products", "english", "dari", "pashto"].includes(k) ||
          Object.hasOwn(languageCaptions, k)
      : ["sippy", "chillup", "milano", "main"].includes(s) &&
          (k === "label" || (s !== "main" && k === "presentation"));
  if (id === "home")
    return (
      s === "hero" &&
      /^(heading|sceneSlogan|(chillup|sippy|milano)(Name)?)$/.test(k)
    );
  if (sippyProductOrder.includes(id)) {
    if (s === "hero") return k === "flavour" || k === "footerTitle";
    if (s === "details") return k === "heading" || k === "body";
    if (s === "flavour-notes") return /^item[1-4](Title|Body)$/.test(k);
    if (s === "refreshment" || s === "every-day")
      return (
        k === "heading" ||
        /^item[1-4]Title$/.test(k) ||
        (s === "every-day" && k === "item5Title")
      );
    return false;
  }
  if (id === "sippy-home")
    return s === "benefits"
      ? /^(leaf|flask|fruit|snow|carton)$/.test(k)
      : ["intro", "real-fruit", "natural-flavour", "every-moment"].includes(
          s,
        ) &&
          (/^(body|heading|subtitle)$/.test(k) ||
            (s === "intro" && ["eyebrow", "button"].includes(k)));
  if (id === "milano-home")
    return (
      ["hero", "classic", "two-sides", "motion"].includes(s) &&
      (/^(eyebrow|heading|subtitle|body|benefit[1-4](Body)?|cta|(classic|green)(Body)?)$/.test(
        k,
      ) ||
        (s === "motion" && k === "backToTop"))
    );
  return (
    id === "chillup-home" &&
    ["hero", "pure", "moments", "citrus"].includes(s) &&
    /^(eyebrow|heading|subtitle|body|benefit[1-5](Body)?|(side[1-3]|gathering|fresh|cool|together)(Title|Body))$/.test(
      k,
    )
  );
}
export function readVisual(edition: Edition, target: TextTarget) {
  const s = edition.content.sections.find((x) => x.id === target.section);
  if (!s?.visible || !editable(target) || target.id !== edition.id) return null;
  const key = target.field;
  const value =
    target.id === "navigation" &&
    target.section === "labels" &&
    Object.hasOwn(languageCaptions, key)
      ? s.fields[key] || languageCaptions[key]
      : key === "footerTitle"
        ? edition.content.title
        : key === "backToTop"
          ? (s.fields[key] ?? topLabel[edition.locale])
          : key === "presentation" && edition.locale === "en"
            ? (s.fields[key] ?? menuLabel[s.id])
            : s.fields[key];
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
  if (edit.field === "footerTitle") next.title = edit.value;
  else s.fields[edit.field] = edit.value;
  if (Object.keys(edit.typography).length)
    s.elementTypography[edit.field] = edit.typography;
  else delete s.elementTypography[edit.field];
  return next;
}
