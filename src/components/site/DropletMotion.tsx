"use client";

import { useEffect, useRef } from "react";
import {
  DROPLET_HIT_AREAS,
  DROPLET_MOTION,
  DROPLET_SIZES,
  dropletContainsPoint,
  dropletPathIsClear,
  dropletWaterBounds,
  type DropletRect,
} from "./droplet-motion";

type Entry = {
  id: string;
  box: HTMLElement;
  image: HTMLImageElement;
  area: readonly number[];
  visible: boolean;
  pointerInside: boolean;
  consumed: boolean;
  animation: Animation | null;
  restingRect: DropletRect | null;
  path: { drift: number; distance: number } | null;
};

// A draft/text render or effect remount must not bring a fallen drop back.
// The document is weakly held; a real page refresh creates a fresh document and set.
const fallenByDocument = new WeakMap<Document, Map<string, Set<string>>>();

function pageFallenSet(document: Document, page: string) {
  let pages = fallenByDocument.get(document);
  if (!pages) fallenByDocument.set(document, (pages = new Map()));

  let fallen = pages.get(page);
  if (!fallen) pages.set(page, (fallen = new Set()));
  return fallen;
}

function documentRect(rect: DropletRect, window: Window): DropletRect {
  return {
    left: rect.left + window.scrollX,
    top: rect.top + window.scrollY,
    width: rect.width,
    height: rect.height,
  };
}

/** Protect actual text lines and complete interactive controls, not empty columns. */
function textObstacles(root: HTMLElement): DropletRect[] {
  const document = root.ownerDocument,
    window = document.defaultView!;
  const bounds: DropletRect[] = [];
  root
    .querySelectorAll<HTMLElement>(
      "[data-content],h1,h2,h3,h4,h5,h6,p,a,button,label,input,select,textarea,[role=button]",
    )
    .forEach((element) => {
      if (element.closest('[aria-hidden="true"]')) return;
      const style = getComputedStyle(element);
      if (style.display === "none" || style.visibility === "hidden") return;
      if (element.matches("a,button,input,select,textarea,[role=button]")) {
        const rect = element.getBoundingClientRect();
        if (rect.width && rect.height) bounds.push(documentRect(rect, window));
      } else if (element.textContent?.trim()) {
        const range = document.createRange();
        range.selectNodeContents(element);
        for (const rect of range.getClientRects()) {
          if (rect.width && rect.height)
            bounds.push(documentRect(rect, window));
        }
      }
    });
  return bounds;
}

/** Sippy's original independent water layers; no new decoration is added here. */
export function DropletMotion({ page }: { page: string }) {
  const marker = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const root = marker.current?.parentElement;
    if (!root || typeof Element.prototype.animate !== "function") return;
    const document = root.ownerDocument,
      window = document.defaultView!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const coarse = window.matchMedia("(hover: none), (pointer: coarse)");
    const entries = new Map<HTMLElement, Entry>();
    const fallen = pageFallenSet(document, page);
    let obstacles: DropletRect[] = [];
    let frame = 0;
    let safetyFrame = 0;
    let lastX = -10000;
    let lastY = -10000;
    let pendingX = lastX;
    let pendingY = lastY;
    let automaticCursor = 0;
    let disposed = false;

    const settleGone = (entry: Entry) => {
      // Set visibility before removing the animation's fill to avoid a flash.
      entry.box.dataset.dropletState = "gone";
      entry.consumed = true;
      fallen.add(entry.id);
      const animation = entry.animation;
      entry.animation = null;
      entry.restingRect = null;
      animation?.cancel();
    };

    const safePath = (entry: Entry) => {
      const rect =
        entry.restingRect ||
        documentRect(entry.box.getBoundingClientRect(), window);
      if (!rect.width || !rect.height) return null;
      const water = dropletWaterBounds(rect, entry.area);
      const desired = Math.min(
        window.innerHeight * 0.4,
        Math.max(150, rect.width * 3),
      );
      const naturalDrift = Math.round(rect.left) % 2 ? -9 : 9;
      for (const distance of [
        desired,
        Math.max(DROPLET_MOTION.minimumFallDistancePx, desired * 0.65),
        DROPLET_MOTION.minimumFallDistancePx,
      ]) {
        for (const drift of [naturalDrift, -naturalDrift, naturalDrift * 2]) {
          if (dropletPathIsClear(water, drift, distance, obstacles))
            return { drift, distance };
        }
      }
      return null;
    };
    const refreshSafety = () => {
      if (disposed) return;
      obstacles = textObstacles(root);
      for (const entry of entries.values()) {
        if (entry.consumed) {
          // A responsive reflow can move text into a currently falling path.
          if (
            entry.animation &&
            entry.path &&
            entry.restingRect &&
            !dropletPathIsClear(
              dropletWaterBounds(entry.restingRect, entry.area),
              entry.path.drift,
              entry.path.distance,
              obstacles,
            )
          )
            settleGone(entry);
          continue;
        }
        entry.path = safePath(entry);
        entry.box.dataset.dropletSafe = entry.path ? "true" : "false";
      }
    };
    const queueSafety = () => {
      if (disposed) return;
      if (!safetyFrame)
        safetyFrame = requestAnimationFrame(() => {
          safetyFrame = 0;
          refreshSafety();
        });
    };
    const observer = new IntersectionObserver(
      (changes) => {
        for (const change of changes) {
          const entry = entries.get(change.target as HTMLElement);
          if (entry) entry.visible = change.isIntersecting;
        }
      },
      { threshold: 0.1 },
    );

    const scan = () => {
      for (const [box, entry] of entries) {
        if (!root.contains(box)) {
          if (entry.animation) settleGone(entry);
          observer.unobserve(box);
          entries.delete(box);
        }
      }
      root
        .querySelectorAll<HTMLElement>(
          ".droplet, .detail-droplet, [data-water-droplet]",
        )
        .forEach((box) => {
          if (entries.has(box)) return;
          const image =
            box instanceof window.HTMLImageElement
              ? box
              : box.querySelector("img");
          if (!image) return;
          const kind =
            box.dataset.waterDroplet ||
            image
              .getAttribute("src")
              ?.match(/drop-(small|medium|large)/)?.[1] ||
            "large";
          const limits = DROPLET_SIZES[kind] || DROPLET_SIZES.large;
          const id =
            box.dataset.waterDropletId ||
            `${box.className}:${box.style.getPropertyValue("--art-x")}:${box.style.getPropertyValue("--art-y")}`;
          box.style.setProperty("--drop-min-width", `${limits.min}px`);
          box.style.setProperty("--drop-max-width", `${limits.max}px`);
          const consumed =
            fallen.has(id) || box.dataset.dropletState === "gone";
          entries.set(box, {
            id,
            box,
            image,
            area: DROPLET_HIT_AREAS[kind] || DROPLET_HIT_AREAS.large,
            visible: false,
            pointerInside: false,
            consumed,
            animation: null,
            restingRect: null,
            path: null,
          });
          if (consumed) box.dataset.dropletState = "gone";
          observer.observe(box);
        });
      refreshSafety();
    };

    const release = (entry: Entry) => {
      if (
        disposed ||
        reduced.matches ||
        document.hidden ||
        !entry.visible ||
        entry.consumed ||
        entry.animation
      )
        return;
      if (
        Array.from(entries.values()).filter((item) => item.animation).length >=
        DROPLET_MOTION.maximumSimultaneous
      )
        return;
      // Refresh the geometry at activation, including an open menu or translated copy.
      obstacles = textObstacles(root);
      entry.path = safePath(entry);
      entry.box.dataset.dropletSafe = entry.path ? "true" : "false";
      if (!entry.path) return;
      const imageStyle = getComputedStyle(entry.image);
      const baseTransform =
        imageStyle.transform === "none" ? "" : imageStyle.transform;
      const start = `${baseTransform} translate(0,0)`;
      const fallenTransform = `${baseTransform} translate(${entry.path.drift}px,${entry.path.distance}px) rotate(3deg) scale(.94)`;
      entry.restingRect = documentRect(
        entry.box.getBoundingClientRect(),
        window,
      );
      entry.consumed = true;
      fallen.add(entry.id);
      entry.box.dataset.dropletState = "falling";
      const animation = entry.image.animate(
        [
          {
            transform: start,
            opacity: imageStyle.opacity,
            offset: 0,
            easing: "cubic-bezier(.4,0,1,1)",
          },
          { transform: fallenTransform, opacity: 0, offset: 0.65 },
          { transform: fallenTransform, opacity: 0, offset: 1 },
        ],
        {
          duration: DROPLET_MOTION.originalDurationMs / DROPLET_MOTION.speed,
          fill: "both",
        },
      );
      entry.animation = animation;
      animation.onfinish = () => settleGone(entry);
      animation.oncancel = () => {
        if (entry.animation === animation) settleGone(entry);
      };
    };
    const visitPoint = (x: number, y: number, touch = false) => {
      for (const entry of entries.values()) {
        if (!entry.visible || entry.consumed || !entry.path) continue;
        const inside = dropletContainsPoint(
          entry.box.getBoundingClientRect(),
          entry.area,
          x,
          y,
        );
        if (inside && (touch || !entry.pointerInside)) release(entry);
        entry.pointerInside = inside;
      }
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || reduced.matches) return;
      if (
        Math.hypot(event.clientX - lastX, event.clientY - lastY) <
        DROPLET_MOTION.pointerMovementPx
      )
        return;
      pendingX = event.clientX;
      pendingY = event.clientY;
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0;
          lastX = pendingX;
          lastY = pendingY;
          visitPoint(lastX, lastY);
        });
    };
    const touch = (event: PointerEvent) => {
      if (event.pointerType !== "mouse")
        visitPoint(event.clientX, event.clientY, true);
    };
    const resetPointer = () => {
      for (const entry of entries.values()) entry.pointerInside = false;
      lastX = lastY = -10000;
    };
    const stopMotion = () => {
      if (reduced.matches || document.hidden) {
        for (const entry of entries.values())
          if (entry.animation) settleGone(entry);
      }
    };
    root.dataset.dropletMotionReady = "true";
    scan();
    const mutations = new MutationObserver((changes) => {
      // Recheck edited text/typography and menu visibility, while ignoring the
      // droplet's own sizing attributes and fruit pointer-parallax variables.
      if (
        changes.some(
          (change) =>
            change.type !== "attributes" ||
            change.attributeName !== "style" ||
            (change.target instanceof HTMLElement &&
              change.target.matches(
                "[data-content],h1,h2,h3,h4,h5,h6,p,a,button,label,input,select,textarea,[role=button]",
              )),
        )
      )
        scan();
    });
    mutations.observe(root, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["style", "class", "hidden", "dir"],
    });
    const resize = new ResizeObserver(queueSafety);
    resize.observe(root);
    window.addEventListener("resize", queueSafety, { passive: true });
    root.addEventListener("load", queueSafety, true);
    root.addEventListener("pointermove", move, { passive: true });
    root.addEventListener("pointerdown", touch, { passive: true });
    root.addEventListener("pointerleave", resetPointer);
    document.addEventListener("visibilitychange", stopMotion);
    reduced.addEventListener("change", stopMotion);
    document.fonts.ready.then(queueSafety);
    document.fonts.addEventListener("loadingdone", queueSafety);
    const timer = window.setInterval(() => {
      if (
        (!coarse.matches &&
          window.innerWidth > DROPLET_MOTION.automaticViewportMax) ||
        reduced.matches ||
        document.hidden
      )
        return;
      const visible = Array.from(entries.values()).filter(
        (entry) => entry.visible && !entry.consumed && entry.path,
      );
      if (visible.length) release(visible[automaticCursor++ % visible.length]);
    }, DROPLET_MOTION.automaticIntervalMs);

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      cancelAnimationFrame(safetyFrame);
      window.clearInterval(timer);
      observer.disconnect();
      mutations.disconnect();
      resize.disconnect();
      window.removeEventListener("resize", queueSafety);
      root.removeEventListener("load", queueSafety, true);
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerdown", touch);
      root.removeEventListener("pointerleave", resetPointer);
      document.removeEventListener("visibilitychange", stopMotion);
      reduced.removeEventListener("change", stopMotion);
      document.fonts.removeEventListener("loadingdone", queueSafety);
      for (const entry of entries.values())
        if (entry.animation) settleGone(entry);
      delete root.dataset.dropletMotionReady;
    };
  }, [page]);
  return <span ref={marker} hidden aria-hidden="true" />;
}
