"use client";
import { useEffect, useMemo, useState, useRef } from "react";
import {
  locales,
  publicPath,
  type Locale,
  type Typography,
} from "@/lib/cms/model";
import {
  applyVisual,
  readVisual,
  type VisualEdit,
} from "@/lib/cms/visual-fields";
import type { VisualSnapshot } from "@/lib/cms/visual-service";
import { sippyProductOrder } from "@/lib/sippy-catalog";
import { VisualPreview, type Point } from "./VisualPreview";
import { WorkflowBar } from "./WorkflowBar";
import { TextPopup } from "./TextPopup";
import { editorStrings } from "./editor-strings";

export type Selection = {
  point: Point;
  edit: VisualEdit;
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
  "sippy-home": "Sippy",
  "chillup-home": "Chillup",
  "milano-home": "Milano",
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

function locate(documents: VisualSnapshot["documents"], path?: string | null) {
  for (const locale of locales) {
    const doc = documents.find((d) => publicPath(d, locale) === path);
    if (doc) return { id: doc.id, locale };
  }
  return {
    id: documents.find((d) => d.id === "sippy-home")?.id || documents[0]?.id,
    locale: "en" as Locale,
  };
}
export function VisualEditor({
  initial,
  initialPath,
}: {
  initial: VisualSnapshot;
  initialPath?: string;
}) {
  const { documents, fonts, preview } = initial;
  const [desk, setDesk] = useState(initial.desk);
  const [editions, setEditions] = useState(initial.editions);
  const [{ id, locale }, setLocation] = useState(() =>
    locate(documents, initialPath),
  );
  const [mobile, setMobile] = useState(false);
  const [hidden, hideTools] = useState(false);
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
    const small = window.matchMedia("(max-width: 700px)");
    const matchScreen = () => setMobile(small.matches);
    matchScreen();
    small.addEventListener("change", matchScreen);
    return () => small.removeEventListener("change", matchScreen);
  }, []);
  useEffect(() => {
    const back = () => {
      select(null);
      setLocation(
        locate(documents, new URL(location.href).searchParams.get("path")),
      );
    };
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, [documents]);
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
    if (!current || preview) return;
    const { node, id, section, field } = point;
    const edit = readVisual(current, { id, section, field });
    if (!edit) return;
    const win = node.ownerDocument.defaultView!,
      rect = bounds(node);
    notify("");
    setError("");
    // On a phone keep the selected line in the open area opposite
    // the dialog, even when the typography controls expand.
    const above = rect.top + rect.height / 2 > win.innerHeight / 2;
    const left = rect.left + rect.width / 2 > win.innerWidth / 2;
    const sideRoom = left ? rect.left : win.innerWidth - rect.right;
    if (window.innerWidth <= 700 || mobile || sideRoom < 440) {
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
      width: rect.width,
      height: rect.height,
      above,
      left,
    });
  }
  function navigate(path: string) {
    const next = locate(documents, path);
    if (
      !documents.some(
        (d) => d.id === next.id && publicPath(d, next.locale) === path,
      )
    )
      return;
    if (next.id === id && next.locale === locale) return;
    const url = new URL(location.href);
    url.searchParams.set("path", path);
    window.history.pushState(null, "", url);
    setLocation(next);
    hideTools(false);
    notify("");
  }
  function change(update: Partial<VisualEdit>) {
    setError("");
    select((s) => s && { ...s, edit: { ...s.edit, ...update } });
  }
  function style(patch: Typography) {
    change({ typography: { ...edit?.typography, ...patch } });
  }
  async function update() {
    if (!selection || !edit || busy.current) return false;
    setError("");
    busy.current = true;
    setSaving(true);
    try {
      await selection.point.node.ownerDocument.fonts.ready;
      const change = { ...edit, value: edit.value.trim() };
      if (!change.value || tooLarge(selection)) {
        setError(t.fit);
        return false;
      }
      const response = await fetch("/api/cms", {
        method: "POST",
        signal: AbortSignal.timeout(20000),
        headers: { "X-CMS-Area": "editor", "Content-Type": "application/json" },
        body: JSON.stringify({
          op: "saveChange",
          cursor: desk.version,
          base: editions.find((e) => e.id === change.id && e.locale === locale)
            ?.revision,
          data: change,
        }),
      });
      if (!response.ok) {
        setError(
          response.status === 409
            ? t.changed
            : response.status === 401
              ? t.access
              : response.status === 403
                ? t.denied
                : t.error,
        );
        return false;
      }
      const result = await response.json();
      if (!Number.isInteger(result.desk?.version)) throw Error();
      setDesk(result.desk);
      setEditions((list) =>
        list.map((e) =>
          e.id === change.id && e.locale === locale
            ? {
                ...e,

                content: applyVisual(e.content, change),
              }
            : e,
        ),
      );
      hideTools(false);
      notify(t.saved);
      return true;
    } catch {
      setError(t.error);
      return false;
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }
  return (
    <main
      className="visual-editor"
      lang={locale}
      dir={locale === "en" ? "ltr" : "rtl"}
      data-hidden={hidden && !message}
    >
      <header className="ve-tools" onFocus={() => hideTools(false)}>
        <select
          className="ve-brand"
          aria-label={t.brand}
          value={brand}
          onChange={(e) => {
            const d = documents.find((p) => p.id === e.target.value);
            if (d) navigate(publicPath(d, locale));
          }}
        >
          <option value="home">G-Bevs</option>
          {Object.entries(brands)
            .filter(([key]) => documents.some((d) => d.id === key))
            .map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
        </select>
        <select
          className="ve-language"
          aria-label={t.language}
          value={locale}
          onChange={(e) => navigate(publicPath(doc, e.target.value as Locale))}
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
          aria-label={t.exit}
          title={t.exit}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M10 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5M15 7l5 5-5 5M20 12H8" />
          </svg>
          <span>{t.exit}</span>
        </a>
        <WorkflowBar
          desk={desk}
          locale={locale}
          preview={preview}
          superAdmin={initial.superAdmin}
          documents={documents}
        />
      </header>
      <VisualPreview
        data={data}
        mobile={mobile}
        onEdit={open}
        editing={!!edit || !!preview}
        navigate={navigate}
        hideTools={hideTools}
      />
      {message && (
        <div role="status" className="ve-message">
          ✓ {message}
        </div>
      )}
      {selection && edit && (
        <TextPopup
          selection={selection}
          fonts={fonts}
          saving={saving}
          error={error}
          change={change}
          style={style}
          update={update}
          close={() => select(null)}
        />
      )}
    </main>
  );
}
