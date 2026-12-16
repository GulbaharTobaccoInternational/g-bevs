"use client";
import { languageCaptions } from "@/lib/cms/visual-fields";
import {
  createContext,
  useContext,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  publicPath,
  type Content,
  type Document,
  type Font,
  type Locale,
  type MediaSlot,
  type Typography,
} from "@/lib/cms/model";
export type SiteData = {
  document: Document;
  content: Content;
  settings: Content;
  navigation: Content;
  brand: Content | null;
  locale: Locale;
  requestedLocale: Locale;
  fonts: Font[];
  products: { document: Document; content: Content }[];
  preview?: boolean;
};
const Context = createContext<SiteData | null>(null);
export function UploadedFonts({ fonts }: { fonts: Font[] }) {
  return (
    <style>
      {fonts
        .filter((f) => f.src.startsWith("/media/"))
        .map(
          (f) =>
            `@font-face{font-family:"${f.family}";src:url("${f.src}") format("woff2");font-display:swap;}`,
        )
        .join("\n")}
    </style>
  );
}
export function ContentProvider({
  data,
  children,
}: {
  data: SiteData;
  children: ReactNode;
}) {
  return (
    <Context.Provider value={data}>
      <UploadedFonts fonts={data.fonts} />
      {children}
    </Context.Provider>
  );
}
export function useSite() {
  const c = useContext(Context);
  if (!c) throw new Error("Site content provider is missing");
  return c;
}
export function typographyStyle(t: Typography, fonts: Font[]): CSSProperties {
  return {
    fontFamily: t.font ? fonts.find((f) => f.id === t.font)?.family : undefined,
    fontWeight: t.weight,
    fontSize: t.size
      ? `clamp(${Math.min(t.size, 24)}px, calc(${t.size / 12} * var(--site-unit, 12px)), ${t.size}px)`
      : undefined,
    lineHeight: t.lineHeight,
    letterSpacing: t.spacing !== undefined ? `${t.spacing}px` : undefined,
    textAlign: t.align,
  };
}
export function useTextStyle(
  sectionId: string,
  field?: string,
  useLanguageFont = true,
) {
  const d = useSite(),
    s = d.content.sections.find((x) => x.id === sectionId);
  const languageFont = d.settings.sections.find((x) => x.id === "fonts")
    ?.fields[
    d.locale === "en" ? "english" : d.locale === "fa-AF" ? "dari" : "pashto"
  ];
  return typographyStyle(
    {
      ...d.settings.typography,
      ...(useLanguageFont && languageFont ? { font: languageFont } : {}),
      ...d.brand?.typography,
      ...d.content.typography,
      ...s?.typography,
      ...(field ? s?.elementTypography[field] : {}),
    },
    d.fonts,
  );
}
export function useSection(id: string) {
  return useSite().content.sections.find((s) => s.id === id);
}
export function Copy({
  section,
  field,
  as: Tag = "span",
  className = "",
  numeric = false,
  naturalWrap = false,
}: {
  section: string;
  field: string;
  as?: "span" | "h1" | "h2" | "h3" | "p";
  className?: string;
  numeric?: boolean;
  naturalWrap?: boolean;
}) {
  const s = useSection(section);
  const data = useSite();
  const style = useTextStyle(section, field, !numeric);
  // A numeric design marker keeps its display face across languages. A field's
  // explicit font selection still takes precedence over that design default.
  if (numeric) {
    const selectedFont = typographyStyle(
      s?.elementTypography[field] || {},
      data.fonts,
    ).fontFamily;
    style.fontFamily = selectedFont?.includes("Noto Naskh Arabic")
      ? undefined
      : selectedFont;
  }
  const text = numeric
    ? s?.fields[field].replace(/[\u0660-\u0669\u06f0-\u06f9]/g, (digit) =>
        String(digit.charCodeAt(0) % 16),
      )
    : s?.fields[field];
  return s?.visible && s.fields[field] ? (
    <Tag
      className={className}
      style={{ whiteSpace: naturalWrap ? "normal" : "pre-line", ...style }}
      data-content={`${section}.${field}`}
      data-numeric={numeric || undefined}
    >
      {text}
    </Tag>
  ) : null;
}
export function useAsset(asset: string): MediaSlot | undefined {
  const data = useSite();
  return data.content.sections.find((s) => s.id === "artwork")?.media[asset];
}
export function SharedCopy({
  source,
  fallback,
  section,
  field,
}: {
  fallback?: string;
  source: "settings" | "navigation" | "brand";
  section: string;
  field: string;
}) {
  const d = useSite(),
    content = d[source],
    s = content?.sections.find((x) => x.id === section);
  const languageFont = d.settings.sections.find((x) => x.id === "fonts")
    ?.fields[
    d.locale === "en" ? "english" : d.locale === "fa-AF" ? "dari" : "pashto"
  ];
  if (!s?.visible || !(s.fields[field] || fallback)) return null;
  return (
    <span
      data-source={source}
      data-content={`${section}.${field}`}
      style={typographyStyle(
        {
          ...d.settings.typography,
          ...(languageFont ? { font: languageFont } : {}),
          ...content?.typography,
          ...s.typography,
          ...s.elementTypography[field],
        },
        d.fonts,
      )}
    >
      {s.fields[field] || fallback}
    </span>
  );
}
export function useLocalLink() {
  const data = useSite();
  return (href: string) => {
    let p = href.replace("https://sippy.framer.website", "");
    const aliases: Record<string, string> = {
      "/spiiy-mango": "/products/mango-nectar",
      "/spiiy-guava": "/products/guava-nectar",
      "/sippy-apple": "/products/apple-drink",
      "/sippy-trop": "/products/tropical-drink",
    };
    p = aliases[p] || p;
    p = p.replace(/^\/(en|fa-AF|ps-AF)(?=\/|$)/, "");
    if (!p) p = "/";
    if (
      p.startsWith("/") &&
      !p.startsWith("/assets") &&
      !p.startsWith("/media")
    )
      return `/${data.requestedLocale}${p === "/" ? "" : p}`;
    return p;
  };
}
export function Media({
  slot,
  className = "",
  eager = false,
}: {
  slot?: MediaSlot;
  className?: string;
  eager?: boolean;
}) {
  return slot ? (
    <img
      src={slot.src}
      alt={slot.alt}
      className={className}
      loading={eager ? "eager" : "lazy"}
      style={{ objectFit: slot.fit, objectPosition: `${slot.x}% ${slot.y}%` }}
    />
  ) : null;
}
export function LanguageLinks({
  fixedLabels = false,
}: { fixedLabels?: boolean } = {}) {
  const d = useSite();
  const section = d.navigation.sections.find((s) => s.id === "labels");
  const labels = section?.fields || {};
  return (
    <nav className="site-languages" aria-label={labels.language || "Language"}>
      {(["en", "fa-AF", "ps-AF"] as Locale[]).map((l, i) => {
        const caption = ["switchEnglish", "switchDari", "switchPashto"][i];
        return (
          <a
            key={l}
            href={publicPath(d.document, l)}
            aria-current={l === d.requestedLocale ? "page" : undefined}
            lang={l}
            data-source={fixedLabels ? "navigation" : undefined}
            data-content={fixedLabels ? "labels." + caption : undefined}
            style={
              fixedLabels
                ? typographyStyle(
                    section?.elementTypography[caption] ?? {},
                    d.fonts,
                  )
                : undefined
            }
          >
            {fixedLabels ? (
              labels[caption] || languageCaptions[caption]
            ) : (
              <SharedCopy
                source="navigation"
                section="labels"
                field={["english", "dari", "pashto"][i]}
                fallback={["English", "Dari", "Pashto"][i]}
              />
            )}
          </a>
        );
      })}
    </nav>
  );
}
