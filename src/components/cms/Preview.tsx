"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { PublicRenderer } from "../site/PublicRenderer";
import type { SiteData } from "../site/ContentContext";
export function Preview({
  data,
  section,
}: {
  data: SiteData;
  section: string;
}) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [target, setTarget] = useState<HTMLElement | null>(null),
    [size, setSize] = useState(1440),
    [warning, setWarning] = useState(false);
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
        selected.scrollIntoView({ block: "center" });
      }
      setWarning(
        [...doc.querySelectorAll("h1,h2,h3,p")].some(
          (e) => e.scrollWidth > e.clientWidth + 3,
        ),
      );
    }, 200);
    return () => clearTimeout(id);
  }, [data, section, target]);
  return (
    <section className="cms-preview">
      <div className="preview-toolbar">
        <strong>Live draft preview</strong>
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
        Changes here are private until published. Dashed outline marks the
        selected section.
      </p>
      {warning && (
        <p className="cms-warning">
          Text may overflow. Review the font size or shorten this wording.
        </p>
      )}
      <div className="preview-window">
        <iframe
          ref={ref}
          src="/admin/preview-shell"
          title="Private page preview"
          style={{
            width: size,
            height: size === 390 ? 844 : 900,
            transform: `scale(${Math.min(1, 440 / size)})`,
            transformOrigin: "top left",
          }}
          onLoad={() => {
            const frame = ref.current;
            const ready = () =>
              setTarget(
                frame?.contentDocument?.getElementById("preview-root") || null,
              );
            if (
              frame?.contentDocument?.getElementById("preview-root")?.dataset
                .ready === "true"
            )
              ready();
            else
              frame?.contentWindow?.addEventListener(
                "gbevs-preview-ready",
                ready,
                { once: true },
              );
          }}
        />
      </div>
      {target && createPortal(<PublicRenderer data={data} />, target)}
    </section>
  );
}
