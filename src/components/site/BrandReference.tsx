"use client";

import type { CSSProperties } from "react";
import type { Section } from "@/lib/cms/model";
import {
  Copy,
  LanguageLinks,
  Media,
  useLocalLink,
  useSite,
  useTextStyle,
} from "./ContentContext";
import { SiteFooter, SiteHeader } from "./SiteChrome";
import { CHILLUP_BRUSH_MASK, CHILLUP_BRUSH_PATH } from "./approved-brush";

type IconRegion = [number, number, number];
const sceneIcons: Record<
  string,
  { size: [number, number]; icons: IconRegion[] }
> = {
  "chillup-hero": {
    size: [1445, 1088],
    icons: [
      [115, 745, 74],
      [246, 745, 74],
      [378, 745, 74],
    ],
  },
  "chillup-pure": {
    size: [1672, 941],
    icons: [
      [69, 488, 118],
      [235, 488, 118],
      [401, 488, 118],
    ],
  },
  "chillup-pure-side": {
    size: [1672, 941],
    icons: [
      [1205, 142, 124],
      [1205, 314, 124],
      [1205, 486, 124],
    ],
  },
  "chillup-citrus": {
    size: [1774, 887],
    icons: [
      [123, 730, 104],
      [481, 730, 104],
      [832, 730, 104],
      [1165, 730, 104],
      [1465, 730, 104],
    ],
  },
  "milano-hero": {
    size: [1632, 963],
    icons: [
      [68, 616, 53],
      [68, 692, 53],
      [68, 768, 53],
      [68, 842, 53],
    ],
  },
  "milano-classic": {
    size: [1708, 920],
    icons: [
      [858, 646, 83],
      [1152, 646, 83],
      [1428, 646, 83],
    ],
  },
};

// These masks lift only the flattened UI marks out of the original scenes.
// Can silhouettes, lighting, trails and the source files remain unchanged.
const sceneUiMasks: Record<
  string,
  { file: string; size: [number, number]; shapes: string }
> = {
  "chillup-hero": {
    file: "chillup-hero-scene.webp",
    size: [1445, 1088],
    shapes:
      '<circle cx="152" cy="782" r="40"/><circle cx="283" cy="782" r="40"/><circle cx="415" cy="782" r="40"/><rect x="215" y="742" width="4" height="130"/><rect x="345" y="742" width="4" height="130"/>',
  },
  "chillup-pure": {
    file: "chillup-podium-scene.webp",
    size: [1672, 941],
    shapes:
      '<circle cx="128" cy="547" r="63"/><circle cx="294" cy="547" r="63"/><circle cx="460" cy="547" r="63"/><circle cx="1267" cy="204" r="66"/><circle cx="1267" cy="376" r="66"/><circle cx="1267" cy="548" r="66"/><rect x="1341" y="296" width="242" height="8"/><rect x="1341" y="462" width="242" height="9"/>',
  },
  "chillup-citrus": {
    file: "chillup-citrus-scene.webp",
    size: [1774, 887],
    shapes: `<path transform="translate(216 400)" d="${CHILLUP_BRUSH_PATH}" stroke="black" stroke-width="1.8"/>`,
  },
  "milano-hero": {
    file: "milano-hero-scene.webp",
    size: [1632, 963],
    shapes:
      '<rect x="66" y="447" width="324" height="20"/><circle cx="94.5" cy="642.5" r="32"/><circle cx="94.5" cy="718.5" r="32"/><circle cx="94.5" cy="794.5" r="32"/><circle cx="94.5" cy="868.5" r="32"/><rect x="129" y="675" width="185" height="9"/><rect x="129" y="751" width="185" height="9"/><rect x="129" y="827" width="203" height="9"/>',
  },
  "milano-classic": {
    file: "milano-classic-scene.webp",
    size: [1708, 920],
    shapes:
      '<rect x="973" y="402" width="161" height="6"/><circle cx="899.5" cy="687.5" r="44"/><circle cx="1193.5" cy="687.5" r="44"/><circle cx="1469.5" cy="687.5" r="44"/><rect x="1126" y="657" width="7" height="62"/><rect x="1403" y="657" width="7" height="62"/>',
  },
  "milano-two-sides": {
    file: "milano-variants-scene.webp",
    size: [1671, 941],
    shapes:
      '<rect x="79" y="580" width="300" height="77" rx="2" fill="none" stroke="black" stroke-width="10"/><rect x="313" y="604" width="29" height="29"/><rect x="506" y="530" width="63" height="6"/><rect x="1404" y="530" width="62" height="6"/>',
  },
};

function sceneMaskStyle(theme: string, section: Section): CSSProperties {
  const mask = sceneUiMasks[`${theme}-${section.id}`];
  if (!mask || section.media.scene?.src !== `/assets/reference/${mask.file}`)
    return {};
  const [w, h] = mask.size;
  // Feather the retired hero UI into its dark background, so RTL movement
  // does not leave hard circular cutouts at the original English coordinates.
  const feather = theme === "milano" && section.id === "hero";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${feather ? '<defs><filter id="soften"><feGaussianBlur stdDeviation="2"/></filter></defs>' : ""}<mask id="ui"><rect width="${w}" height="${h}" fill="white"/><g fill="black"${feather ? ' filter="url(#soften)"' : ""}>${mask.shapes}</g></mask><rect width="${w}" height="${h}" fill="white" mask="url(#ui)"/></svg>`;
  return {
    "--br-scene-mask": `url("data:image/svg+xml,${encodeURIComponent(svg)}")`,
  } as CSSProperties;
}

function HeadingAccent({
  section,
  mark = false,
  brush = false,
}: {
  section: Section;
  mark?: boolean;
  brush?: boolean;
}) {
  return (
    <span
      className={`br-heading-accent ${mark ? "br-accent-mark" : brush ? "br-accent-brush" : "br-accent-rule"}`}
      aria-hidden="true"
      style={
        brush && section.media.scene
          ? {
              backgroundImage: `url("${section.media.scene.src}")`,
              backgroundSize: `${(1774 / 320) * 100}% ${(887 / 72) * 100}%`,
              backgroundPosition: `${(216 / (1774 - 320)) * 100}% ${(400 / (887 - 72)) * 100}%`,
              maskImage: CHILLUP_BRUSH_MASK,
              maskSize: "100% 100%",
              maskRepeat: "no-repeat",
            }
          : mark && section.media.scene
            ? {
                backgroundImage: `url("${section.media.scene.src}")`,
                backgroundSize: `${(1632 / 56) * 100}% ${(963 / 16) * 100}%`,
                backgroundPosition: `${(68 / (1632 - 56)) * 100}% ${(448 / (963 - 16)) * 100}%`,
              }
            : undefined
      }
    />
  );
}

function SectionHeading({
  section,
  first,
}: {
  section: Section;
  first: boolean;
}) {
  const milano = useSite().content.theme === "milano";
  return (
    <div className="br-title">
      <div className="br-heading-row">
        <Copy
          section={section.id}
          field="eyebrow"
          as="p"
          className="br-eyebrow"
          numeric={/^[\d\u0660-\u0669\u06f0-\u06f9]+$/u.test(
            section.fields.eyebrow || "",
          )}
        />
        <Copy section={section.id} field="heading" as={first ? "h1" : "h2"} />
      </div>
      {section.fields.subtitle && (
        <div className="br-slogan">
          {milano && first && <HeadingAccent section={section} mark />}
          <Copy
            section={section.id}
            field="subtitle"
            as="p"
            className="br-subtitle"
            naturalWrap={milano}
          />
        </div>
      )}
      {milano && section.id === "classic" && (
        <HeadingAccent section={section} />
      )}
      {!milano && section.id === "citrus" && (
        <HeadingAccent section={section} brush />
      )}
    </div>
  );
}

function FeatureCard({
  section,
  index,
  side = false,
}: {
  section: Section;
  index: number;
  side?: boolean;
}) {
  const data = useSite();
  const direction = data.locale === "en" ? "ltr" : "rtl";
  const title = side ? `side${index}Title` : `benefit${index}`;
  const body = side ? `side${index}Body` : `benefit${index}Body`;
  return (
    <article className={`br-benefit br-benefit-${index}`} dir={direction}>
      <SceneIcon section={section} index={index} side={side} />
      <div className="br-feature-copy" dir={direction}>
        <Copy
          section={section.id}
          field={title}
          as="h3"
          naturalWrap={
            !(
              data.content.theme === "chillup" &&
              section.id === "citrus" &&
              data.locale === "en"
            )
          }
        />
        <Copy section={section.id} field={body} as="p" naturalWrap />
      </div>
      <span className="br-feature-divider" aria-hidden="true" />
    </article>
  );
}

function FeatureGrid({
  section,
  side = false,
}: {
  section: Section;
  side?: boolean;
}) {
  const indexes = (side ? [1, 2, 3] : [1, 2, 3, 4, 5]).filter(
    (i) => section.fields[side ? `side${i}Title` : `benefit${i}`],
  );
  return indexes.length ? (
    <div className={side ? "br-side" : "br-benefits"} data-feature-banner>
      {indexes.map((i) => (
        <FeatureCard key={i} section={section} index={i} side={side} />
      ))}
    </div>
  ) : null;
}

/** Reuse the actual reference icon as a sprite within its feature component.
 * Packaging and the source scene remain unchanged. */
function SceneIcon({
  section,
  index,
  side = false,
}: {
  section: Section;
  index: number;
  side?: boolean;
}) {
  const { content } = useSite();
  const sprite =
    sceneIcons[`${content.theme}-${section.id}${side ? "-side" : ""}`];
  const region = sprite?.icons[index - 1];
  if (!sprite || !region || !section.media.scene) return null;
  const [x, y, size] = region,
    [width, height] = sprite.size;
  return (
    <span
      className="br-feature-icon"
      aria-hidden="true"
      style={{
        backgroundImage: `url("${section.media.scene.src}")`,
        backgroundSize: `${(width / size) * 100}% ${(height / size) * 100}%`,
        backgroundPosition: `${(x / (width - size)) * 100}% ${(y / (height - size)) * 100}%`,
      }}
    />
  );
}

/** Layout coordinates remain LTR in every language; only copy changes direction. */
export function ReferenceLanding() {
  const data = useSite();
  const link = useLocalLink();
  const hero = data.content.sections.find((s) => s.id === "hero");
  const direction = data.locale === "en" ? "ltr" : "rtl";
  if (!hero?.visible) return null;
  return (
    <div
      className="brand-reference-group"
      dir="ltr"
      data-copy-direction={direction}
    >
      <main className="br-group-frame" data-section="hero">
        <Media slot={hero.media.scene} className="br-group-scene" eager />
        <header className="br-group-badge">
          <Media slot={hero.media.logo} eager />
          <h1 dir={direction}>
            <Copy section="hero" field="heading" />
          </h1>
        </header>
        <div className="br-group-languages">
          <LanguageLinks />
        </div>
        <div className="br-group-slogan" dir={direction}>
          <Copy section="hero" field="sceneSlogan" />
        </div>
        {(["sippy", "chillup", "milano"] as const).map((brand) => (
          <a
            key={brand}
            className={`br-group-link br-link-${brand}`}
            href={link(brand === "sippy" ? "/sippy-home-english" : `/${brand}`)}
          >
            {brand === "milano" ? (
              <img
                className="br-group-product br-milano-classic"
                src="/assets/milano-2026/03_Classic_Medium_Upright.webp"
                alt={hero.media.milanoSceneProduct?.alt ?? "Milano Classic"}
                width={363}
                height={1000}
              />
            ) : (
              <Media
                slot={hero.media[`${brand}SceneProduct`]}
                className="br-group-product"
                eager
              />
            )}
            <span className="br-group-name" dir={direction}>
              <Copy section="hero" field={`${brand}Name`} />
            </span>
            <span className="br-group-pill" dir={direction}>
              <Copy section="hero" field={brand} />
            </span>
          </a>
        ))}
      </main>
    </div>
  );
}

function Campaign({ section, first }: { section: Section; first: boolean }) {
  const data = useSite();
  const link = useLocalLink();
  const style = useTextStyle(section.id);
  const direction = data.locale === "en" ? "ltr" : "rtl";
  const classes = `br-section br-${data.content.theme}-${section.id}${first ? " br-hero" : ""}`;
  return (
    <section className={classes} id={section.id} data-section={section.id}>
      <div className="br-frame" style={style}>
        <div
          className="br-artwork"
          aria-hidden="true"
          style={sceneMaskStyle(data.content.theme, section)}
        >
          <Media
            slot={section.media.scene}
            className="br-scene"
            eager={first}
          />
        </div>
        {first && (
          <Media
            slot={section.media.productOverlay || section.media.product}
            className="br-mobile-product"
            eager
          />
        )}
        <div className="br-content">
          <div className="br-copy-zone" dir={direction}>
            <SectionHeading section={section} first={first} />
            <div className="br-body">
              <Copy section={section.id} field="body" as="p" />
            </div>
            {section.fields.button && section.fields.href && (
              <a className="br-button" href={link(section.fields.href)}>
                <Copy section={section.id} field="button" />
                {data.content.theme === "milano" &&
                  section.id === "two-sides" && (
                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M4 12h16m-7-7 7 7-7 7"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      />
                    </svg>
                  )}
              </a>
            )}
          </div>
          <FeatureGrid section={section} />
        </div>
        <FeatureGrid section={section} side />
        {section.fields.classic && (
          <>
            <div className="br-classic" dir={direction}>
              <Copy section={section.id} field="classic" as="h3" />
              <Copy section={section.id} field="classicBody" as="p" />
              <HeadingAccent section={section} />
            </div>
            <div className="br-green" dir={direction}>
              <Copy section={section.id} field="green" as="h3" />
              <Copy section={section.id} field="greenBody" as="p" />
              <HeadingAccent section={section} />
            </div>
          </>
        )}
      </div>
    </section>
  );
}

function Moments({ section }: { section: Section }) {
  const direction = useSite().locale === "en" ? "ltr" : "rtl";
  return (
    <section className="br-moments" data-section={section.id}>
      <div className="br-moments-inner">
        <div dir={direction} className="br-moments-heading">
          <Copy section={section.id} field="heading" as="h2" />
          <Copy section={section.id} field="body" as="p" />
        </div>
        <div className="br-moment-cards">
          {["gathering", "fresh", "cool", "together"].map((key) => (
            <article key={key}>
              <div className="br-card-photo">
                <Media slot={section.media[key]} />
              </div>
              <div className="br-card-copy" dir={direction}>
                <Copy section={section.id} field={`${key}Title`} as="h3" />
                <Copy section={section.id} field={`${key}Body`} as="p" />
              </div>
            </article>
          ))}
        </div>
        <div dir={direction} className="br-moment-signoff">
          <Copy section={section.id} field="subtitle" as="p" />
        </div>
      </div>
    </section>
  );
}

export function ReferenceBrandPage() {
  const data = useSite();
  const direction = data.locale === "en" ? "ltr" : "rtl";
  return (
    <div
      className={`brand-reference theme-${data.content.theme}`}
      dir="ltr"
      data-copy-direction={direction}
    >
      <div className="br-header-frame">
        <SiteHeader />
      </div>
      <main>
        {data.content.sections
          .filter((s) => s.visible && s.layout !== "artwork")
          .sort((a, b) => a.order - b.order)
          .map((section, index) =>
            section.layout === "cards" ? (
              <Moments section={section} key={section.id} />
            ) : (
              <Campaign
                section={section}
                first={index === 0}
                key={section.id}
              />
            ),
          )}
      </main>
      <div dir={direction}>
        <SiteFooter />
      </div>
    </div>
  );
}
