"use client";
import { useEffect, useState } from "react";
import {
  LanguageLinks,
  SharedCopy,
  useLocalLink,
  useSite,
} from "../site/ContentContext";
export function Navigation() {
  const [open, setOpen] = useState(false),
    data = useSite(),
    link = useLocalLink();
  const labels =
    data.navigation.sections.find((s) => s.id === "labels")?.fields || {};
  useEffect(() => {
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, []);
  return (
    <header className="navigation">
      <nav
        aria-label={labels.menuOpen}
        className={`menu ${open ? "is-open" : ""}`}
      >
        <div className="menu-items" id="sippy-menu" inert={!open}>
          {data.navigation.sections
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
        </div>
        <button
          className="menu-toggle"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="sippy-menu"
          aria-label={open ? labels.menuClose : labels.menuOpen}
        >
          <span />
          <span />
          <span />
        </button>
      </nav>
      <a href={link("/")} className="home-link" aria-label={labels.home}>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <path d="m4 10 8-7 8 7v10H4zM9 20v-7h6v7" />
        </svg>
      </a>
      <div className="languages">
        <LanguageLinks />
      </div>
    </header>
  );
}
