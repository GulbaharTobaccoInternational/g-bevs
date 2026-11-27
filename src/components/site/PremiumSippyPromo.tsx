"use client";
import { Copy, Media, useSite } from "./ContentContext";
import type { Section } from "@/lib/cms/model";

export function PremiumSippyPromo({ section: s }: { section: Section }) {
  const day = s.id === "every-day";
  const d = useSite();
  const sourceScene = Boolean(s.media.scene);
  return (
    <section
      className={`premium-sippy-promo faithful-promo premium-${s.id} premium-flavour-${d.document.id} ${sourceScene ? "promo-source-scene" : "promo-layered-scene"}`}
      data-section={s.id}
    >
      <div className="premium-art" aria-hidden="true">
        {sourceScene ? (
          <Media slot={s.media.scene} className="premium-original-scene" />
        ) : day ? (
          <Media slot={s.media.refreshmentArt} className="premium-glass" />
        ) : (
          <>
            <Media slot={s.media.splash} className="premium-splash" />
            <div className="premium-carton-depth">
              <Media slot={s.media.product} className="premium-pack" />
            </div>
            <Media slot={s.media.fruitComposition} className="premium-fruits" />
          </>
        )}
      </div>
      <div className="premium-copy">
        <Copy section={s.id} field="heading" as="h2" />
        <div className="premium-features">
          {[1, 2, 3, 4, 5]
            .filter((i) => s.fields[`item${i}Title`])
            .map((i) => (
              <article key={i}>
                <svg
                  viewBox="0 0 40 40"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.3"
                  aria-hidden="true"
                >
                  <path
                    d={
                      (day
                        ? [
                            "M10 27c-2-12 4-18 20-18 0 16-5 23-15 20m-1-1 12-13",
                            "M14 7h12m-9 0v10L8 32h24l-9-15V7M12 27l15-14",
                            "m20 6 4 9 10 5-10 4-4 10-4-10-10-4 10-5Z",
                            "M20 6c-4 7-12 14-12 21a12 12 0 0 0 24 0c0-7-8-14-12-21Z",
                            "M12 10h16v25H12zm3-5h10v5H15zM26 10l4-6",
                          ]
                        : [
                            "M20 3a17 17 0 1 0 .1 0M20 9v12l8 5",
                            "M14 11a5 5 0 1 0 .1 0m12 1a4 4 0 1 0 .1 0M4 33v-7c0-7 19-7 19 0v7m1-11c6-3 12 0 12 5v6",
                            "M11 11h18v25H11zm0 0 6-7h12v7m-12-7v7m12 0 5-8",
                            "M20 13c-13-10-20 4-15 14 3 8 9 11 15 7 6 4 12 1 15-7 5-10-2-24-15-14m0 0c-2-8 2-11 8-10m-7 6c7 0 9-4 8-7",
                          ])[(i - 1) % (day ? 5 : 4)]
                    }
                  />
                </svg>
                <div>
                  <Copy section={s.id} field={`item${i}Title`} as="h3" />
                </div>
              </article>
            ))}
        </div>
      </div>
    </section>
  );
}
