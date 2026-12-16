"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { type TextTarget, editable } from "@/lib/cms/visual-fields";
import { PublicRenderer } from "../site/PublicRenderer";
import type { SiteData } from "../site/ContentContext";
import { editorStrings } from "./editor-strings";

export type Point = TextTarget & {
  node: HTMLElement;
  x: number;
  y: number;
  size: number;
};
type Props = {
  data: SiteData;
  mobile: boolean;
  shared: boolean;
  onEdit: (p: Point) => void;
  editing: boolean;
};
function markers(
  root: HTMLElement,
  id: string,
  shared: boolean,
  scale: number,
) {
  const doc = root.ownerDocument,
    win = doc.defaultView!,
    size = Math.min(34, Math.round(23 / scale)),
    result: Point[] = [];
  const width = doc.documentElement.clientWidth;

  const menu = root.querySelector<HTMLElement>(
    ".menu.is-open .menu-items, #brand-menu",
  );
  const menuBox = menu?.getBoundingClientRect();
  const boxes = Array.from(
    root.querySelectorAll<HTMLElement>("[data-content]"),
  ).flatMap((node) => {
    if (
      !node.textContent ||
      node.closest("[inert]") ||
      !node.checkVisibility({ visibilityProperty: true, opacityProperty: true })
    )
      return [];
    const range = doc.createRange();
    range.selectNodeContents(node);
    const box = range.getBoundingClientRect();
    if (!box.width || !box.height || box.right < 0 || box.left >= width)
      return [];
    if (
      menuBox &&
      !menu?.contains(node) &&
      (node.closest(".site-languages") ||
        (box.top < menuBox.bottom &&
          box.bottom > menuBox.top &&
          box.right > menuBox.left &&
          box.left < menuBox.right))
    )
      return [];
    return [{ node, box, lines: Array.from(range.getClientRects()) }];
  });
  const obstacles = boxes.flatMap(({ node, lines }) =>
    node.closest(".reference-marquee") ? [] : lines,
  );
  // Preserve the main tap target of each link, including block links whose
  // clickable area is much wider than the label in the RTL footer.
  for (const link of root.querySelectorAll("a,button")) {
    if (link.closest("[inert]")) continue;
    const rect = link.getBoundingClientRect();
    if (rect.width && rect.height)
      obstacles.push(
        new DOMRect(
          rect.x + rect.width / 2 - 7,
          rect.y + rect.height / 2 - 7,
          14,
          14,
        ),
      );
  }
  for (const { node, box } of boxes) {
    const [section, field] = node.dataset.content!.split(".");
    const source = node.dataset.source || id;
    if (
      !editable({ id: source, section, field }) ||
      (!shared && ["navigation", "settings"].includes(source))
    )
      continue;
    // Marquee copies are a single moving label. Menus and footers, on
    // the other hand, must each have a pencil even when they share text.
    if (field === "flavour" && result.some((p) => p.field === field)) continue;
    const rtl = win.getComputedStyle(node).direction === "rtl";
    // Anchor to the actual line of type, even when its font has tall
    // ascenders. Try the other edge if this one covers adjacent words.
    const sides = [box.right + 5, box.left - size - 5];
    if (rtl) sides.reverse();
    if (field === "flavour") sides.unshift(width * 0.12);
    const middle =
      box.top +
      Math.min(box.height, node.getBoundingClientRect().height) / 2 -
      size / 2;
    const candidates = [
      middle,
      box.top,
      box.bottom - size,
      middle + size * 0.6,
      middle - size * 0.6,
      box.top - size - 3,
      box.bottom + 3,
    ].flatMap((top) =>
      sides.map((left) => ({
        x: Math.min(width - size - 2, Math.max(2, left)),
        y: Math.max(1, win.scrollY + top),
      })),
    );
    for (const side of sides) {
      const x = side + (side > box.left ? size : -size);
      if (x > 0 && x + size < width)
        candidates.push({ x, y: Math.max(1, win.scrollY + middle) });
    }
    // Tight multi-column lists may not have an empty gutter on either
    // side. The space above or below the line is a better fallback.
    for (const y of [box.bottom + 3, box.top - size - 3]) {
      for (const x of [
        rtl ? box.left : box.right - size,
        (box.left + box.right - size) / 2,
        rtl ? box.right - size : box.left,
      ]) {
        candidates.push({
          x: Math.min(width - size - 2, Math.max(2, x)),
          y: Math.max(1, win.scrollY + y),
        });
      }
    }
    if (node.closest(".site-languages")) {
      const link = node.closest("a")!.getBoundingClientRect();
      const x = (link.left + link.right - size) / 2;
      candidates.unshift({ x, y: win.scrollY + link.bottom + 3 });
    }
    const free = ({ x, y }: { x: number; y: number }) =>
      !result.some(
        (p) => Math.abs(x - p.x) < size + 1 && Math.abs(y - p.y) < size + 1,
      );
    const clear = ({ x, y }: { x: number; y: number }) =>
      !obstacles.some(
        (r) =>
          r.width > 1 &&
          x + size > r.left + 1 &&
          x < r.right - 1 &&
          y + size > win.scrollY + r.top + 2 &&
          y < win.scrollY + r.bottom - 2,
      );
    const { x, y } =
      candidates.find((p) => free(p) && clear(p)) ??
      candidates.find(free) ??
      candidates[0];
    result.push({ id: source, section, field, node, x, y, size });
  }
  return result;
}
function Overlay({
  root,
  data,
  shared,
  scale,
  onEdit,
  editing,
}: Props & { root: HTMLElement; scale: number }) {
  const [dots, setDots] = useState<Point[]>([]);
  const t = editorStrings[data.locale];
  useLayoutEffect(() => {
    if (editing) return;
    const doc = root.ownerDocument,
      win = doc.defaultView!;
    let frame = 0;
    function schedule() {
      if (!frame)
        frame = win.requestAnimationFrame(() => {
          frame = 0;
          setDots(markers(root, data.document.id, shared, scale));
        });
    }
    const changes = new MutationObserver(schedule),
      resize = new ResizeObserver(schedule);
    changes.observe(root, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["class", "aria-expanded", "inert"],
    });
    resize.observe(root);
    doc.fonts.addEventListener("loadingdone", schedule);
    root.addEventListener("load", schedule, true);
    root.addEventListener("transitionend", schedule);
    root.addEventListener("animationend", schedule);
    win.addEventListener("resize", schedule);
    schedule();
    return () => {
      win.cancelAnimationFrame(frame);
      changes.disconnect();
      resize.disconnect();
      doc.fonts.removeEventListener("loadingdone", schedule);
      root.removeEventListener("load", schedule, true);
      root.removeEventListener("transitionend", schedule);
      root.removeEventListener("animationend", schedule);
      win.removeEventListener("resize", schedule);
    };
  }, [root, data, shared, scale, editing]);
  return (
    <div className="ve-overlay" hidden={editing}>
      {dots.map((p, i) => (
        <button
          type="button"
          key={p.id + p.section + p.field + i}
          data-pencil={p.section + "." + p.field}
          data-document={p.id}
          aria-label={t.edit + " — " + p.node.textContent}
          title={t.edit}
          style={{ top: p.y, left: p.x, width: p.size, height: p.size }}
          onClick={() => onEdit(p)}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m4 16 12-12a2.8 2.8 0 0 1 4 4L8 20l-5 1zM14 6l4 4" />
          </svg>
        </button>
      ))}
    </div>
  );
}
export function VisualPreview(
  props: Props & {
    navigate: (path: string) => void;
    hideTools: (hidden: boolean) => void;
  },
) {
  const container = useRef<HTMLDivElement>(null),
    frame = useRef<HTMLIFrameElement>(null);
  const [root, setRoot] = useState<HTMLElement | null>(null);
  const [area, setArea] = useState({ width: 1200, height: 800 });
  const { data, mobile, navigate, hideTools } = props;
  useEffect(() => {
    const el = frame.current!,
      box = container.current!;
    const connect = () => {
      const mount = el.contentDocument?.getElementById("preview-root");
      if (mount?.dataset.ready) setRoot(mount);
    };
    const observer = new ResizeObserver(() =>
      setArea({ width: box.clientWidth, height: box.clientHeight }),
    );
    observer.observe(box);
    el.addEventListener("load", connect);
    el.addEventListener("gbevs-preview-ready", connect);
    connect();
    return () => {
      observer.disconnect();
      el.removeEventListener("load", connect);
      el.removeEventListener("gbevs-preview-ready", connect);
    };
  }, []);
  // Use the actual viewport on every device. Only simulate a different
  // width when the editor explicitly requests the other device class.
  const narrow = area.width <= 700;
  const width = mobile === narrow ? area.width : mobile ? 390 : 1200,
    scale = Math.min(1, area.width / width);
  const page = data.document.id + "-" + data.locale;
  useLayoutEffect(() => {
    if (!root) return;
    const doc = root.ownerDocument;
    doc.documentElement.lang = data.locale;
    doc.documentElement.dir = data.locale === "en" ? "ltr" : "rtl";
    doc.defaultView?.scrollTo({ top: 0, behavior: "instant" });
  }, [root, page]);
  useEffect(() => {
    if (!root?.ownerDocument.defaultView || props.editing) return;
    const win = root.ownerDocument.defaultView;
    let last = win.scrollY;
    function scroll() {
      const y = win.scrollY;
      if (y < 8 || y < last - 8) hideTools(false);
      else if (y > 85 && y > last + 8) hideTools(true);
      else return;
      last = y;
    }
    win.addEventListener("scroll", scroll, { passive: true });
    return () => win.removeEventListener("scroll", scroll);
  }, [root, hideTools, props.editing, page]);
  useEffect(() => {
    if (!root) return;
    const click = (e: MouseEvent) => {
      const a = (e.target as Element).closest("a");
      if (!a) return;
      e.preventDefault();
      if (props.editing) return;
      const href = a.getAttribute("href") || "";
      if (href.startsWith("#"))
        root.ownerDocument.getElementById(href.slice(1))?.scrollIntoView();
      else if (href.startsWith("/")) navigate(href);
    };
    root.addEventListener("click", click, true);
    return () => root.removeEventListener("click", click, true);
  }, [root, navigate, props.editing]);
  return (
    <div className="ve-stage" ref={container} dir="ltr">
      <iframe
        title={editorStrings[data.locale].preview}
        src="/admin/preview-shell"
        ref={frame}
        style={{
          width,
          height: Math.ceil(area.height / scale),
          transform: "scale(" + scale + ")",
          left: (area.width - width * scale) / 2,
        }}
      />
      {root && createPortal(<PublicRenderer key={page} data={data} />, root)}
      {root &&
        createPortal(
          <Overlay key={page} {...props} root={root} scale={scale} />,
          root.ownerDocument.body,
        )}
    </div>
  );
}
