"use client";
import type { CSSProperties } from "react";
import { Copy, Media, useSection, useSite } from "./ContentContext";
import type { Section } from "@/lib/cms/model";

const icons = [
  "M8 25C5 13 14 7 29 7c0 13-4 22-16 21m-2 2L25 13",
  "M19 4v30M4 19h30M8 8l22 22M30 8 8 30",
  "m19 3 4 11 11 5-11 4-4 12-4-12-11-4 11-5Z",
  "M19 3C15 10 7 18 7 24a12 12 0 0 0 24 0c0-6-8-14-12-21Z",
  "M12 10h15v24H12zm3-6h9v6h-9z",
];
function BannerCopy({ section, count }: { section: Section; count: number }) {
  const d = useSite();
  return (
    <div className="sippy-banner-copy" dir={d.locale === "en" ? "ltr" : "rtl"}>
      <Copy section={section.id} field="heading" as="h2" />
      <ul>
        {icons.slice(0, count).map((path, i) => (
          <li key={path}>
            <svg
              viewBox="0 0 38 38"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.3"
              aria-hidden="true"
            >
              <path d={path} />
            </svg>
            <Copy
              section={section.id}
              field={`item${i + 1}Title`}
              as="h3"
              naturalWrap
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
export function SippyProductFeatureBanner({ section }: { section: Section }) {
  const { document: d } = useSite();
  const hero = useSection("hero");
  // The approved Apple shot already contains its carton. All other new
  // plates use the unmodified product photograph, including its lettering.
  const original = section.media.bannerArt;
  const composite =
    d.id !== "apple-drink" && !original?.src.startsWith("/media/");
  const plate = composite
    ? { ...original, src: `/assets/sippy-series/${d.id}-feature.webp` }
    : original;
  const carton = composite ? hero?.media.product : section.media.cartonOverlay;
  return (
    <section
      className="sippy-banner sippy-feature-banner"
      data-section={section.id}
    >
      <div className="sippy-banner-art" aria-hidden="true">
        <Media slot={plate} className="sippy-scene" />
        {carton && (
          <div
            className="sippy-carton-angle"
            style={
              {
                "--pack-ratio": d.id.endsWith("-drink")
                  ? 687 / 1534
                  : 572 / 1384,
                "--pack-image": `url("${carton.src}")`,
              } as CSSProperties
            }
          >
            <Media
              slot={{ ...carton, alt: "" }}
              className={`sippy-banner-carton carton-${d.id}`}
            />
          </div>
        )}
        {composite && (
          <Media slot={plate} className="sippy-scene sippy-foreground" />
        )}
      </div>
      <BannerCopy section={section} count={4} />
    </section>
  );
}
export function SippyRefreshmentBanner({ section }: { section: Section }) {
  const {
    document: { id },
  } = useSite();
  const original = section.media.bannerArt;
  const glass =
    id === "apple-drink" || original?.src.startsWith("/media/")
      ? original
      : { ...original, src: `/assets/sippy-series/${id}-glass.webp` };
  return (
    <section
      className="sippy-banner sippy-refreshment-banner"
      data-section={section.id}
    >
      <BannerCopy section={section} count={5} />
      <div className="sippy-banner-art" aria-hidden="true">
        <Media slot={glass} className="sippy-glass" />
      </div>
    </section>
  );
}
