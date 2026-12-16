"use client";
import { menuLabel } from "@/lib/cms/visual-fields";
import { useEffect, useRef, useState } from "react";
import {
  typographyStyle,
  LanguageLinks,
  Media,
  SharedCopy,
  useLocalLink,
  useSite,
} from "./ContentContext";
export function SiteHeader({
  product = false,
  presentation,
}: {
  product?: boolean;
  presentation?: "milano" | "chillup";
}) {
  const d = useSite(),
    link = useLocalLink();
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const labels =
    d.navigation.sections.find((s) => s.id === "labels")?.fields || {};
  const identity = d.brand?.sections.find((s) => s.id === "identity");
  useEffect(() => {
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const window = headerRef.current!.ownerDocument.defaultView!;
    const outside = (e: PointerEvent) => {
      if ((e.target as Element).closest?.("[data-pencil]")) return;
      if (!headerRef.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", close);
    window.addEventListener("pointerdown", outside);
    return () => {
      window.removeEventListener("keydown", close);
      window.removeEventListener("pointerdown", outside);
    };
  }, [open]);
  return (
    <header
      ref={headerRef}
      dir="ltr"
      className={
        presentation
          ? `brand-stage-header ${presentation === "milano" ? "m-header" : "c-header"}`
          : `site-header ${product ? "product-header" : ""}`
      }
    >
      <a
        href={link(presentation ? "/" + presentation : "/")}
        className={presentation ? "stage-logo" : "site-wordmark"}
      >
        {presentation ? (
          <img
            alt={presentation === "milano" ? "Milano" : "Chillup"}
            src={
              presentation === "milano"
                ? "/assets/reference/milano-logo.webp"
                : "/assets/chillup-2026/logo.webp"
            }
          />
        ) : identity?.media.logo ? (
          <Media slot={identity.media.logo} eager />
        ) : (
          identity?.fields.name || d.settings.title
        )}
      </a>
      <div className={presentation ? "stage-controls" : "site-header-controls"}>
        <LanguageLinks
          fixedLabels={!!presentation || d.document.brand === "sippy"}
        />
        <button
          ref={buttonRef}
          className="brand-menu-button"
          aria-label={
            (open ? labels.menuClose : labels.menuOpen) ||
            (open ? "Close menu" : "Open menu")
          }
          aria-expanded={open}
          aria-controls="brand-menu"
          onClick={() => setOpen(!open)}
        >
          <span className="hamburger-lines" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        </button>
        {open && (
          <nav
            className="brand-menu"
            id="brand-menu"
            aria-label={labels.menuOpen}
          >
            {d.navigation.sections
              .filter(
                (s) =>
                  s.layout === "links" &&
                  s.visible &&
                  (!presentation ||
                    ["sippy", "milano", "chillup"].includes(s.id)),
              )
              .sort((a, b) => a.order - b.order)
              .map((s) => (
                <a
                  key={s.id}
                  href={link(s.fields.href)}
                  aria-current={s.id === d.document.brand ? "page" : undefined}
                  onClick={() => setOpen(false)}
                >
                  {presentation && d.locale === "en" ? (
                    <SharedCopy
                      source="navigation"
                      section={s.id}
                      field="presentation"
                      fallback={menuLabel[s.id]}
                    />
                  ) : (
                    <SharedCopy
                      source="navigation"
                      section={s.id}
                      field="label"
                    />
                  )}
                </a>
              ))}
          </nav>
        )}
      </div>
    </header>
  );
}
export function SiteFooter() {
  const d = useSite(),
    link = useLocalLink();
  const f = d.settings.sections.find((s) => s.id === "identity")?.fields || {};
  const identity = d.brand?.sections.find((s) => s.id === "identity");
  const labels =
    d.navigation.sections.find((s) => s.id === "labels")?.fields || {};
  const collection =
    d.document.brand === "sippy"
      ? "/sippy-home-english"
      : `/${d.document.brand || ""}`;
  const logo =
    identity?.media.logo ||
    (d.document.brand === "sippy"
      ? {
          src: "/assets/logo.svg",
          alt: "Sippy",
          fit: "contain" as const,
          x: 50,
          y: 50,
        }
      : undefined);
  const direction = d.locale === "en" ? "ltr" : "rtl";
  const products = d.products.filter(
    (p) => p.document.brand === d.document.brand,
  );
  const hasCopyright =
    f.copyright &&
    f.copyright.replace(/[^a-z]/gi, "").toLowerCase() !== "gbevs";
  return (
    <footer
      className={`site-footer brand-footer theme-${d.content.theme}`}
      id="contact"
      dir="ltr"
    >
      <div className="footer-identity">
        <a href={link(collection)} className="footer-brand">
          {logo ? (
            <Media slot={logo} />
          ) : (
            <SharedCopy source="settings" section="identity" field="name" />
          )}
        </a>
        {hasCopyright && (
          <p dir={direction}>
            <SharedCopy
              source="settings"
              section="identity"
              field="copyright"
            />
          </p>
        )}
      </div>
      <div className="footer-navigation">
        <nav
          aria-label={labels.home}
          className="footer-explore"
          dir={direction}
        >
          <ul>
            {d.navigation.sections
              .filter((s) => s.layout === "links" && s.visible)
              .sort((a, b) => a.order - b.order)
              .map((s) => (
                <li key={s.id}>
                  <a href={link(s.fields.href)}>
                    <SharedCopy
                      source="navigation"
                      section={s.id}
                      field="label"
                    />
                  </a>
                </li>
              ))}
          </ul>
        </nav>
        {!!products.length && (
          <nav
            aria-label={labels.products}
            className="footer-products"
            dir={direction}
          >
            <h2>
              <SharedCopy
                source="navigation"
                section="labels"
                field="products"
              />
            </h2>
            <ul className="footer-products-list" dir="ltr">
              {products.map((p) => (
                <li key={p.document.id} dir={direction}>
                  <a
                    href={link(`/${p.document.slug}`)}
                    data-source={p.document.id}
                    data-content="hero.footerTitle"
                    style={typographyStyle(
                      p.content.sections.find((s) => s.id === "hero")
                        ?.elementTypography.footerTitle ?? {},
                      d.fonts,
                    )}
                  >
                    {p.content.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
      {(f.email || f.phone) && (
        <div className="footer-contact-details">
          {f.email && (
            <a href={`mailto:${f.email}`}>
              <SharedCopy source="settings" section="identity" field="email" />
            </a>
          )}
          {f.phone && (
            <a href={`tel:${f.phone.replace(/[^+0-9]/g, "")}`}>
              <SharedCopy source="settings" section="identity" field="phone" />
            </a>
          )}
        </div>
      )}
    </footer>
  );
}
