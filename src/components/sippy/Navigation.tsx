"use client";
import { useEffect, useState } from "react";
import { reference } from "@/data/sippy";
export function Navigation() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, []);
  return (
    <header className="navigation">
      <nav
        aria-label="Main navigation"
        className={`menu ${open ? "is-open" : ""}`}
      >
        <div className="menu-items" id="sippy-menu" inert={!open}>
          <a href={`${reference}/`}>Home</a>
          <span>FAQ</span>
          <a href="#contact" onClick={() => setOpen(false)}>
            Contact
          </a>
        </div>
        <button
          className="menu-toggle"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="sippy-menu"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          <span />
          <span />
          <span />
        </button>
      </nav>
      <a
        href={`${reference}/`}
        className="home-link"
        aria-label="Gulbahar home"
      >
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
      <nav className="languages" aria-label="Language">
        <span aria-current="page">English</span>
        <a href={`${reference}/sippy-home-dari`} lang="fa">
          Dari
        </a>
        <a href={`${reference}/sippy-home-pashto`} lang="ps">
          Pashto
        </a>
      </nav>
    </header>
  );
}
