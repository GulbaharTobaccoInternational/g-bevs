"use client";
import { useEffect, useMemo, useState } from "react";
import type { Snapshot } from "./Studio";
import { TypeControls } from "./TypographyControls";
import { Preview } from "./Preview";
import {
  locales,
  localeNames,
  permitted,
  type Content,
  type Locale,
  type Typography,
} from "@/lib/cms/model";
import type { SiteData } from "../site/ContentContext";
const order = ["hero", "classic", "two-sides", "motion"];
const names = [
  "Own the Energy",
  "Classic Energy",
  "Two Sides of Energy",
  "Energy in Motion",
];
const fieldLabel = (key: string) =>
  ({
    eyebrow: "First heading line",
    heading: "Main heading",
    subtitle: "Slogan",
    body: "Description",
    cta: "Button label",
    classic: "Classic heading",
    classicBody: "Classic description",
    green: "Green Power heading",
    greenBody: "Green Power description",
  })[key] ||
  key.replace(
    /^benefit(\d+)(Body)?$/,
    (_, n, body) => `Feature ${n} ${body ? "description" : "label"}`,
  );
export function MilanoStudio({ initial }: { initial: Snapshot }) {
  const [snapshot, setSnapshot] = useState(initial),
    [locale, setLocale] = useState<Locale>("en");
  const [sectionId, setSectionId] = useState("hero"),
    [field, setField] = useState("heading");
  const [dirty, setDirty] = useState(false),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState(""),
    [error, setError] = useState(""),
    [fullscreen, setFullscreen] = useState(false);
  const doc = snapshot.documents.find((d) => d.id === "milano-home");
  const draft = snapshot.drafts.find(
    (d) => d.document_id === "milano-home" && d.locale === locale,
  );
  const [edit, setEdit] = useState<Content | null>(
    draft ? structuredClone(draft.content) : null,
  );
  const section = edit?.sections.find((s) => s.id === sectionId);
  useEffect(() => {
    const stop = (e: BeforeUnloadEvent) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", stop);
    return () => window.removeEventListener("beforeunload", stop);
  }, [dirty]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFullscreen(false);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  const preview = useMemo<SiteData | null>(() => {
    if (!doc || !edit) return null;
    const get = (id: string) =>
      snapshot.shared[id]?.[locale] ||
      snapshot.shared[id]?.en ||
      snapshot.drafts.find((d) => d.document_id === id && d.locale === locale)
        ?.content ||
      snapshot.drafts.find((d) => d.document_id === id && d.locale === "en")
        ?.content;
    return {
      document: doc,
      content: edit,
      settings: get("settings")!,
      navigation: get("navigation")!,
      brand: get("milano")!,
      locale,
      requestedLocale: locale,
      fonts: snapshot.fonts,
      products: [],
      preview: true,
    };
  }, [doc, edit, snapshot, locale]);
  const change = (value: string) => {
    if (!edit || !section) return;
    setEdit({
      ...edit,
      sections: edit.sections.map((s) =>
        s.id === sectionId
          ? { ...s, fields: { ...s.fields, [field]: value } }
          : s,
      ),
    });
    setDirty(true);
    setMessage("");
  };
  const style = (value: Typography) => {
    if (!edit || !section) return;
    setEdit({
      ...edit,
      sections: edit.sections.map((s) =>
        s.id === sectionId
          ? {
              ...s,
              elementTypography: { ...s.elementTypography, [field]: value },
            }
          : s,
      ),
    });
    setDirty(true);
    setMessage("");
  };
  const [nextLocale, setNextLocale] = useState<Locale | null>(null);
  const switchLanguage = (l: Locale) => {
    if (dirty) {
      setNextLocale(l);
      return;
    }
    loadLocale(l);
  };
  const loadLocale = (l: Locale) => {
    setLocale(l);
    setEdit(
      structuredClone(
        snapshot.drafts.find(
          (d) => d.document_id === "milano-home" && d.locale === l,
        )!.content,
      ),
    );
    setDirty(false);
    setMessage("");
    setError("");
    setNextLocale(null);
  };
  const perform = async (op: "save" | "publish") => {
    if (!draft || !edit) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const send = async (action: string, version: number) => {
        const r = await fetch("/api/cms", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            op: action,
            id: "milano-home",
            locale,
            version,
            ...(action === "save" ? { content: edit } : {}),
          }),
        });
        const result = await r.json();
        if (!r.ok) throw Error(result.error);
        return result.draft;
      };
      let current = draft;
      if (dirty) {
        current = await send("save", current.version);
        setSnapshot((prev) => ({
          ...prev,
          drafts: prev.drafts.map((d) =>
            d.document_id === "milano-home" && d.locale === locale
              ? current
              : d,
          ),
        }));
        setDirty(false);
      }
      if (op === "publish") current = await send("publish", current.version);
      const r = await fetch("/api/cms", { cache: "no-store" });
      if (!r.ok) throw Error("Please sign in again.");
      setSnapshot(await r.json());
      setEdit(structuredClone(current.content));
      setDirty(false);
      setMessage(
        op === "publish"
          ? "Published. The website now shows this edition."
          : "Draft saved. Public content is unchanged.",
      );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  if (!doc || !draft || !edit || !section || !preview)
    return (
      <div className="cms m-studio">
        <h1>Milano editor</h1>
        <p>
          Your account does not have access to Milano. Ask an administrator for
          access.
        </p>
        <a href="/">View website</a>
      </div>
    );
  const visibleFields: Record<string, string[]> = {
    hero: [
      "eyebrow",
      "heading",
      "subtitle",
      "body",
      "benefit1",
      "benefit2",
      "benefit3",
      "benefit4",
    ],
    classic: [
      "eyebrow",
      "heading",
      "body",
      "benefit1",
      "benefit1Body",
      "benefit2",
      "benefit2Body",
      "benefit3",
      "benefit3Body",
    ],
    "two-sides": [
      "eyebrow",
      "heading",
      "body",
      "classic",
      "classicBody",
      "green",
      "greenBody",
      "cta",
    ],
    motion: ["eyebrow", "heading", "body"],
  };
  const fields = visibleFields[section.id] || [];
  return (
    <div className={`cms m-studio ${fullscreen ? "m-studio-fullscreen" : ""}`}>
      <header className="m-studio-header">
        <div>
          <strong>Milano</strong>
          <span>Text & typography</span>
        </div>
        <div>
          <a href={`/${locale}/milano`} target="_blank" rel="noreferrer">
            View website
          </a>
          <button type="button" onClick={() => setFullscreen(!fullscreen)}>
            {fullscreen ? "Exit full-screen preview" : "Full-screen preview"}
          </button>
          <button disabled={busy || !dirty} onClick={() => perform("save")}>
            Save Draft
          </button>
          {permitted(snapshot.user, doc, "publish") && (
            <button disabled={busy} onClick={() => perform("publish")}>
              Publish
            </button>
          )}
          <button
            disabled={dirty}
            onClick={async () => {
              await fetch("/api/auth", { method: "DELETE" });
              location.assign("/admin");
            }}
          >
            Sign out
          </button>
        </div>
      </header>
      {(message || error) && (
        <p
          className={`m-studio-message ${error ? "is-error" : ""}`}
          role={error ? "alert" : "status"}
        >
          {error || message}
        </p>
      )}
      <div className="m-studio-layout">
        <div className="m-studio-preview">
          <Preview
            data={preview}
            section={sectionId}
            onSelectSection={(id) => {
              if (order.includes(id)) {
                setSectionId(id);
                setField("heading");
              }
            }}
          />
        </div>
        <aside className="m-studio-controls" inert={busy}>
          <label>
            Section
            <select
              value={sectionId}
              disabled={busy}
              onChange={(e) => {
                setSectionId(e.target.value);
                setField("heading");
              }}
            >
              {order.map((id, i) => (
                <option value={id} key={id}>
                  {i + 1}. {names[i]}
                </option>
              ))}
            </select>
          </label>
          <label>
            Language
            <select
              value={locale}
              disabled={busy}
              onChange={(e) => switchLanguage(e.target.value as Locale)}
            >
              {locales.map((l) => (
                <option key={l} value={l}>
                  {localeNames[l]}
                </option>
              ))}
            </select>
          </label>
          {nextLocale && (
            <div className="m-unsaved" role="alert">
              <p>
                You have unsaved text changes. Save Draft before switching, or
                discard these changes.
              </p>
              <button onClick={() => loadLocale(nextLocale)}>
                Discard and switch
              </button>
              <button onClick={() => setNextLocale(null)}>Keep editing</button>
            </div>
          )}
          <label>
            Text to edit
            <select value={field} onChange={(e) => setField(e.target.value)}>
              {fields.map((k) => (
                <option key={k} value={k}>
                  {fieldLabel(k)}
                </option>
              ))}
            </select>
          </label>
          <label>
            {fieldLabel(field)}
            <textarea
              rows={5}
              value={section.fields[field] || ""}
              dir={locale === "en" ? "ltr" : "rtl"}
              onChange={(e) => change(e.target.value)}
            />
          </label>
          <h2>Typography</h2>
          <TypeControls
            value={section.elementTypography[field] || {}}
            fonts={snapshot.fonts}
            locale={locale}
            onChange={style}
            resetLabel="Reset Typography"
          />
          <p className="m-studio-help">
            {dirty ? "Unsaved changes" : "All changes saved"} ·{" "}
            {localeNames[locale]}
            <br />
            Save Draft keeps changes private. Publish updates the public
            website.
          </p>
        </aside>
      </div>
    </div>
  );
}
