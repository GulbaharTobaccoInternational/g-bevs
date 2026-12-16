import { useLayoutEffect, useRef } from "react";
import type { Font, Typography } from "@/lib/cms/model";
import type { VisualEdit } from "@/lib/cms/visual-fields";
import { UploadedFonts } from "../site/ContentContext";
import type { Selection } from "./VisualEditor";
import { editorStrings } from "./editor-strings";

type Props = {
  selection: Selection;
  fonts: Font[];
  saving: boolean;
  error: string;
  change: (patch: Partial<VisualEdit>) => void;
  style: (patch: Typography) => void;
  update: () => Promise<boolean>;
  close: () => void;
};

function options(values: number[], current?: number) {
  return current && !values.includes(current)
    ? [...values, current].sort((a, b) => a - b)
    : values;
}
const sizes = Array.from({ length: 129 }, (_, i) => 12 + i);

export function TextPopup({
  selection,
  fonts,
  saving,
  error,
  change,
  style,
  update,
  close,
}: Props) {
  const {
      edit,
      point: { node },
    } = selection,
    { locale, typography: ty } = edit;
  const t = editorStrings[locale];
  const panel = useRef<HTMLDialogElement>(null),
    sample = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const card = panel.current!;
    const viewport = window.visualViewport;
    // Keep the actions above the on-screen keyboard while typing.
    function fit() {
      card.style.setProperty("--view-top", (viewport?.offsetTop || 0) + "px");
      card.style.setProperty(
        "--view-height",
        (viewport?.height || window.innerHeight) + "px",
      );
    }
    fit();
    card.showModal();
    card.querySelector("textarea")!.focus({ preventScroll: true });
    viewport?.addEventListener("resize", fit);
    viewport?.addEventListener("scroll", fit);
    return () => {
      card.close();
      viewport?.removeEventListener("resize", fit);
      viewport?.removeEventListener("scroll", fit);
    };
  }, []);

  // The live page is always rendered at full size. Repeat its computed
  // typesetting in the popup so the sample stays visible over a phone keyboard.
  useLayoutEffect(() => {
    const source = node.ownerDocument.defaultView!.getComputedStyle(node);
    const target = sample.current!;
    for (const prop of [
      "font-family",
      "font-style",
      "font-weight",
      "text-align",
      "text-transform",
      "direction",
      "letter-spacing",
      "white-space",
    ]) {
      target.style.setProperty(prop, source.getPropertyValue(prop));
    }
    const size = parseFloat(source.fontSize);
    target.style.fontSize = Math.min(42, Math.max(12, size)) + "px";
    target.style.lineHeight = String(
      parseFloat(source.lineHeight) / size || 1.25,
    );
  }, [node, edit]);

  async function dismiss() {
    const card = panel.current;
    if (!card || card.inert) return;
    card.inert = true;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const exit = card.animate(
        [
          { opacity: 1, transform: "none" },
          { opacity: 0, transform: "translateY(6px) scale(.985)" },
        ],
        { duration: 135, easing: "ease-in", fill: "forwards" },
      );
      await exit.finished.catch(() => {});
    }
    close();
  }
  return (
    <dialog
      ref={panel}
      aria-labelledby="ve-title"
      className="ve-card"
      data-above={selection.above}
      data-left={selection.left}
      onCancel={(e) => {
        e.preventDefault();
        if (!saving) void dismiss();
      }}
    >
      <UploadedFonts fonts={fonts} />
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (await update()) await dismiss();
        }}
      >
        <div className="ve-body">
          <label className="ve-title" id="ve-title" htmlFor="ve-value">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              stroke="currentColor"
              fill="none"
              strokeWidth="1.8"
              strokeLinejoin="round"
            >
              <path d="m4 16 12-12a2.8 2.8 0 0 1 4 4L8 20l-5 1zM14 6l4 4" />
            </svg>
            {t.edit}
          </label>
          <textarea
            id="ve-value"
            value={edit.value}
            maxLength={edit.field === "footerTitle" ? 180 : 2000}
            readOnly={saving}
            onChange={(e) => change({ value: e.target.value })}
            rows={3}
          />
          <div className="ve-sample">
            <span>{t.live}</span>
            <div ref={sample}>{edit.value || "\u200b"}</div>
          </div>
          <details>
            <summary>
              <span aria-hidden="true">Aa</span>
              {t.typography}
              <svg
                viewBox="0 0 20 20"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                aria-hidden="true"
              >
                <path d="m5 7 5 5 5-5" />
              </svg>
            </summary>
            <fieldset disabled={saving}>
              <label>
                {t.font}
                <select
                  value={ty.font || ""}
                  onChange={(e) => style({ font: e.target.value || undefined })}
                >
                  <option value="">{t.original}</option>
                  {fonts
                    .filter((f) => f.locales.includes(locale))
                    .map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))}
                </select>
              </label>
              <label>
                {t.size}
                <select
                  value={ty.size || ""}
                  onChange={(e) =>
                    style({ size: Number(e.target.value) || undefined })
                  }
                >
                  <option value="">{t.original}</option>
                  {options(sizes, ty.size).map((n) => (
                    <option key={n} value={n}>
                      {n} px
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {t.weight}
                <select
                  value={ty.weight || ""}
                  onChange={(e) =>
                    style({ weight: Number(e.target.value) || undefined })
                  }
                >
                  <option value="">{t.original}</option>
                  {options(
                    [100, 200, 300, 400, 500, 600, 700, 800, 900],
                    ty.weight,
                  ).map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </label>
              <label>
                {t.align}
                <select
                  value={ty.align || ""}
                  onChange={(e) =>
                    style({
                      align: (e.target.value ||
                        undefined) as Typography["align"],
                    })
                  }
                >
                  <option value="">{t.original}</option>
                  {(["start", "center", "end"] as const).map((key) => (
                    <option key={key} value={key}>
                      {t[key]}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {t.height}
                <select
                  value={ty.lineHeight || ""}
                  onChange={(e) =>
                    style({ lineHeight: Number(e.target.value) || undefined })
                  }
                >
                  <option value="">{t.original}</option>
                  {options(
                    [
                      0.9, 1, 1.05, 1.1, 1.15, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7,
                      1.8, 2, 2.2, 2.5,
                    ],
                    ty.lineHeight,
                  ).map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </label>
              <button type="button" onClick={() => change({ typography: {} })}>
                {t.reset}
              </button>
            </fieldset>
          </details>
        </div>
        <div className="ve-bottom">
          {error && <p role="alert">{error}</p>}
          <div className="ve-actions">
            <button
              type="button"
              disabled={saving}
              onClick={() => void dismiss()}
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="ve-save"
              disabled={saving || !edit.value.trim()}
            >
              {saving ? t.saving : t.update}
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              >
                <path d="m4 10 4 4 8-9" />
              </svg>
            </button>
          </div>
        </div>
      </form>
    </dialog>
  );
}
