"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { PublicRenderer } from "../site/PublicRenderer";
import type { SiteData } from "../site/ContentContext";
export function Preview({
  data,
  section,
  onSelectSection,
}: {
  data: SiteData;
  section: string;
  onSelectSection?: (section: string) => void;
}) {
  const ref = useRef<HTMLIFrameElement>(null);
  const windowRef = useRef<HTMLDivElement>(null);
  const [area, setArea] = useState({ width: 960, height: 720 });
  const lastSelection = useRef("");
  const [target, setTarget] = useState<HTMLElement | null>(null),
    [size, setSize] = useState(1440),
    [warning, setWarning] = useState(false);
  useEffect(() => {
    const frame = ref.current;
    if (!frame) return;
    const connect = () => {
      const root = frame.contentDocument?.getElementById("preview-root");
      setTarget(root?.dataset.ready === "true" ? root : null);
    };
    // The iframe can finish hydrating before the parent, including on reload.
    frame.addEventListener("load", connect);
    frame.addEventListener("gbevs-preview-ready", connect);
    connect();
    return () => {
      frame.removeEventListener("load", connect);
      frame.removeEventListener("gbevs-preview-ready", connect);
    };
  }, []);
  useEffect(() => {
    const doc = ref.current?.contentDocument;
    if (!doc || !target) return;
    doc.documentElement.lang = data.locale;
    doc.documentElement.dir = data.locale === "en" ? "ltr" : "rtl";
    const id = setTimeout(() => {
      doc
        .querySelectorAll("[data-section]")
        .forEach((e) => ((e as HTMLElement).style.outline = ""));
      const selected = doc.querySelector(`[data-section="${section}"]`);
      if (selected) {
        (selected as HTMLElement).style.outline = "3px dashed #b59a57";
        const selection = `${data.document.id}:${data.locale}:${section}:${size}`;
        if (lastSelection.current !== selection)
          selected.scrollIntoView({ block: "center" });
        lastSelection.current = selection;
      }
      setWarning(
        [...doc.querySelectorAll("h1,h2,h3,p")].some(
          (e) => e.scrollWidth > e.clientWidth + 3,
        ),
      );
    }, 200);
    return () => clearTimeout(id);
  }, [data, section, size, target]);
  useEffect(() => {
    const element = windowRef.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) =>
      setArea({
        width: entry.contentRect.width,
        height: entry.contentRect.height,
      }),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (window.matchMedia("(max-width: 600px)").matches) setSize(390);
  }, []);
  useEffect(() => {
    const doc = target?.ownerDocument;
    if (!doc || !onSelectSection) return;
    const select = (event: MouseEvent) => {
      const element = event.target as HTMLElement;
      const selected = element.closest<HTMLElement>("[data-section]");
      event.preventDefault();
      event.stopPropagation();
      if (selected?.dataset.section) onSelectSection(selected.dataset.section);
    };
    doc.addEventListener("click", select, true);
    return () => doc.removeEventListener("click", select, true);
  }, [target, onSelectSection]);
  const scale = Math.min(1, area.width / size);
  return (
    <section className="cms-preview" id="cms-preview">
      <div className="preview-toolbar">
        <strong>Live preview</strong>
        <select
          aria-label="Preview device"
          value={size}
          onChange={(e) => setSize(Number(e.target.value))}
        >
          <option value={1440}>Desktop · 1440</option>
          <option value={768}>Tablet · 768</option>
          <option value={390}>Mobile · 390</option>
        </select>
      </div>
      <p>
        Click a section here to edit it. The outline shows your selection. Only
        you can see these changes until you publish.
      </p>
      {warning && (
        <p className="cms-warning">
          Text may overflow. Review the font size or shorten this wording.
        </p>
      )}
      <div className="preview-window" ref={windowRef}>
        <iframe
          ref={ref}
          src="/admin/preview-shell"
          title="Private page preview"
          style={{
            width: size,
            height: Math.ceil(area.height / scale),
            transform: `scale(${scale})`,
            transformOrigin: "top left",
          }}
        />
      </div>
      {target && createPortal(<PublicRenderer data={data} />, target)}
    </section>
  );
}
