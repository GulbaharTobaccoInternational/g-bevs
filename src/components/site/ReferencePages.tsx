"use client";
import { ProductSlider } from "./ProductSlider";
import { Copy, Media, useSite } from "./ContentContext";
import { SiteFooter } from "./SiteChrome";
import {
  SippyProductFeatureBanner,
  SippyRefreshmentBanner,
} from "./SippyProductBanners";
import type { Section } from "@/lib/cms/model";

function ProductDetails({ section: s }: { section: Section }) {
  if (s.id === "details")
    return (
      <section className="reference-description" data-section={s.id}>
        <Copy section={s.id} field="heading" as="h1" />
        <Copy section={s.id} field="body" as="p" />
      </section>
    );
  if (s.layout === "benefits")
    return (
      <section className="reference-benefits" data-section={s.id}>
        {[1, 2, 3, 4].map((i) => (
          <article key={i}>
            <Media
              slot={
                s.media[`item${i}`]?.src ===
                "/assets/generated/peach-fruit.webp"
                  ? {
                      ...s.media[`item${i}`],
                      src: "/assets/reference/peach-single.webp",
                    }
                  : s.media[`item${i}`]
              }
              className="benefit-illustration"
            />
            <Copy section={s.id} field={`item${i}Title`} as="h3" />
            <Copy section={s.id} field={`item${i}Body`} as="p" />
          </article>
        ))}
        {[1, 2, 3, 4, 5, 6, 7].map((i) => (
          <img
            key={i}
            className={`detail-droplet detail-droplet-${i}`}
            data-water-droplet={
              i % 3 === 0 ? "large" : i % 3 === 1 ? "small" : "medium"
            }
            src={`/assets/drop-${i % 3 === 0 ? "large" : i % 3 === 1 ? "small" : "medium"}.webp`}
            alt=""
          />
        ))}
      </section>
    );
  if (s.id === "refreshment") return <SippyProductFeatureBanner section={s} />;
  if (s.id === "every-day") return <SippyRefreshmentBanner section={s} />;
  return null;
}
export function ReferenceProductPage() {
  const d = useSite();
  return (
    <div className={`reference-product theme-sippy flavour-${d.document.id}`}>
      <main>
        <ProductSlider key={d.document.id} />
        <div className="product-content reference-canvas">
          {d.content.sections
            .filter(
              (s) => s.visible && s.id !== "hero" && s.layout !== "artwork",
            )
            .sort((a, b) => a.order - b.order)
            .map((s) => (
              <ProductDetails section={s} key={s.id} />
            ))}
        </div>
        <SiteFooter />
      </main>
    </div>
  );
}

export function CreativePromo({ section: s }: { section: Section }) {
  return (
    <section className={`creative-promo creative-${s.id}`} data-section={s.id}>
      <div className="creative-promo-art">
        <Media slot={s.media.fruit} className="creative-fruit" />
        <Media slot={s.media.product} className="creative-pack" />
      </div>
      <div className="creative-promo-copy">
        <Copy section={s.id} field="heading" as="h2" />
        <Copy section={s.id} field="body" as="p" />
        <div className="creative-features">
          {[1, 2, 3, 4, 5]
            .filter((i) => s.fields[`item${i}Title`])
            .map((i) => (
              <article key={i}>
                <Media slot={s.media[`item${i}`]} className="creative-icon" />
                <Copy section={s.id} field={`item${i}Title`} as="h3" />
                <Copy section={s.id} field={`item${i}Body`} as="p" />
              </article>
            ))}
        </div>
      </div>
    </section>
  );
}
