import { Droplet } from "./Droplet";
import { EdgeArtwork } from "./EdgeArtwork";
import type { ReactNode } from "react";
import { Artwork } from "./Artwork";
import { MangoBranch } from "./MangoBranch";
import { Navigation } from "./Navigation";
import { Benefits } from "./Benefits";
import { StoryCopy } from "./StoryCopy";
import { Footer } from "./Footer";
import droplets from "@/data/droplets.json";
import { products, reference, mangoLink } from "@/data/sippy";

// The reference repeats one droplet at exactly the same coordinates. Render it
// once so a stationary duplicate cannot remain behind when that water falls.
const uniqueDroplets = droplets.filter(
  (drop, index, all) =>
    all.findIndex(
      (other) =>
        other.x === drop.x && other.y === drop.y && other.kind === drop.kind,
    ) === index,
);

function ContentLayer({
  children,
  edge,
}: {
  children: ReactNode;
  edge?: "left" | "right" | "full";
}) {
  return (
    <div className={`content-layer ${edge ? `content-layer--${edge}` : ""}`}>
      {children}
    </div>
  );
}

function Hero() {
  return (
    <section className="hero" aria-label="Sippy juices collection">
      <img
        className="hero-background"
        src="/assets/landscape.webp"
        alt=""
        loading="eager"
      />
      <MangoBranch />
      <div className="hero-scene">
        <Artwork
          asset="logo.svg"
          x={497}
          y={26}
          width={206}
          height={100.425}
          alt="Sippy"
          eager
        />
        <Artwork
          asset="wood-display.webp"
          x={76.5}
          y={327}
          width={1047}
          height={511.594}
          eager
        />
        <Artwork
          asset="apple.webp"
          x={401.5}
          y={694.594}
          width={135}
          height={133}
          alt="Apple"
          href={`${reference}/sippy-apple`}
          className="fruit-lift"
          style={{ rotate: "-6deg" }}
          eager
        />
        <Artwork
          asset="guava.webp"
          x={641}
          y={685}
          width={198}
          height={133.969}
          alt="Guava"
          href={`${reference}/spiiy-guava`}
          className="fruit-lift"
          eager
        />
        <Artwork
          asset="mango-cut.webp"
          x={174}
          y={720}
          width={148}
          height={113}
          alt="Mango"
          href={mangoLink}
          className="fruit-lift"
          eager
        />
        <Artwork
          asset="orange.webp"
          x={874}
          y={666}
          width={226}
          height={158}
          alt="Orange"
          href={`${reference}/sippy-trop`}
          className="fruit-lift"
          eager
        />
        <div className="product-lineup" id="products">
          {products.map((product, i) => (
            <a
              key={product.asset}
              href={`${reference}/${product.path}`}
              className={`hero-product ${i > 4 ? "fruit-drink" : ""}`}
              aria-label={product.label}
            >
              <img
                src={`/assets/${product.asset}.webp`}
                alt={`Sippy ${product.label}`}
                width={i > 4 ? 95 : 89}
                height={213}
                loading="eager"
                draggable={false}
              />
            </a>
          ))}
          <span className="lineup-spacer" />
        </div>
        <Navigation />
      </div>
      <div className="hero-grass" aria-hidden="true" />
    </section>
  );
}
function Introduction() {
  return (
    <section className="introduction">
      <p className="eyebrow script">Naturally</p>
      <h1>
        Tropical
        <br />
        Goodness
      </h1>
      <p className="intro-script script">in Every Sip</p>
      <p className="intro-description">
        A refreshing blend of handpicked <br />
        tropical fruits made for every moment.
      </p>
      <a className="explore" href={mangoLink}>
        Explore Flavors &gt;
      </a>
    </section>
  );
}
function DecorativeLayers({ start, end }: { start: number; end: number }) {
  return (
    <ContentLayer>
      {start === 838 && (
        <a
          className="mango-burst"
          href={mangoLink}
          aria-label="Explore mango flavour"
        >
          <img src="/assets/mango-burst.webp" alt="" width="200" height="200" />
          <img
            className="mango-top"
            src="/assets/mango-top.webp"
            alt=""
            width="114"
            height="99"
          />
        </a>
      )}
      <div className="droplets" aria-hidden="true">
        {uniqueDroplets
          .filter((drop) => drop.y >= start && drop.y < end)
          .map((drop, index) => (
            <Droplet
              key={`${drop.x}-${drop.y}-${index}`}
              drop={drop}
              flowY={((drop.y - start) / (end - start)) * 100}
            />
          ))}
      </div>
    </ContentLayer>
  );
}

export function SippyHome() {
  return (
    <main className="sippy-page">
      <div className="composition">
        <Hero />
        <div className="responsive-section intro-section">
          <DecorativeLayers start={838} end={2985} />
          <ContentLayer>
            <Introduction />
          </ContentLayer>
          <div className="product-art intro-tropical">
            <EdgeArtwork side="right" width={626} y={1156} height={1280.938}>
              <Artwork
                asset="angled-pack-1.webp"
                compactAsset="tropical-nectar.webp"
                x={574}
                y={1156}
                width={626}
                height={1280.938}
                alt="Sippy Tropical Nectar"
                className="large-pack"
              />
            </EdgeArtwork>
          </div>
          <ContentLayer>
            <Benefits />
          </ContentLayer>
          <div className="product-art intro-apple">
            <EdgeArtwork side="left" width={644} y={1535} height={1419.594}>
              <Artwork
                asset="angled-pack-2.webp"
                compactAsset="apple-drink.webp"
                x={0}
                y={1535}
                width={644}
                height={1419.594}
                alt="Sippy Apple Fruit Drink"
                className="large-pack"
              />
            </EdgeArtwork>
            <ContentLayer edge="full">
              <div className="splash-window apple-splash-window">
                <Artwork
                  asset="pink-splash.webp"
                  x={-430}
                  y={312}
                  width={1920}
                  height={551}
                  style={{ rotate: "-18deg" }}
                />
                <Artwork
                  asset="apple.webp"
                  x={171}
                  y={413.5}
                  width={169}
                  height={167}
                  alt="Apple flavour"
                  href={mangoLink}
                  className="fruit-grow"
                  style={{ rotate: "-38deg" }}
                />
                <Artwork
                  asset="apple.webp"
                  x={211}
                  y={426.5}
                  width={169}
                  height={167}
                  alt="Apple flavour"
                  href={mangoLink}
                  className="fruit-grow"
                  style={{ rotate: "4deg" }}
                />
              </div>
            </ContentLayer>
          </div>
        </div>
        <div className="responsive-section fruit-section">
          <DecorativeLayers start={2985} end={4732} />
          <ContentLayer>
            <StoryCopy
              className="real-fruit"
              title={["Real", "Fruit"]}
              script="real refreshment"
            >
              Made with carefully selected fruits to deliver <br />a naturally
              delicious taste in every sip.
            </StoryCopy>
          </ContentLayer>
          <div className="product-art fruit-nectar">
            <ContentLayer edge="full">
              <div
                className="splash-window mango-splash-window"
                aria-hidden="true"
              >
                <Artwork
                  asset="orange-splash.webp"
                  x={477}
                  y={89}
                  width={1819}
                  height={702}
                  style={{ rotate: "-18deg" }}
                />
              </div>
            </ContentLayer>
            <EdgeArtwork
              side="right"
              width={676}
              y={2985.453}
              height={1466.032}
            >
              <Artwork
                asset="angled-pack-3.webp"
                compactAsset="mango-nectar.webp"
                x={524}
                y={2985.453}
                width={676}
                height={1466.032}
                alt="Sippy Chaunsa Mango Nectar"
                className="large-pack"
              />
            </EdgeArtwork>
            <ContentLayer edge="right">
              <Artwork
                asset="mango-cut.webp"
                x={778}
                y={4245}
                width={279}
                height={204}
                alt="Mango flavour"
                href={mangoLink}
                className="fruit-grow"
                style={{ rotate: "-30deg" }}
              />
            </ContentLayer>
          </div>
          <div className="product-art fruit-drink-art">
            <ContentLayer edge="left">
              <Artwork
                asset="mango-swoosh.webp"
                x={0}
                y={4428}
                width={690}
                height={601}
              />
            </ContentLayer>
            <EdgeArtwork side="left" width={619} y={3688.437} height={1369.563}>
              <Artwork
                asset="angled-pack-4.webp"
                compactAsset="mango-drink.webp"
                x={0}
                y={3688.437}
                width={619}
                height={1369.563}
                alt="Sippy Mango Fruit Drink"
                className="large-pack"
              />
            </EdgeArtwork>
            <ContentLayer edge="left">
              <Artwork
                asset="mango-cubes.webp"
                x={214}
                y={4659.219}
                width={217}
                height={148.781}
                alt="Mango flavour"
                href={mangoLink}
                className="fruit-grow"
                style={{ rotate: "-6deg" }}
              />
            </ContentLayer>
          </div>
        </div>
        <div className="responsive-section flavour-section">
          <DecorativeLayers start={4732} end={5735} />
          <ContentLayer>
            <StoryCopy
              className="natural-flavour"
              title={["Bursting", "With"]}
              script="Natural Flavour"
            >
              Every carton is filled with vibrant fruit <br />
              flavours that taste fresh and satisfying.
            </StoryCopy>
          </ContentLayer>
          <div className="product-art flavour-art">
            <ContentLayer edge="full">
              <div
                className="splash-window peach-splash-window"
                aria-hidden="true"
              >
                <Artwork
                  asset="red-splash.webp"
                  x={0}
                  y={306.563}
                  width={1200}
                  height={774.437}
                />
              </div>
            </ContentLayer>
            <EdgeArtwork
              side="right"
              width={638}
              y={4722.578}
              height={1383.422}
            >
              <Artwork
                asset="angled-pack-5.webp"
                compactAsset="peach-nectar.webp"
                x={562}
                y={4722.578}
                width={638}
                height={1383.422}
                alt="Sippy Peach Nectar"
                className="large-pack"
              />
            </EdgeArtwork>
          </div>
        </div>
        <div className="responsive-section moment-section">
          <DecorativeLayers start={5735} end={7016} />
          <ContentLayer>
            <StoryCopy
              className="every-moment"
              title={["Made", "For"]}
              script="Every Moment"
            >
              Whether you&apos;re at home or on the move, <br />
              Sippy is your perfect refreshment.
            </StoryCopy>
          </ContentLayer>
          <div className="product-art moment-art">
            <ContentLayer edge="full">
              <div
                className="splash-window bottom-splash-window"
                aria-hidden="true"
              >
                <Artwork
                  asset="bottom-splash.webp"
                  x={62}
                  y={695}
                  width={1874}
                  height={807}
                  style={{ rotate: "-17deg" }}
                />
              </div>
            </ContentLayer>
            <EdgeArtwork side="left" width={583} y={5735.531} height={1280.469}>
              <Artwork
                asset="angled-pack-6.webp"
                compactAsset="tropical-drink.webp"
                x={0}
                y={5735.531}
                width={583}
                height={1280.469}
                alt="Sippy Tropical Fruit Drink"
                className="large-pack"
              />
            </EdgeArtwork>
          </div>
        </div>
      </div>
      <Footer />
    </main>
  );
}
