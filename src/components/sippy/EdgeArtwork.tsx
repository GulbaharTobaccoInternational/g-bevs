import type { CSSProperties, ReactNode } from "react";

/** Full-bleed desktop decoration; transparent to the existing mobile layout. */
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
          "--edge-fluid-height": `${height / 12}vw`,
          "--edge-width": `${width}px`,
          "--edge-fluid-width": `${width / 12}vw`,
        } as CSSProperties
      }
    >
      {children}
    </div>
  );
}
