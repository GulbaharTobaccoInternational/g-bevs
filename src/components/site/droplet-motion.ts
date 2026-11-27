/** One speed setting for every independently layered water droplet. */
export const DROPLET_MOTION = {
  // The original effect lasted 1500ms; 1.8 gives a visibly faster fall.
  speed: 1.8,
  automaticViewportMax: 768,
  originalDurationMs: 1500,
  automaticIntervalMs: 1900,
  pointerMovementPx: 3,
  maximumSimultaneous: 8,
  textClearancePx: 10,
  minimumFallDistancePx: 96,
} as const;

// Image widths include transparent padding. Visible water occupies 19%, 50%
// and 85% respectively, keeping actual drops small at every viewport width.
export const DROPLET_SIZES: Record<string, { min: number; max: number }> = {
  small: { min: 36, max: 110 },
  medium: { min: 36, max: 72 },
  large: { min: 28, max: 54 },
};

export const DROPLET_HIT_AREAS: Record<
  string,
  [number, number, number, number]
> = {
  // Percentage bounds exclude the original transparent image padding.
  small: [42, 42, 19, 16],
  medium: [22, 28, 50, 39],
  large: [5, 6, 85, 83],
};

export function dropletContainsPoint(
  rect: Pick<DOMRect, "left" | "top" | "width" | "height">,
  area: readonly number[],
  x: number,
  y: number,
) {
  if (!rect.width || !rect.height) return false;
  const [left, top, width, height] = area;
  const radiusX = (rect.width * width) / 200;
  const radiusY = (rect.height * height) / 200;
  const centerX = rect.left + (rect.width * left) / 100 + radiusX;
  const centerY = rect.top + (rect.height * top) / 100 + radiusY;
  return ((x - centerX) / radiusX) ** 2 + ((y - centerY) / radiusY) ** 2 <= 1;
}

export type DropletRect = Pick<DOMRect, "left" | "top" | "width" | "height">;

/** Bounds of visible water, excluding transparent image padding. */
export function dropletWaterBounds(
  rect: DropletRect,
  area: readonly number[],
): DropletRect {
  return {
    left: rect.left + (rect.width * area[0]) / 100,
    top: rect.top + (rect.height * area[1]) / 100,
    width: (rect.width * area[2]) / 100,
    height: (rect.height * area[3]) / 100,
  };
}

export function dropletPathIsClear(
  water: DropletRect,
  drift: number,
  distance: number,
  obstacles: readonly DropletRect[],
  clearance = DROPLET_MOTION.textClearancePx,
) {
  // The full swept rectangle is conservative: it protects text between frames,
  // rather than checking only the start and end positions of the animation.
  const left = water.left + Math.min(0, drift) - clearance;
  const top = water.top - clearance;
  const right = water.left + water.width + Math.max(0, drift) + clearance;
  const bottom = water.top + water.height + distance + clearance;
  return !obstacles.some(
    (rect) =>
      left < rect.left + rect.width &&
      right > rect.left &&
      top < rect.top + rect.height &&
      bottom > rect.top,
  );
}
