"use client";
import type { Section } from "@/lib/cms/model";
import { chillupSections } from "@/lib/cms/chillup-2026";
import { useSite, typographyStyle } from "./ContentContext";
import { SiteHeader } from "./SiteChrome";
const root = "/assets/chillup-2026/";
function Text({
  s,
  k,
  tag: Tag = "p",
  cl = "",
}: {
  s: Section;
  k: string;
  tag?: "h1" | "h2" | "h3" | "p";
  cl?: string;
}) {
  const d = useSite();
  return (
    <Tag
      className={cl}
      data-content={s.id + "." + k}
      style={typographyStyle(
        { ...d.content.typography, ...s.typography, ...s.elementTypography[k] },
        d.fonts,
      )}
    >
      {s.fields[k]}
    </Tag>
  );
}
function Icon({ n }: { n: number }) {
  return <img className="c-icon" alt="" src={root + "icon-" + n + ".svg"} />;
}
function Scene({ s }: { s: Section }) {
  return (
    <div className="c-scene">
      <div className="c-art">
        <span className="c-can can-hover">
          <img
            draggable={false}
            src={root + (s.id === "pure" ? "upright" : "angled") + ".webp"}
            alt="Chillup Lemon & Lime"
          />
        </span>
      </div>
    </div>
  );
}
function Heading({ s, rtl }: { s: Section; rtl: boolean }) {
  return (
    <div className="c-heading" dir={rtl ? "rtl" : "ltr"}>
      <Text s={s} k="eyebrow" cl="c-first" />
      <Text s={s} k="heading" tag={s.id === "hero" ? "h1" : "h2"} />
      {s.id === "hero" && <Text s={s} k="subtitle" cl="c-last" />}
      {s.id === "citrus" && (
        <img
          className="c-brush"
          alt=""
          src={root + "brush-" + (rtl ? "rtl" : "ltr") + ".svg"}
        />
      )}
    </div>
  );
}
function Benefits({ s, dir }: { s: Section; dir: "rtl" | "ltr" }) {
  return (
    <div className="c-benefits">
      {[1, 2, 3].map((n) => (
        <div key={n} dir={dir}>
          <Icon n={n} />
          <Text s={s} k={"benefit" + n} />
        </div>
      ))}
    </div>
  );
}
export function Chillup() {
  const d = useSite(),
    rtl = d.locale !== "en",
    dir = rtl ? "rtl" : "ltr";
  return (
    <main className="chillup-stage" data-rtl={rtl} dir="ltr">
      {chillupSections.map((id) => {
        const s = d.content.sections.find((x) => x.id === id);
        if (!s?.visible) return null;
        return (
          <section
            className={"c-section c-" + id}
            key={id}
            data-section={id}
            id={id}
          >
            {id === "hero" && <SiteHeader presentation="chillup" />}
            {id !== "moments" && <Scene s={s} />}
            {id !== "moments" && (
              <div className="c-copy">
                <Heading s={s} rtl={rtl} />
                <Text s={s} k="body" cl="c-description" />
                {id !== "citrus" && <Benefits s={s} dir={dir} />}
              </div>
            )}
            {id === "pure" && (
              <div className="c-rows">
                {[1, 2, 3].map((n) => (
                  <article key={n} dir={dir}>
                    <Icon n={n} />
                    <div>
                      <Text s={s} k={"side" + n + "Title"} tag="h3" />
                      <Text s={s} k={"side" + n + "Body"} />
                    </div>
                  </article>
                ))}
              </div>
            )}
            {id === "moments" && (
              <>
                <div className="c-intro" dir={dir}>
                  <Text s={s} k="heading" tag="h2" />
                  <Text s={s} k="body" />
                </div>
                <div className="c-cards">
                  {["gathering", "fresh", "cool", "together"].map((key, i) => (
                    <article key={key}>
                      <div className="c-photo">
                        <img
                          className="c-lifestyle"
                          src={root + "photo-" + (i + 1) + ".webp"}
                          alt=""
                          loading="lazy"
                        />
                        <Icon n={4 + i} />
                      </div>
                      <div className="c-panel" dir={dir}>
                        <Text s={s} k={key + "Title"} tag="h3" />
                        <Text s={s} k={key + "Body"} />
                      </div>
                    </article>
                  ))}
                </div>
                <Text s={s} k="subtitle" cl="c-closing" />
              </>
            )}
            {id === "citrus" && (
              <div className="c-banner">
                {[1, 2, 3, 4, 5].map((n) => (
                  <article key={n} dir={dir}>
                    <Icon n={7 + n} />
                    <div>
                      <Text s={s} k={"benefit" + n} tag="h3" />
                      <Text s={s} k={"benefit" + n + "Body"} />
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        );
      })}
    </main>
  );
}
