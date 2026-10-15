"use client";
import { useEffect, useState } from "react";
import {
  LanguageLinks,
  Media,
  SharedCopy,
  useLocalLink,
  useSite,
} from "./ContentContext";
export function SiteHeader() {
  const d = useSite(),
    link = useLocalLink();
  const [open, setOpen] = useState(false);
  const labels =
    d.navigation.sections.find((s) => s.id === "labels")?.fields || {};
  const identity = d.brand?.sections.find((s) => s.id === "identity");
  useEffect(() => {
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);
  return (
    <header className="site-header">
      <a href={link("/")} className="site-wordmark">
        {identity?.media.logo ? (
          <Media slot={identity.media.logo} eager />
        ) : (
          identity?.fields.name || d.settings.title
        )}
      </a>
      <div className="site-header-controls">
        <LanguageLinks />
        <button
          className="brand-menu-button"
          aria-label={open ? labels.menuClose : labels.menuOpen}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          ☰
        </button>
      </div>
      {open && (
        <nav className="brand-menu" aria-label={labels.menuOpen}>
          {d.navigation.sections
            .filter((s) => s.layout === "links" && s.visible)
            .sort((a, b) => a.order - b.order)
            .map((s) => (
              <a
                key={s.id}
                href={link(s.fields.href)}
                onClick={() => setOpen(false)}
              >
                <SharedCopy source="navigation" section={s.id} field="label" />
              </a>
            ))}
        </nav>
      )}
    </header>
  );
}
export function SiteFooter() {
  const d = useSite(),
    link = useLocalLink();
  const f = d.settings.sections.find((s) => s.id === "identity")?.fields || {};
  return (
    <footer className={`site-footer theme-${d.content.theme}`} id="contact">
      <a className="footer-brand" href={link("/")}>
        <SharedCopy source="settings" section="identity" field="name" />
      </a>
      <nav>
        {d.settings.sections
          .filter((s) => s.layout === "links" && s.visible)
          .sort((a, b) => a.order - b.order)
          .map((s) => (
            <a key={s.id} href={link(s.fields.href)}>
              <SharedCopy source="settings" section={s.id} field="label" />
            </a>
          ))}
      </nav>
      <div>
        {f.email && (
          <a href={`mailto:${f.email}`}>
            <SharedCopy source="settings" section="identity" field="email" />
          </a>
        )}
        {f.phone && (
          <p>
            <SharedCopy source="settings" section="identity" field="phone" />
          </p>
        )}
        <p>
          <SharedCopy source="settings" section="identity" field="copyright" />
        </p>
      </div>
    </footer>
  );
}
