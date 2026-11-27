"use client";
import {
  Copy,
  Media,
  useLocalLink,
  useSite,
  useTextStyle,
} from "./ContentContext";
import { SiteFooter, SiteHeader } from "./SiteChrome";
import { CreativePromo } from "./ReferencePages";
import type { Section } from "@/lib/cms/model";
function BrandSection({
  section: s,
  index,
}: {
  section: Section;
  index: number;
}) {
  const d = useSite(),
    link = useLocalLink();
  const style = useTextStyle(s.id);
  return (
    <section
      id={s.id}
      className={`brand-section section-${s.id} layout-${s.layout} ${index % 2 ? "reverse" : ""}`}
      data-section={s.id}
      style={style}
    >
      <div className="section-light" aria-hidden="true" />
      {s.media.background && (
        <Media
          slot={s.media.background}
          className="brand-background"
          eager={index === 0}
        />
      )}
      {s.layout === "cards" ? (
        <>
          <div className="moments-heading">
            <Copy section={s.id} field="heading" as="h2" />
            <Copy section={s.id} field="body" as="p" />
          </div>
          <div className="moment-cards">
            {["gathering", "fresh", "cool", "together"].map((k) => (
              <article key={k}>
                <div className="card-photo">
                  <Media slot={s.media[k]} />
                </div>
                <Copy section={s.id} field={`${k}Title`} as="h3" />
                <Copy section={s.id} field={`${k}Body`} as="p" />
              </article>
            ))}
          </div>
          <Copy
            section={s.id}
            field="subtitle"
            as="p"
            className="moment-signoff"
          />
        </>
      ) : (
        <>
          <div className="brand-copy">
            <Copy
              section={s.id}
              field="eyebrow"
              as="p"
              className="brand-eyebrow"
            />
            <Copy
              section={s.id}
              field="heading"
              as={index === 0 ? "h1" : "h2"}
            />
            <Copy
              section={s.id}
              field="subtitle"
              as="p"
              className="brand-subtitle"
            />
            <Copy section={s.id} field="body" as="p" className="brand-body" />
            {s.fields.benefit1 && (
              <div className="brand-benefits">
                {[1, 2, 3, 4]
                  .filter((i) => s.fields[`benefit${i}`])
                  .map((i) => (
                    <div key={i}>
                      <span aria-hidden="true">
                        {d.content.theme === "milano"
                          ? ["ϟ", "◎", "↗", "◇"][i - 1]
                          : ["◉", "◌", "❄", "◇"][i - 1]}
                      </span>
                      <Copy section={s.id} field={`benefit${i}`} />
                    </div>
                  ))}
              </div>
            )}
            {s.fields.classic && (
              <div className="variant-copy">
                <div>
                  <Copy section={s.id} field="classic" as="h3" />
                  <Copy section={s.id} field="classicBody" as="p" />
                </div>
                <div>
                  <Copy section={s.id} field="green" as="h3" />
                  <Copy section={s.id} field="greenBody" as="p" />
                </div>
              </div>
            )}
            {s.fields.button && s.fields.href && (
              <a className="brand-cta" href={link(s.fields.href)}>
                <Copy section={s.id} field="button" />
                <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>
          <div className="brand-art" aria-hidden={!s.media.product?.alt}>
            {s.id === "motion" ? (
              <div className="motion-cans">
                {[0, 1, 2, 3, 4].map((i) => (
                  <Media key={i} slot={s.media.product} />
                ))}
              </div>
            ) : (
              <Media slot={s.media.product} eager={index === 0} />
            )}
            <div className="product-plinth" />
          </div>
        </>
      )}
    </section>
  );
}
export function BrandPage() {
  const d = useSite();
  return (
    <div className={`brand-page theme-${d.content.theme}`}>
      <SiteHeader />
      <main>
        {d.content.sections
          .filter((s) => s.visible && s.layout !== "artwork")
          .sort((a, b) => a.order - b.order)
          .map((s, i) => (
            <BrandSection section={s} index={i} key={s.id} />
          ))}
      </main>
      <SiteFooter />
    </div>
  );
}
export function LandingPage() {
  const d = useSite(),
    link = useLocalLink();
  const hero = d.content.sections.find((s) => s.id === "hero")!;
  return (
    <div className="group-page">
      <SiteHeader />
      <main className="brand-gateway">
        <h1>
          <Copy section="hero" field="heading" />
        </h1>
        {(["sippy", "chillup", "milano"] as const).map((brand) => (
          <a
            key={brand}
            className={`gateway-panel gateway-${brand}`}
            href={link(brand === "sippy" ? "/sippy-home-english" : `/${brand}`)}
          >
            <div className="gateway-effects" />
            {brand !== "sippy" && (
              <Media
                className="gateway-background"
                slot={hero.media[`${brand}Background`]}
                eager
              />
            )}
            {brand === "sippy" && (
              <Media
                className="gateway-background"
                slot={hero.media.background}
                eager
              />
            )}
            <Media className="gateway-product" slot={hero.media[brand]} eager />
            {brand === "sippy" && (
              <Media
                className="gateway-product gateway-second"
                slot={hero.media["sippy-second"]}
                eager
              />
            )}
            <div className="gateway-caption">
              <span className="gateway-name">
                <Copy section="hero" field={`${brand}Name`} />
              </span>
              <Copy section="hero" field={brand} />
              <span className="gateway-arrow" aria-hidden="true">
                ↗
              </span>
            </div>
          </a>
        ))}
      </main>
      <SiteFooter />
    </div>
  );
}
export function ProductPage() {
  const d = useSite(),
    link = useLocalLink();
  const s = d.content.sections.find((s) => s.id === "hero")!;
  const labels =
    d.navigation.sections.find((s) => s.id === "labels")?.fields || {};
  const products = d.products.filter(
      (p) => p.document.brand === d.document.brand,
    ),
    i = products.findIndex((p) => p.document.id === d.document.id);
  return (
    <div
      className={`product-page theme-${d.content.theme} flavour-${d.document.id}`}
    >
      <SiteHeader />
      <main>
        <section className="product-stage" data-section="hero">
          <div className="flavour-marquee" aria-hidden="true">
            {[0, 1, 2, 3].map((i) => (
              <Copy key={i} section="hero" field="flavour" />
            ))}
          </div>
          <Media className="detail-pack" slot={s.media.product} eager />
          {s.media.fruit && (
            <>
              <Media className="detail-fruit fruit-one" slot={s.media.fruit} />
              <Media className="detail-fruit fruit-two" slot={s.media.fruit} />
            </>
          )}
          {products.length > 1 && (
            <nav className="product-arrows">
              <a
                aria-label={labels.previous}
                href={link(
                  `/${products[(i + products.length - 1) % products.length].document.slug}`,
                )}
              >
                ←
              </a>
              <a
                aria-label={labels.next}
                href={link(
                  `/${products[(i + 1) % products.length].document.slug}`,
                )}
              >
                →
              </a>
            </nav>
          )}
        </section>
        <section className="product-description">
          <Copy section="hero" field="heading" as="h1" />
          <Copy section="hero" field="body" as="p" />
          <a
            className="collection-link"
            href={link(
              `/${d.document.brand === "sippy" ? "sippy-home-english" : d.document.brand}`,
            )}
          >
            {labels.back} ↗
          </a>
        </section>
        {d.content.sections
          .filter((s) => s.id !== "hero" && s.visible)
          .sort((a, b) => a.order - b.order)
          .map((s) =>
            s.layout !== "benefits" ? (
              <CreativePromo section={s} key={s.id} />
            ) : (
              <section
                className={`product-detail-section detail-${s.layout} detail-${s.id}`}
                key={s.id}
                data-section={s.id}
              >
                <Copy section={s.id} field="heading" as="h2" />
                <Copy section={s.id} field="body" as="p" />
                <div className="product-detail-items">
                  {[1, 2, 3, 4, 5]
                    .filter((i) => s.fields[`item${i}Title`])
                    .map((i) => (
                      <article key={i}>
                        <Media
                          slot={s.media[`item${i}`]}
                          className="product-feature-illustration"
                        />
                        <Copy section={s.id} field={`item${i}Title`} as="h3" />
                        <Copy section={s.id} field={`item${i}Body`} as="p" />
                      </article>
                    ))}
                </div>
                {s.layout !== "benefits" && (
                  <div className="detail-section-art">
                    <Media
                      slot={s.media.product}
                      className="detail-section-pack"
                    />
                    <Media
                      slot={s.media.fruit}
                      className="detail-section-fruit"
                    />
                  </div>
                )}
              </section>
            ),
          )}
        <nav className="related-products">
          {products.map((p) => (
            <a href={link(`/${p.document.slug}`)} key={p.document.id}>
              <Media
                slot={
                  p.content.sections.find((s) => s.id === "hero")?.media.product
                }
              />
              <span>{p.content.title}</span>
            </a>
          ))}
        </nav>
      </main>
      <SiteFooter />
    </div>
  );
}
