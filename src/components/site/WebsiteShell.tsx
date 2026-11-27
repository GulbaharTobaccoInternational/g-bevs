import type { ReactNode } from "react";

/** The original Framer canvases all measure 1200px on a 1920px display. */
export function WebsiteShell({
  brand,
  locale,
  children,
}: {
  brand?: string | null;
  locale: string;
  children: ReactNode;
}) {
  return (
    <div
      lang={locale}
      dir={locale === "en" ? "ltr" : "rtl"}
      className={`website-backdrop backdrop-${brand || "group"} ${locale === "en" ? "locale-en" : "locale-rtl"}`}
    >
      <div className="website-shell">{children}</div>
    </div>
  );
}
