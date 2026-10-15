"use client";
import { useEffect } from "react";
import { ContentProvider, type SiteData } from "./ContentContext";
import { SippyHome } from "../sippy/SippyHome";
import { BrandPage, LandingPage, ProductPage } from "./BrandPages";
export function PublicRenderer({ data }: { data: SiteData }) {
  useEffect(() => {
    if (window.location.pathname.startsWith("/admin")) return;
    document.documentElement.lang = data.locale;
    document.documentElement.dir = data.locale === "en" ? "ltr" : "rtl";
    return () => {
      document.documentElement.dir = "ltr";
    };
  }, [data.locale]);
  const f =
    data.settings.sections.find((s) => s.id === "identity")?.fields || {};
  return (
    <ContentProvider data={data}>
      <div
        lang={data.locale}
        dir={data.locale === "en" ? "ltr" : "rtl"}
        className={data.locale === "en" ? "locale-en" : "locale-rtl"}
      >
        {data.preview && (
          <div className="preview-banner">
            {f.draftNotice || "Draft preview"}
          </div>
        )}
        {data.locale !== data.requestedLocale && (
          <aside className="translation-notice" lang="en" dir="ltr">
            {f.translationNotice}
          </aside>
        )}
        {data.document.id === "home" ? (
          <LandingPage />
        ) : data.document.id === "sippy-home" ? (
          <SippyHome />
        ) : data.document.kind === "product" ? (
          <ProductPage />
        ) : (
          <BrandPage />
        )}
      </div>
    </ContentProvider>
  );
}
