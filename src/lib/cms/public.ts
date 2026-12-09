import { requestUser } from "@/lib/cms/request-user";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { fonts, getDraft, getPublished, listDocuments } from "./service";
import {
  locales,
  permitted,
  publicPath,
  type Content,
  type Locale,
} from "./model";
import type { SiteData } from "@/components/site/ContentContext";
import { cache } from "react";
import { sippyProductOrder } from "../sippy-catalog";
import { BRAND_PREVIEW_MODE, activeDocument } from "../site-mode";
export const loadPage = cache(async function loadPage(
  slug: string,
  locale: Locale,
  preview = false,
): Promise<SiteData> {
  const docs = await listDocuments(),
    doc = docs.find((d) => d.slug === slug);
  if (
    !doc ||
    (BRAND_PREVIEW_MODE && doc.id !== "home" && !activeDocument(doc.id)) ||
    doc.kind === "settings" ||
    doc.kind === "navigation" ||
    doc.kind === "brand"
  )
    notFound();
  let content: Content | undefined,
    actualLocale = locale;
  const user = preview ? await requestUser() : null;
  if (preview) {
    if (!user) redirect("/admin");
    if (!permitted(user, doc)) notFound();
    content = (await getDraft(doc.id, locale))?.content;
  } else {
    const published = await getPublished(doc.id, locale);
    content = published?.content;
    if (!content && locale !== "en") {
      content = (await getPublished(doc.id, "en"))?.content;
      actualLocale = "en";
    }
  }
  if (!content || (!preview && !content.visible)) notFound();
  const shared = async (id: string) => {
    const p = await getPublished(id, actualLocale);
    return (
      p?.content ||
      (await getPublished(id, "en"))?.content || {
        title: "",
        description: "",
        theme: "neutral" as const,
        visible: false,
        typography: {},
        sections: [],
      }
    );
  };
  const productDocs = docs.filter(
    (p) =>
      p.kind === "product" &&
      doc.brand === p.brand &&
      (!BRAND_PREVIEW_MODE || activeDocument(p.id)),
  );
  const products = await Promise.all(
    productDocs.map(async (document) => {
      const edition =
        (await getPublished(document.id, actualLocale)) ||
        (await getPublished(document.id, "en"));
      return edition?.content.visible
        ? { document, content: edition.content }
        : null;
    }),
  );
  const [settings, navigation, brand, pageFonts] = await Promise.all([
    shared("settings"),
    shared("navigation"),
    doc.brand ? shared(doc.brand) : null,
    fonts(),
  ]);
  return {
    document: doc,
    content,
    settings,
    navigation,
    brand,
    locale: actualLocale,
    requestedLocale: locale,
    fonts: pageFonts,
    products: products
      .filter((p) => p !== null)
      .sort((a, b) =>
        doc.brand === "sippy"
          ? sippyProductOrder.indexOf(a.document.id) -
            sippyProductOrder.indexOf(b.document.id)
          : a.document.position - b.document.position,
      ),
    preview,
  };
});
export async function pageMetadata(
  slug: string,
  locale: Locale,
  preview = false,
): Promise<Metadata> {
  if (preview)
    return {
      title: "Private draft preview",
      robots: { index: false, follow: false },
    };
  const data = await loadPage(slug, locale),
    base = process.env.SITE_URL || "http://127.0.0.1:3000";
  const languages: Record<string, string> = {};
  for (const l of locales)
    if (await getPublished(data.document.id, l))
      languages[l] = `${base}${publicPath(data.document, l)}`;
  return {
    title: data.content.title,
    description: data.content.description || undefined,
    alternates: {
      canonical: `${base}${publicPath(data.document, data.locale)}`,
      languages,
    },
    robots: data.locale !== locale ? { index: false, follow: true } : undefined,
    openGraph: {
      title: data.content.title,
      description: data.content.description,
      locale: data.locale,
      url: `${base}${publicPath(data.document, data.locale)}`,
    },
  };
}
