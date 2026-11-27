import type { CSSProperties, ReactNode } from "react";

/** Desktop canvas-edge decoration; transparent to the existing mobile layout. */
export function EdgeArtwork({
  side,
  width,
  y,
  height,
  children,
}: {
  side: "left" | "right";
  width: number;
  y: number;
  height: number;
  children: ReactNode;
}) {
  return (
    <div
      className={`edge-artwork edge-${side}`}
      style={
        {
          "--edge-top": `${y}px`,
          "--edge-height": `${height}px`,
          "--edge-fluid-height": `calc(${height / 12} * var(--site-unit))`,
          "--edge-width": `${width}px`,
          "--edge-fluid-width": `calc(${width / 12} * var(--site-unit))`,
        } as CSSProperties
      }
    >
      {children}
    </div>
  );
}
