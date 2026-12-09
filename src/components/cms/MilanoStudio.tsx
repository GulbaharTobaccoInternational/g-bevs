"use client";
import { useEffect, useMemo, useState } from "react";
import { sippyProductOrder } from "@/lib/sippy-catalog";
import type { Snapshot } from "./Studio";
import {
  chillupSections,
  chillupNames,
  chillupFields,
  claimField,
} from "@/lib/cms/chillup-2026";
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
const milanoOrder = ["hero", "classic", "two-sides", "motion"];
const milanoNames = [
  "Own the Energy",
  "Classic Energy",
  "Two Sides of Energy",
  "Energy in Motion",
];
const sippySections: Record<string, { name: string; fields: string[] }> = {
  intro: {
    name: "Introduction",
    fields: ["heading", "eyebrow", "subtitle", "body", "button"],
  },
  benefits: {
    name: "Product features",
    fields: ["leaf", "flask", "fruit", "snow", "carton"],
  },
  ...Object.fromEntries(
    [
      ["real-fruit", "Real fruit"],
      ["natural-flavour", "Natural flavour"],
      ["every-moment", "Every moment"],
    ].map(([id, name]) => [
      id,
      { name, fields: ["heading", "subtitle", "body"] },
    ]),
  ),
  hero: { name: "Product hero", fields: ["flavour"] },
  details: { name: "Product introduction", fields: ["heading", "body"] },
  "flavour-notes": {
    name: "Flavour notes",
    fields: [1, 2, 3, 4].flatMap((i) => [`item${i}Title`, `item${i}Body`]),
  },
  refreshment: {
    name: "Feature banner",
    fields: ["heading", ...[1, 2, 3, 4].map((i) => `item${i}Title`)],
  },
  "every-day": {
    name: "Refreshment banner",
    fields: ["heading", ...[1, 2, 3, 4, 5].map((i) => `item${i}Title`)],
  },
};
const fieldLabel = (key: string) =>
  ({
    eyebrow: "First heading line",
    flavour: "Flavour name",
    button: "Button label",
    leaf: "Leaf caption",
    flask: "Flask caption",
    snow: "Snowflake caption",
    fruit: "Fruit caption",
    carton: "Carton caption",
    heading: "Main heading",
    subtitle: "Slogan",
    body: "Description",
    cta: "Button label",
    classic: "Classic heading",
    classicBody: "Classic description",
    green: "Green Power heading",
    greenBody: "Green Power description",
  })[key] ||
  (/^(side[1-3]|gathering|fresh|cool|together)(Title|Body)$/.test(key)
    ? key
        .replace(/^side(\d)/, "Right feature $1")
        .replace(/Title$/, " heading")
        .replace(/Body$/, " description")
    : null) ||
  (/^item[1-5](Title|Body)$/.test(key)
    ? key.replace(
        /^item(\d)(Title|Body)$/,
        (_, n, k) => `Feature ${n} ${k === "Body" ? "description" : "label"}`,
      )
    : null) ||
  key.replace(
    /^benefit(\d+)(Body)?$/,
    (_, n, body) => `Feature ${n} ${body ? "description" : "label"}`,
  );
export function MilanoStudio({ initial }: { initial: Snapshot }) {
  const [snapshot, setSnapshot] = useState(initial),
    [locale, setLocale] = useState<Locale>("en");
  const initialBrand =
    ["milano", "chillup", "sippy"].find((b) =>
      initial.documents.some((d) => d.id === b + "-home"),
    ) || "milano";
  const [brand, setBrand] = useState(initialBrand);
  const [docId, setDocId] = useState(initialBrand + "-home");
  const [sectionId, setSectionId] = useState(
      initialBrand === "sippy" ? "intro" : "hero",
    ),
    [field, setField] = useState("heading");
  const [dirty, setDirty] = useState(false),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState(""),
    [error, setError] = useState(""),
    [fullscreen, setFullscreen] = useState(false);
  const chill = brand === "chillup",
    sippy = brand === "sippy";
  const doc = snapshot.documents.find((d) => d.id === docId);
  const draft = snapshot.drafts.find(
    (d) => d.document_id === docId && d.locale === locale,
  );
  const [edit, setEdit] = useState<Content | null>(
    draft ? structuredClone(draft.content) : null,
  );
  const section = edit?.sections.find((s) => s.id === sectionId);
  const order: string[] = sippy
    ? (edit?.sections || [])
        .filter((s) => s.visible && !!sippySections[s.id])
        .sort((a, b) => a.order - b.order)
        .map((s) => s.id)
    : chill
      ? chillupSections
      : milanoOrder;
  const names = sippy
    ? order.map((id) => sippySections[id].name)
    : chill
      ? chillupNames
      : milanoNames;
  const chooseSection = (id: string) => {
    setSectionId(id);
    setField(sippy ? sippySections[id].fields[0] : "heading");
  };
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
      brand: get(brand)!,
      locale,
      requestedLocale: locale,
      fonts: snapshot.fonts,
      products: snapshot.documents
        .filter((p) => p.brand === brand && p.kind === "product")
        .sort(
          (a, b) =>
            sippyProductOrder.indexOf(a.id) - sippyProductOrder.indexOf(b.id),
        )
        .flatMap((document) => {
          const content = get(document.id);
          return content?.visible ? [{ document, content }] : [];
        }),
      preview: true,
    };
  }, [doc, edit, snapshot, locale, brand]);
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
  const [nextLocale, setNextLocale] = useState<{
    locale: Locale;
    brand: string;
    page: string;
  } | null>(null);
  const switchLanguage = (
    l: Locale,
    b = brand,
    page = b === brand ? docId : b + "-home",
  ) => {
    if (dirty) {
      setNextLocale({ locale: l, brand: b, page });
      return;
    }
    loadLocale(l, b, page);
  };
  const loadLocale = (l: Locale, b: string, page: string) => {
    if (page !== docId) {
      setDocId(page);
      setBrand(b);
      setSectionId(page === "sippy-home" ? "intro" : "hero");
      setField(b === "sippy" && page !== "sippy-home" ? "flavour" : "heading");
    }
    setLocale(l);
    setEdit(
      structuredClone(
        snapshot.drafts.find((d) => d.document_id === page && d.locale === l)!
          .content,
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
            id: docId,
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
            d.document_id === docId && d.locale === locale ? current : d,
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
        <h1>Brand editor</h1>
        <p>
          Your account does not have access to an active brand. Ask an
          administrator for access.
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
  const fields = sippy
    ? sippySections[section.id].fields
    : chill
      ? chillupFields(section.id)
      : visibleFields[section.id] || [];
  const needsReview = snapshot.editorialReviews?.some(
    (x) =>
      x.document_id === docId &&
      x.locale === locale &&
      x.section_id === section.id &&
      x.field === field,
  );
  return (
    <div className={`cms m-studio ${fullscreen ? "m-studio-fullscreen" : ""}`}>
      <header className="m-studio-header">
        <div>
          <strong>{sippy ? "Sippy" : chill ? "Chillup" : "Milano"}</strong>
          <span>Text & typography</span>
        </div>
        <div>
          <a href={`/${locale}/${doc.slug}`} target="_blank" rel="noreferrer">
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
                chooseSection(id);
              }
            }}
          />
        </div>
        <aside className="m-studio-controls" inert={busy}>
          <label>
            Brand
            <select
              value={brand}
              disabled={busy}
              onChange={(e) => switchLanguage(locale, e.target.value)}
            >
              {["milano", "chillup", "sippy"]
                .filter((b) =>
                  snapshot.documents.some((d) => d.id === b + "-home"),
                )
                .map((b) => (
                  <option key={b} value={b}>
                    {b === "sippy"
                      ? "Sippy"
                      : b === "milano"
                        ? "Milano"
                        : "Chillup"}
                  </option>
                ))}
            </select>
          </label>
          {sippy && (
            <label>
              Page
              <select
                value={docId}
                onChange={(e) => switchLanguage(locale, brand, e.target.value)}
              >
                <option value="sippy-home">Homepage</option>
                <optgroup label="Product pages">
                  {sippyProductOrder.map((id) => {
                    const product = snapshot.documents.find((d) => d.id === id);
                    return (
                      product && (
                        <option key={id} value={id}>
                          {product.name}
                        </option>
                      )
                    );
                  })}
                </optgroup>
              </select>
            </label>
          )}
          <label>
            Section
            <select
              value={sectionId}
              disabled={busy}
              onChange={(e) => {
                chooseSection(e.target.value);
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
              <button
                onClick={() =>
                  loadLocale(
                    nextLocale.locale,
                    nextLocale.brand,
                    nextLocale.page,
                  )
                }
              >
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
          {chill && claimField(sectionId, field) ? (
            <p className="m-studio-help">
              Company verification required for this product claim.
            </p>
          ) : (sippy || chill) && needsReview ? (
            <p className="m-studio-help">
              Editorial review requested for this wording.
            </p>
          ) : null}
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
