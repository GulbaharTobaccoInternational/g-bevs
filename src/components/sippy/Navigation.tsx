"use client";
import { useEffect, useRef, useState } from "react";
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
  const toggleRef = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const labels =
    data.navigation.sections.find((s) => s.id === "labels")?.fields || {};
  useEffect(() => {
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    const window = headerRef.current!.ownerDocument.defaultView!;
    const outside = (e: PointerEvent) => {
      if ((e.target as Element).closest?.("[data-pencil]")) return;
      if (!headerRef.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("pointerdown", outside);
    window.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("keydown", escape);
      window.removeEventListener("pointerdown", outside);
    };
  }, [open]);
  return (
    <header ref={headerRef} className="navigation">
      <nav
        aria-label={labels.menuOpen}
        className={`menu ${open ? "is-open" : ""}`}
      >
        <button
          ref={toggleRef}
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
        <div className="menu-items" id="sippy-menu" inert={!open}>
          {data.navigation.sections
            .filter((s) => s.layout === "links" && s.visible)
            .sort((a, b) => a.order - b.order)
            .map((s) => (
              <a
                key={s.id}
                href={link(s.fields.href)}
                aria-current={s.id === data.document.brand ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                <SharedCopy source="navigation" section={s.id} field="label" />
              </a>
            ))}
        </div>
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
        <LanguageLinks fixedLabels />
      </div>
    </header>
  );
}
