"use client";

import { useAsset } from "../site/ContentContext";
import { type CSSProperties } from "react";
import { DROPLET_SIZES } from "../site/droplet-motion";

type Drop = {
  kind: string;
  x: number;
  y: number;
  width: number;
  height: number;
};
export function Droplet({ drop, flowY }: { drop: Drop; flowY: number }) {
  const media = useAsset(`drop-${drop.kind}.webp`);
  const style = {
    "--art-x": `${drop.x / 12}%`,
    "--art-y": `${drop.y}px`,
    "--art-width": `${drop.width / 12}%`,
    "--drop-min-width": `${DROPLET_SIZES[drop.kind].min}px`,
    "--drop-max-width": `${DROPLET_SIZES[drop.kind].max}px`,
    "--flow-y": `${flowY}%`,
    aspectRatio: `${drop.width} / ${drop.height}`,
  } as CSSProperties;

  return (
    <div
      className="artwork droplet"
      data-water-droplet={drop.kind}
      data-water-droplet-id={`home:${drop.kind}:${drop.x}:${drop.y}`}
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
      />
    </div>
  );
}
