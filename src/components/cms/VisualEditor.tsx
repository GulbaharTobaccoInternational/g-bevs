"use client";
import { useEffect, useMemo, useState, useRef } from "react";
import { publicPath, type Locale, type Typography } from "@/lib/cms/model";
import {
  applyVisual,
  readVisual,
  type VisualEdit,
} from "@/lib/cms/visual-fields";
import type { VisualSnapshot } from "@/lib/cms/visual-service";
import { sippyProductOrder } from "@/lib/sippy-catalog";
import { VisualPreview, type Point } from "./VisualPreview";
import { editorStrings } from "./editor-strings";

type Selection = {
  point: Point;
  edit: VisualEdit;
  size: number;
  height: number;
  width: number;
  above: boolean;
  left: boolean;
};
const languages: Record<Locale, string> = {
  en: "English",
  "fa-AF": "دری",
  "ps-AF": "پښتو",
};
const brands: Record<string, string> = {
  home: "G-Bevs",
  "sippy-home": "Sippy",
  "milano-home": "Milano",
  "chillup-home": "Chillup",
};
function bounds(el: HTMLElement) {
  const range = el.ownerDocument.createRange();
  range.selectNodeContents(el);
  return range.getBoundingClientRect();
}
function tooLarge({
  point: { node, field, section },
  width,
  height,
}: Selection) {
  if (!node.isConnected || !node.textContent) return true;
  const box = bounds(node),
    view = node.ownerDocument.documentElement;
  if (field === "flavour") return false;
  if (
    box.left < -1 ||
    box.right > view.clientWidth + 1 ||
    (node.clientWidth > 0 && node.scrollWidth > node.clientWidth + 2)
  )
    return true;
  if (
    /^(refreshment|every-day)$/.test(section) &&
    field.startsWith("item") &&
    view.clientWidth >= 1200
  ) {
    const li = node.closest("li")!;
    if (
      node.offsetHeight >
      li.offsetHeight + (section === "every-day" ? -14 : 22)
    )
      return true;
  }
  const lineHeight =
    parseFloat(
      node.ownerDocument.defaultView!.getComputedStyle(node).lineHeight,
    ) || 0;
  return (
    box.height >
      Math.max(
        height * 1.55,
        height + Math.max(27, field === "body" ? lineHeight + 3 : 0),
      ) ||
    (["cta", "button", "backToTop"].includes(field) &&
      box.width > width * 1.35 + 18)
  );
}

export function VisualEditor({ initial }: { initial: VisualSnapshot }) {
  const { documents, fonts, shared } = initial;
  const [editions, setEditions] = useState(initial.editions);
  const [id, setId] = useState(
    documents.find((d) => d.id === "sippy-home")?.id || documents[0]?.id,
  );
  const [locale, setLocale] = useState<Locale>("en"),
    [mobile, setMobile] = useState(false);
  const [selection, select] = useState<Selection | null>(null);
  const [saving, setSaving] = useState(false),
    [message, notify] = useState(""),
    [error, setError] = useState("");
  const busy = useRef(false);
  const t = editorStrings[locale];
  const edit = selection?.edit;
  const doc = documents.find((d) => d.id === id);
  const brand = doc?.brand ? doc.brand + "-home" : "home";
  useEffect(() => {
    setMobile(window.matchMedia("(max-width: 700px)").matches);
  }, []);
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => notify(""), 3200);
    return () => clearTimeout(timer);
  }, [message]);
  const data = useMemo(() => {
    const get = (key: string) => {
      const e = editions.find((v) => v.id === key && v.locale === locale);
      if (e && edit?.id === key)
        return applyVisual(e.content, {
          ...edit,
          value: edit.value || "\u200b",
        });
      return e?.content;
    };
    const content = get(id),
      navigation = get("navigation"),
      settings = get("settings");
    if (!doc || !content || !navigation || !settings) return null;
    const products = documents
      .filter(
        (d) =>
          d.kind === "product" && d.brand === doc.brand && get(d.id)?.visible,
      )
      .sort(
        (a, b) =>
          sippyProductOrder.indexOf(a.id) - sippyProductOrder.indexOf(b.id),
      )
      .map((document) => ({ document, content: get(document.id)! }));
    return {
      document: doc,
      content,
      navigation,
      settings,
      locale,
      requestedLocale: locale,
      fonts,
      products,
      brand: doc.brand ? (get(doc.brand) ?? null) : null,
    };
  }, [editions, edit, locale, doc, documents, fonts, id]);
  if (!data || !doc) return <p>{t.empty}</p>;
  function open(point: Point) {
    const current = editions.find(
      (v) => v.id === point.id && v.locale === locale,
    );
    if (!current) return;
    const { node, id, section, field } = point;
    const edit = readVisual(current, { id, section, field });
    if (!edit) return;
    const win = node.ownerDocument.defaultView!,
      rect = bounds(node);
    // Derive the safe range from the design, not the last saved override.
    const custom = node.style.fontSize;
    node.style.fontSize = "";
    const size = Math.round(parseFloat(win.getComputedStyle(node).fontSize));
    node.style.fontSize = custom;
    notify("");
    setError("");
    // On a phone keep the selected line in the open area opposite
    // the dialog, even when the typography controls expand.
    const above = rect.top + rect.height / 2 > win.innerHeight / 2;
    if (window.innerWidth <= 700 || mobile) {
      win.scrollBy({
        top:
          rect.top + rect.height / 2 - win.innerHeight * (above ? 0.85 : 0.15),
        behavior: "instant",
      });
    } else if (rect.top < 25 || rect.bottom > win.innerHeight - 40)
      node.scrollIntoView({ block: "center", behavior: "instant" });
    select({
      point,
      edit,
      size,
      width: rect.width,
      height: rect.height,
      above,
      left: rect.left > win.innerWidth / 2,
    });
  }
  function navigate(path: string) {
    for (const l of Object.keys(languages) as Locale[]) {
      const d = documents.find((d) => publicPath(d, l) === path);
      if (d) {
        setLocale(l);
        setId(d.id);
        return;
      }
    }
  }
  function change(update: Partial<VisualEdit>) {
    setError("");
    select((s) => s && { ...s, edit: { ...s.edit, ...update } });
  }
  function style(patch: Typography) {
    change({ typography: { ...edit?.typography, ...patch } });
  }
  async function update() {
    if (!selection || !edit || busy.current) return;
    setError("");
    busy.current = true;
    setSaving(true);
    try {
      await selection.point.node.ownerDocument.fonts.ready;
      const change = { ...edit, value: edit.value.trim() };
      if (!change.value || tooLarge(selection)) {
        setError(t.fit);
        return;
      }
      const response = await fetch("/api/cms", {
        method: "POST",
        signal: AbortSignal.timeout(20000),
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ op: "updateText", data: change }),
      });
      if (!response.ok) {
        setError(
          response.status === 409
            ? t.changed
            : response.status === 401
              ? t.access
              : t.error,
        );
        return;
      }
      const result = await response.json();
      if (!Number.isInteger(result.version)) throw Error();
      setEditions((list) =>
        list.map((e) =>
          e.id === change.id && e.locale === locale
            ? {
                ...e,
                version: result.version,
                content: applyVisual(e.content, change),
              }
            : e,
        ),
      );
      select(null);
      notify(t.saved);
    } catch {
      setError(t.error);
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }
  const ty = edit?.typography;
  const baseSize = selection?.size ?? 16;
  const sizes = Array.from({ length: 29 }, (_, i) => baseSize + i - 14).filter(
    (n) =>
      n >= 12 &&
      n <= 140 &&
      n >= baseSize * 0.8 &&
      n <= Math.max(baseSize * 1.1, baseSize + 2),
  );
  return (
    <main
      className="visual-editor"
      lang={locale}
      dir={locale === "en" ? "ltr" : "rtl"}
    >
      <header className="ve-tools">
        <select
          className="ve-brand"
          aria-label={t.brand}
          value={brand}
          disabled={!!edit}
          onChange={(e) => setId(e.target.value)}
        >
          {Object.entries(brands)
            .filter(([key]) => documents.some((d) => d.id === key))
            .map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
        </select>
        <select
          className="ve-page"
          aria-label={t.page}
          disabled={!!edit || !data.products.length}
          value={id}
          onChange={(e) => setId(e.target.value)}
        >
          <option value={brand}>{t.home}</option>
          {data.products.map((p) => (
            <option key={p.document.id} value={p.document.id}>
              {p.content.title}
            </option>
          ))}
        </select>
        <select
          className="ve-language"
          aria-label={t.language}
          disabled={!!edit}
          value={locale}
          onChange={(e) => setLocale(e.target.value as Locale)}
        >
          {Object.entries(languages).map(([code, name]) => (
            <option key={code} value={code}>
              {name}
            </option>
          ))}
        </select>
        <div className="ve-devices">
          {[false, true].map((m) => (
            <button
              key={String(m)}
              aria-pressed={mobile === m}
              disabled={!!edit}
              title={m ? t.mobile : t.desktop}
              aria-label={m ? t.mobile : t.desktop}
              onClick={() => setMobile(m)}
            >
              <svg
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="1.7"
                fill="none"
                aria-hidden="true"
              >
                {m ? (
                  <>
                    <rect x="6" y="2" width="12" height="20" rx="2" />
                    <path d="M10 19h4" />
                  </>
                ) : (
                  <>
                    <rect x="2" y="4" width="20" height="13" rx="2" />
                    <path d="M12 17v4M8 21h8" />
                  </>
                )}
              </svg>
            </button>
          ))}
        </div>
        <a
          className="ve-view"
          href={publicPath(doc, locale)}
          target="_blank"
          rel="noopener"
        >
          {t.view} <span aria-hidden="true">↗</span>
        </a>
      </header>
      <VisualPreview
        data={data}
        mobile={mobile}
        shared={shared}
        onEdit={open}
        editing={!!edit}
        navigate={navigate}
      />
      {message && (
        <div role="status" className="ve-message">
          ✓ {message}
        </div>
      )}
      {selection && edit && ty && (
        <form
          role="dialog"
          aria-label={t.edit}
          className="ve-card"
          data-above={selection.above}
          data-left={selection.left}
          onKeyDown={(e) => {
            if (e.key === "Escape" && !saving) select(null);
          }}
          onSubmit={(e) => {
            e.preventDefault();
            void update();
          }}
        >
          <label className="ve-title" htmlFor="ve-value">
            {t.edit}
          </label>
          <textarea
            autoFocus
            id="ve-value"
            value={edit.value}
            maxLength={edit.field === "footerTitle" ? 180 : 2000}
            disabled={saving}
            onChange={(e) => change({ value: e.target.value })}
            rows={3}
          />
          <details>
            <summary>{t.typography}</summary>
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
                  {[...new Set([...sizes, ...(ty.size ? [ty.size] : [])])].map(
                    (n) => (
                      <option key={n} value={n}>
                        {n} px
                      </option>
                    ),
                  )}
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
                  {[300, 400, 500, 600, 700, 800, 900].map((n) => (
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
                  {[1.05, 1.1, 1.15, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8].map(
                    (n) => (
                      <option key={n}>{n}</option>
                    ),
                  )}
                </select>
              </label>
              <button type="button" onClick={() => change({ typography: {} })}>
                {t.reset}
              </button>
            </fieldset>
          </details>
          {error && <p role="alert">{error}</p>}
          <div className="ve-actions">
            <button
              type="button"
              disabled={saving}
              onClick={() => select(null)}
            >
              {t.cancel}
            </button>
            <button
              className="ve-save"
              type="submit"
              disabled={saving || !edit.value.trim()}
            >
              {saving ? t.saving : t.update}
            </button>
          </div>
        </form>
      )}
    </main>
  );
}
