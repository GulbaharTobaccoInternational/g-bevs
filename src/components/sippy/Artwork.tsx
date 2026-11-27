"use client";
import { useAsset, useLocalLink } from "../site/ContentContext";
import type { CSSProperties } from "react";
export type ArtworkProps = {
  asset: string;
  x: number;
  y: number;
  width: number;
  height?: number;
  alt?: string;
  href?: string;
  className?: string;
  style?: CSSProperties;
  eager?: boolean;
  compactAsset?: string;
};
/** An individual transparent photographic layer, never a section screenshot. */
export function Artwork({
  asset,
  x,
  y,
  width,
  height,
  alt = "",
  href,
  className = "",
  style,
  eager,
  compactAsset,
}: ArtworkProps) {
  const replacement = useAsset(asset),
    compact = useAsset(compactAsset || ""),
    link = useLocalLink();
  // Upgrade only the original decorative defaults; keep CMS replacements intact.
  const sharperDefaults: Record<string, string> = {
    "bottom-splash.webp": "/assets/reference/bottom-splash-crisp.webp",
    "pink-splash.webp": "/assets/reference/pink-splash-hires.webp",
  };
  const src =
    sharperDefaults[asset] &&
    (!replacement || replacement.src === `/assets/${asset}`)
      ? sharperDefaults[asset]
      : replacement?.src || `/assets/${asset}`;
  const placement = {
    "--art-design-x": `${x}px`,
    "--art-design-width": `${width}px`,
    "--art-x": `${x / 12}%`,
    "--art-y": `${y}px`,
    "--art-width": `${width / 12}%`,
    aspectRatio: height ? `${width} / ${height}` : undefined,
    ...style,
  } as CSSProperties;
  const picture = (
    <picture>
      {compactAsset && (
        <source
          media="(max-width: 1023px)"
          srcSet={compact?.src || `/assets/${compactAsset}`}
        />
      )}
      <img
        src={src}
        alt={replacement?.alt || alt}
        style={{
          objectFit: replacement?.fit,
          objectPosition: replacement
            ? `${replacement.x}% ${replacement.y}%`
            : undefined,
        }}
        width={width}
        height={height}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        draggable={false}
      />
    </picture>
  );
  return href ? (
    <a
      className={`artwork art-${asset.split(".")[0]} ${className}`}
      style={placement}
      href={link(href)}
      aria-label={alt}
    >
      {picture}
    </a>
  ) : (
    <div
      className={`artwork art-${asset.split(".")[0]} ${className}`}
      style={placement}
      aria-hidden={alt ? undefined : true}
    >
      {picture}
    </div>
  );
}
