"use client";
import { useEffect } from "react";
import { ContentProvider, type SiteData } from "./ContentContext";
import { SippyHome } from "../sippy/SippyHome";
import { BrandPage, ProductPage } from "./BrandPages";
import { DropletMotion } from "./DropletMotion";
import { ReferenceProductPage } from "./ReferencePages";
import { ReferenceLanding, ReferenceBrandPage } from "./BrandReference";
import { WebsiteShell } from "./WebsiteShell";
import { Chillup } from "./Chillup";
import { Milano } from "./Milano";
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
      <WebsiteShell brand={data.document.brand} locale={data.locale}>
        {data.document.brand === "sippy" && (
          <DropletMotion
            key={data.document.id}
            page={data.document.id + "-" + data.locale}
          />
        )}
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
        {data.document.id === "milano-home" ? (
          <Milano />
        ) : data.document.id === "chillup-home" ? (
          <Chillup />
        ) : data.document.id === "home" ? (
          <ReferenceLanding />
        ) : data.document.id === "sippy-home" ? (
          <SippyHome />
        ) : data.document.kind === "product" ? (
          data.document.brand === "sippy" ? (
            <ReferenceProductPage />
          ) : (
            <ProductPage />
          )
        ) : ["chillup-home", "milano-home"].includes(data.document.id) ? (
          <ReferenceBrandPage />
        ) : (
          <BrandPage />
        )}
      </WebsiteShell>
    </ContentProvider>
  );
}
