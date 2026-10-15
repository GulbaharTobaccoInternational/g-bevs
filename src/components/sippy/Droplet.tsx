"use client";

import { useAsset } from "../site/ContentContext";
import { useState, type CSSProperties } from "react";

type Drop = {
  kind: string;
  x: number;
  y: number;
  width: number;
  height: number;
};
const hitAreas: Record<string, [number, number, number, number]> = {
  // The supplied images include transparent padding. Only the visible water
  // catches the pointer, not the entire rectangular image box.
  small: [42, 42, 19, 16],
  medium: [22, 28, 50, 39],
  large: [5, 6, 85, 83],
};
const interactive =
  "(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

export function Droplet({ drop, flowY }: { drop: Drop; flowY: number }) {
  const media = useAsset(`drop-${drop.kind}.webp`);
  const [falling, setFalling] = useState(false);
  const [x, y, width, height] = hitAreas[drop.kind];
  const style = {
    "--art-x": `${drop.x / 12}%`,
    "--art-y": `${drop.y}px`,
    "--art-width": `${drop.width / 12}%`,
    "--flow-y": `${flowY}%`,
    "--hit-x": `${x}%`,
    "--hit-y": `${y}%`,
    "--hit-width": `${width}%`,
    "--hit-height": `${height}%`,
    "--fall-drift": `${Math.round(drop.x) % 2 ? -9 : 9}px`,
    "--fall-distance": `${drop.kind === "large" ? 270 : 220}px`,
    aspectRatio: `${drop.width} / ${drop.height}`,
  } as CSSProperties;

  return (
    <div
      className={`artwork droplet ${falling ? "is-falling" : ""}`}
      style={style}
      aria-hidden="true"
    >
      <img
        src={media?.src || `/assets/drop-${drop.kind}.webp`}
        alt=""
        width={drop.width}
        height={drop.height}
        loading="lazy"
        draggable={false}
        onAnimationEnd={() => setFalling(false)}
      />
      <span
        className="droplet-hit"
        onPointerEnter={(event) => {
          if (
            !falling &&
            event.pointerType === "mouse" &&
            window.matchMedia(interactive).matches
          )
            setFalling(true);
        }}
      />
    </div>
  );
}
