"use client";

import { useRef } from "react";
import Link from "next/link";
import { Copy, Media, useLocalLink, useSite } from "./ContentContext";
import { SiteHeader } from "./SiteChrome";

/** Order and three separate fruit entrances follow the recorded product carousel. */
export const sippyProductOrder = [
  "orange-nectar",
  "peach-nectar",
  "tropical-nectar",
  "guava-nectar",
  "mango-nectar",
  "apple-drink",
  "mango-drink",
  "colada-drink",
  "tropical-drink",
];

export function ProductSlider() {
  const d = useSite(),
    link = useLocalLink(),
    ref = useRef<HTMLElement>(null);
  const s = d.content.sections.find((s) => s.id === "hero");
  const labels =
    d.navigation.sections.find((s) => s.id === "labels")?.fields || {};
  const products = d.products
    .filter((p) => p.document.brand === "sippy")
    .sort(
      (a, b) =>
        sippyProductOrder.indexOf(a.document.id) -
        sippyProductOrder.indexOf(b.document.id),
    );
  const current = products.findIndex((p) => p.document.id === d.document.id);
  if (!s?.visible) return null;
  const reset = () => {
    ref.current?.style.setProperty("--pointer-x", "0");
    ref.current?.style.setProperty("--pointer-y", "0");
  };
  return (
    <section
      ref={ref}
      data-section="hero"
      className={`reference-product-stage minimalist-slider slider-${d.document.id}`}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty(
          "--pointer-x",
          String((e.clientX - r.left) / r.width - 0.5),
        );
        e.currentTarget.style.setProperty(
          "--pointer-y",
          String((e.clientY - r.top) / r.height - 0.5),
        );
      }}
      onPointerLeave={reset}
    >
      <SiteHeader product />
      <div className="reference-marquee" aria-hidden="true">
        {Array.from({ length: 8 }, (_, i) => (
          <Copy key={i} section="hero" field="flavour" />
        ))}
      </div>
      <div className="slider-pack-host">
        <Media slot={s.media.product} className="slider-pack" eager />
      </div>
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className={`slider-fruit-enter slider-fruit-${i}`}
          aria-hidden="true"
        >
          <Media
            slot={s.media[`fruit${i}`] || s.media.fruit}
            className="slider-fruit"
            eager
          />
        </div>
      ))}
      {products.length > 1 && (
        <nav className="reference-product-arrows" aria-label={labels.products}>
          {[-1, 1].map((step, i) => (
            <Link
              key={step}
              aria-label={i ? labels.next : labels.previous}
              href={link(
                `/${products[(Math.max(0, current) + step + products.length) % products.length].document.slug}`,
              )}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={i ? "M7 4v16l13-8z" : "M17 4v16L4 12z"} />
              </svg>
            </Link>
          ))}
        </nav>
      )}
    </section>
  );
}
