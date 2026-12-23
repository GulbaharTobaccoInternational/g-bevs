"use client";
import { SiteHeader } from "./SiteChrome";
import { type CSSProperties } from "react";
import { topLabel } from "@/lib/cms/visual-fields";
import { SharedCopy, typographyStyle, useSite } from "./ContentContext";
import type { Section } from "@/lib/cms/model";

const root = "/assets/milano-2026/";
const canArt = {
  hero: "01_Classic_Gentle_Tilt.webp",
  classic: "02_Classic_Dynamic_Diagonal.webp",
  black: "03_Classic_Medium_Upright.webp",
  green: "04_Green_Power_Upright.webp",
} as const;

function Can({
  name,
  className = "",
}: {
  name: keyof typeof canArt;
  className?: string;
}) {
  return (
    <span className={`m-can can-hover ${className}`}>
      <img
        src={root + canArt[name]}
        alt={
          name === "green"
            ? "Milano Green Power"
            : "Milano Classic Energy Drink"
        }
        draggable={false}
      />
    </span>
  );
}
function Text({
  section,
  field,
  as: Tag = "p",
  className = "",
}: {
  section: Section | undefined;
  field: string;
  as?: "p" | "h1" | "h2" | "h3" | "span";
  className?: string;
}) {
  const data = useSite();
  if (!section) return null;
  const text =
    section.fields[field] ||
    (field === "backToTop" ? topLabel[data.locale] : "");
  if (!text) return null;
  const style: CSSProperties = typographyStyle(
    {
      ...data.content.typography,
      ...section.typography,
      ...section.elementTypography[field],
    },
    data.fonts,
  );
  return (
    <Tag
      className={className}
      data-content={`${section.id}.${field}`}
      data-custom-size={style.fontSize ? true : undefined}
      style={style}
    >
      {text}
    </Tag>
  );
}
function Icon({ n }: { n: number }) {
  return (
    <img
      className="m-icon"
      src={`${root}icon-${n}.svg`}
      alt=""
      aria-hidden="true"
    />
  );
}
function Heading({
  section,
  hero = false,
}: {
  section: Section;
  hero?: boolean;
}) {
  return (
    <div className={`m-heading ${hero ? "m-hero-heading" : ""}`}>
      <Text section={section} field="eyebrow" className="m-eyebrow" />
      <Text section={section} field="heading" as={hero ? "h1" : "h2"} />
    </div>
  );
}
export function Milano() {
  const data = useSite();
  const sections = ["hero", "classic", "two-sides", "motion"]
    .map((id) => data.content.sections.find((s) => s.id === id))
    .filter((s): s is Section => !!s?.visible);
  const direction = data.locale === "en" ? "ltr" : "rtl";
  return (
    <main
      id="milano-top"
      className="milano-new"
      data-locale={data.locale}
      dir="ltr"
    >
      {sections.map((section) => (
        <section
          key={section.id}
          id={section.id}
          data-section={section.id}
          className={`m-section m-${section.id}`}
        >
          {section.id === "hero" && (
            <>
              <SiteHeader presentation="milano" />
              <div className="m-hero-copy" dir={direction}>
                <div className="m-hero-intro">
                  <Heading section={section} hero />
                  <div className="m-slogan">
                    <Icon n={1} />
                    <Text section={section} field="subtitle" />
                  </div>
                </div>
                <Text section={section} field="body" className="m-body" />
                <div className="m-hero-features">
                  {[2, 3, 4, 6].map((n, i) => (
                    <article className="m-hero-feature" key={n}>
                      <Icon n={n} />
                      <Text section={section} field={`benefit${i + 1}`} />
                    </article>
                  ))}
                </div>
              </div>
              <Can name="hero" className="m-hero-can" />
            </>
          )}
          {section.id === "classic" && (
            <>
              <Can name="classic" className="m-classic-can" />
              <div className="m-classic-copy" dir={direction}>
                <div className="m-classic-intro">
                  <div className="m-classic-title">
                    <div className="m-number-group">
                      <Text
                        section={section}
                        field="eyebrow"
                        className="m-number"
                      />
                      <span className="m-rule" />
                    </div>
                    <Text section={section} field="heading" as="h2" />
                  </div>
                  <Text section={section} field="body" className="m-body" />
                </div>
                <div className="m-classic-features" dir="ltr">
                  {[2, 7, 5].map((n, i) => (
                    <article key={n} dir={direction}>
                      <Icon n={n} />
                      <Text
                        section={section}
                        field={`benefit${i + 1}`}
                        as="h3"
                      />
                      <Text
                        section={section}
                        field={`benefit${i + 1}Body`}
                        className="m-feature-body"
                      />
                    </article>
                  ))}
                </div>
              </div>
            </>
          )}
          {section.id === "two-sides" && (
            <>
              <div className="m-promo" dir={direction}>
                <Heading section={section} />
                <Text section={section} field="body" className="m-body" />
                <a className="m-contact-button" href="#contact">
                  <span dir={direction}>
                    <Text section={section} field="cta" as="span" />
                  </span>
                  <svg
                    viewBox="0 0 30 24"
                    width="24"
                    height="20"
                    aria-hidden="true"
                  >
                    <path
                      d="M0 12h27M17 2l10 10-10 10"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                  </svg>
                </a>
              </div>
              {(
                [
                  ["classic", "black"],
                  ["green", "green"],
                ] as const
              ).map(([key, can]) => (
                <div className={`m-variant m-variant-${key}`} key={key}>
                  <div className="m-variant-copy" dir={direction}>
                    <Text section={section} field={key} as="h3" />
                    <Text
                      section={section}
                      field={`${key}Body`}
                      className="m-body"
                    />
                    <span className="m-rule" />
                  </div>
                  <div className="m-variant-stage">
                    <Can name={can} />
                  </div>
                </div>
              ))}
            </>
          )}
          {section.id === "motion" && (
            <>
              <div className="m-motion-copy" dir={direction}>
                <Heading section={section} />
                <Text section={section} field="body" className="m-body" />
              </div>
              <div
                className="m-motion-cans"
                aria-label="Five Milano Classic cans increasing in size"
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <span key={n} className="m-motion-can can-hover">
                    <img
                      draggable={false}
                      src={`${root}03_Classic_Medium_Tilt.webp`}
                      alt={n === 5 ? "Milano Classic Energy Drink" : ""}
                      aria-hidden={n !== 5}
                    />
                  </span>
                ))}
              </div>
            </>
          )}
        </section>
      ))}
      <footer className="m-footer" id="contact" tabIndex={-1}>
        <img src="/assets/reference/milano-logo.webp" alt="Milano" />
        <div>
          {(() => {
            const f = data.settings.sections.find(
              (s) => s.id === "identity",
            )?.fields;
            return (
              <>
                {f?.email && (
                  <a href={`mailto:${f.email}`}>
                    <SharedCopy
                      source="settings"
                      section="identity"
                      field="email"
                    />
                  </a>
                )}
                {f?.phone && (
                  <a href={`tel:${f.phone.replace(/[^+0-9]/g, "")}`}>
                    <SharedCopy
                      source="settings"
                      section="identity"
                      field="phone"
                    />
                  </a>
                )}
              </>
            );
          })()}
          <a className="m-back-to-top" dir={direction} href="#milano-top">
            <Text
              section={sections.find((s) => s.id === "motion")}
              field="backToTop"
              as="span"
            />
            <span aria-hidden="true">↑</span>
          </a>
        </div>
      </footer>
    </main>
  );
}
