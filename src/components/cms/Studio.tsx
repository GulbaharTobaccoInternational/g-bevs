"use client";
import { useEffect, useMemo, useState, useRef } from "react";
import {
  localeNames,
  locales,
  permitted,
  publicPath,
  translationProgress,
  type Content,
  type Document,
  type Draft,
  type Font,
  type Locale,
  type MediaSlot,
  type Section,
  type Typography,
  type User,
} from "@/lib/cms/model";
import { Preview } from "./Preview";
import { TypeControls } from "./TypographyControls";
import type { SiteData } from "../site/ContentContext";
import type { FieldSource } from "@/lib/cms/translation-metadata";
import { typographyStyle } from "../site/ContentContext";
type Media = {
  id: string;
  name: string;
  src: string;
  kind: "image" | "font" | "video";
  width: number | null;
  height: number | null;
  bytes: number;
  alpha: boolean;
  metadata: Font;
};
type Revision = {
  id: string;
  document_id: string;
  locale: Locale;
  action: string;
  created_at: string;
  actor: string | null;
};
type Activity = {
  id: string;
  action: string;
  document_id: string | null;
  locale: string | null;
  created_at: string;
  actor: string | null;
};
export type Snapshot = {
  user: User;
  documents: Document[];
  drafts: Draft[];
  media: Media[];
  fonts: Font[];
  revisions: Revision[];
  activity: Activity[];
  users: User[];
  shared: Record<string, Partial<Record<Locale, Content>>>;
  editorialReviews?: {
    document_id: string;
    locale: Locale;
    section_id: string;
    field: string;
  }[];
  fieldSources?: FieldSource[];
};
const modules = [
  ["overview", "Home", "◫"],
  ["pages", "Edit Website", "▤"],
  ["brands", "Brands", "◈"],
  ["products", "Manage Products", "◉"],
  ["sections", "Section editor", "▥"],
  ["translations", "Translations", "文"],
  ["media", "Images & Fonts", "▧"],
  ["fonts", "Font library", "Aa"],
  ["navigation", "Navigation", "↗"],
  ["publishing", "Publish Changes", "◷"],
  ["revisions", "Revision history", "↶"],
  ["users", "Users & permissions", "♙"],
  ["settings", "Website settings", "⚙"],
  ["activity", "Activity log", "≡"],
];
const primaryModules = ["overview", "pages", "products", "media", "publishing"];
const orderedDocuments = (documents: Document[]) => {
  const rank = (doc: Document) => {
    if (doc.id === "home") return 0;
    if (doc.id === "sippy-home") return 10;
    if (doc.brand === "sippy" && doc.kind === "product") return 20;
    if (doc.id === "chillup-home") return 30;
    if (doc.brand === "chillup" && doc.kind === "product") return 40;
    if (doc.id === "milano-home") return 50;
    if (doc.brand === "milano" && doc.kind === "product") return 60;
    if (doc.kind === "navigation") return 80;
    if (["brand", "settings"].includes(doc.kind)) return 100;
    return 70;
  };
  return [...documents].sort(
    (a, b) => rank(a) - rank(b) || a.position - b.position,
  );
};
const orderedSections = (content: Content | null, id: string) => {
  const sippyOrder = [
    "intro",
    "benefits",
    "real-fruit",
    "natural-flavour",
    "every-moment",
  ];
  return [...(content?.sections || [])].sort((a, b) =>
    id === "sippy-home"
      ? (sippyOrder.includes(a.id) ? sippyOrder.indexOf(a.id) : 100 + a.order) -
        (sippyOrder.includes(b.id) ? sippyOrder.indexOf(b.id) : 100 + b.order)
      : (a.id === "hero" ? -1 : a.order) - (b.id === "hero" ? -1 : b.order),
  );
};
const technicalField = (key: string) => /(href|url|destination)$/i.test(key);
const fieldName = (key: string) => {
  const feature = key.match(/^(item|benefit|side)(\d+)(Title|Body)?$/);
  if (feature)
    return `Feature ${feature[2]} ${feature[3] === "Body" ? "description" : "heading"}`;
  return (
    {
      heading: "Heading text",
      body: "Supporting text",
      cta: "Button text",
      ctaHref: "Button link",
      eyebrow: "Small heading",
    }[key] || label(key)
  );
};
const label = (text: string) =>
  text
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[-_]/g, " ")
    .replace(/^./, (c) => c.toUpperCase());
async function api(op: string, payload: Record<string, unknown> = {}) {
  const r = await fetch("/api/cms", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ op, ...payload }),
  });
  const d = await r.json();
  if (!r.ok) throw new Error(d.error || "Could not complete the operation.");
  return d;
}
export function Studio({ initial }: { initial: Snapshot }) {
  const [snapshot, setSnapshot] = useState(initial),
    [module, setModule] = useState("overview"),
    [brand, setBrand] = useState("all"),
    [locale, setLocale] = useState<Locale>("en"),
    [selected, setSelected] = useState(
      initial.documents.find((d) => d.id === "sippy-home")?.id ||
        initial.documents[0]?.id ||
        "",
    ),
    [sectionId, setSectionId] = useState("intro"),
    [edit, setEdit] = useState<Content | null>(null),
    [dirty, setDirty] = useState(false),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState(""),
    [error, setError] = useState(""),
    [modal, setModal] = useState<"create" | "user" | null>(null),
    [editUser, setEditUser] = useState<User | null>(null),
    [fontTarget, setFontTarget] = useState("section"),
    [usage, setUsage] = useState(""),
    [needsReviewOnly, setNeedsReviewOnly] = useState(false),
    [publishPrompt, setPublishPrompt] = useState<{
      id: string;
      locale: Locale;
      version: number;
    } | null>(null),
    [discardPrompt, setDiscardPrompt] = useState<
      ((answer: boolean) => void) | null
    >(null);
  const doc = snapshot.documents.find((d) => d.id === selected),
    draft = snapshot.drafts.find(
      (d) => d.document_id === selected && d.locale === locale,
    ),
    source = snapshot.drafts.find(
      (d) => d.document_id === selected && d.locale === "en",
    ),
    section =
      edit?.sections.find((s) => s.id === sectionId) ||
      orderedSections(edit, selected)[0];
  const isAdministrator = snapshot.user.role === "administrator";
  const siteDocuments = orderedDocuments(snapshot.documents);
  const visibleSections = orderedSections(edit, selected).filter(
    (s) =>
      isAdministrator ||
      (s.layout !== "artwork" &&
        s.id !== "fonts" &&
        Object.entries(s.fields).some(
          ([key]) =>
            key !== "editorNote" &&
            !technicalField(key) &&
            (isAdministrator ||
              doc?.brand !== "sippy" ||
              doc?.kind !== "product" ||
              (section.id === "hero"
                ? key === "flavour"
                : ["refreshment", "every-day"].includes(section.id)
                  ? key === "heading" || /^item\d+Title$/.test(key)
                  : true)),
        )),
  );
  const canPublish = !!doc && permitted(snapshot.user, doc, "publish");
  useEffect(() => {
    document.querySelector(".cms-field-panel")?.scrollTo({ top: 0 });
  }, [sectionId, selected, locale]);
  useEffect(() => {
    setEdit(draft ? structuredClone(draft.content) : null);
    setDirty(false);
  }, [draft?.document_id, draft?.locale, draft?.version]);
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
  const leave = () =>
    dirty
      ? new Promise<boolean>((resolve) => setDiscardPrompt(() => resolve))
      : Promise.resolve(true);
  const update = (c: Content) => {
    setEdit(c);
    setDirty(true);
    setMessage("");
  };
  const changeSection = (patch: Partial<Section>) => {
    if (edit && section)
      update({
        ...edit,
        sections: edit.sections.map((s) =>
          s.id === section.id ? { ...s, ...patch } : s,
        ),
      });
  };
  const openDocument = async (
    id: string,
    l: Locale = locale,
    m = "sections",
    confirmed = false,
  ) => {
    if (!confirmed && !(await leave())) return;
    setSelected(id);
    setLocale(l);
    setModule(m);
    setError("");
    setMessage("");
    const d = snapshot.drafts.find(
      (x) => x.document_id === id && x.locale === l,
    );
    setEdit(d ? structuredClone(d.content) : null);
    setDirty(false);
    setSectionId(
      orderedSections(d?.content || null, id).find(
        (s) =>
          snapshot.user.role === "administrator" ||
          (s.layout !== "artwork" && s.id !== "fonts"),
      )?.id || "",
    );
    setFontTarget("section");
  };
  const refresh = async () => {
    const r = await fetch("/api/cms", { cache: "no-store" });
    if (r.status === 401) {
      window.location.assign("/admin");
      return;
    }
    const data = await r.json();
    if (!r.ok) throw new Error(data.error);
    setSnapshot(data);
  };
  const perform = async (fn: () => Promise<unknown>, success: string) => {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await fn();
      await refresh();
      setMessage(success);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const save = (status: "draft" | "review" = "draft") =>
    perform(
      () =>
        api("save", {
          id: selected,
          locale,
          version: draft?.version,
          content: edit,
          status,
        }),
      status === "review"
        ? "Submitted for review. Public content is unchanged."
        : "Draft saved. Public content is unchanged.",
    );
  const chooseModule = async (m: string) => {
    if (!(await leave())) return;
    setDirty(false);
    setEdit(draft ? structuredClone(draft.content) : null);
    setModule(m);
    setError("");
    setMessage("");
    if (m === "navigation") void openDocument("navigation", locale, m, true);
    if (m === "settings") void openDocument("settings", locale, m, true);
  };
  const fieldSources = snapshot.fieldSources || [];
  const sourceFor = (section: string, field: string) =>
    fieldSources.find(
      (s) =>
        s.document_id === selected &&
        s.locale === locale &&
        s.section_id === section &&
        s.field === field,
    );
  const sourceLabel = (s: FieldSource) =>
    s.source === "manual"
      ? "Edited by your team"
      : s.source === "ai-corrected"
        ? "AI-corrected wording — please review"
        : s.source === "ai-translation"
          ? "AI draft — please review"
          : "Company wording";
  const displayDocs = siteDocuments.filter(
    (d) =>
      (brand === "all" || d.brand === brand || d.id === brand) &&
      (!needsReviewOnly ||
        fieldSources.some(
          (s) => s.document_id === d.id && s.review_status === "needs-review",
        )) &&
      (["pages", "brands", "products"].includes(module)
        ? d.kind ===
          (
            { pages: "page", brands: "brand", products: "product" } as Record<
              string,
              string
            >
          )[module]
        : !["settings", "navigation"].includes(d.kind)),
  );
  const preview = useMemo<SiteData | null>(() => {
    if (!doc || !edit) return null;
    const get = (id: string) => {
      const translated = snapshot.drafts.find(
        (d) => d.document_id === id && d.locale === locale,
      )?.content;
      return (
        (translated?.title.trim() ? translated : undefined) ||
        snapshot.drafts.find((d) => d.document_id === id && d.locale === "en")
          ?.content ||
        snapshot.shared[id]?.[locale] ||
        snapshot.shared[id]?.en!
      );
    };
    let page = doc,
      content = edit;
    if (["settings", "navigation", "brand"].includes(doc.kind)) {
      page =
        snapshot.documents.find(
          (d) => d.id === (doc.kind === "brand" ? `${doc.id}-home` : "home"),
        ) || snapshot.documents.find((d) => d.id === "home")!;
      content = get(page.id);
    }
    return {
      document: page,
      content,
      settings: doc.kind === "settings" ? edit : get("settings"),
      navigation: doc.kind === "navigation" ? edit : get("navigation"),
      brand: doc.kind === "brand" ? edit : page.brand ? get(page.brand) : null,
      locale,
      requestedLocale: locale,
      fonts: snapshot.fonts,
      products: snapshot.documents
        .filter((d) => d.kind === "product")
        .map((d) => ({ document: d, content: get(d.id) }))
        .filter((p) => p.content.visible),
      preview: true,
    };
  }, [doc, edit, snapshot, locale]);
  const upload = async (file: File, licensed = false, slot?: string) => {
    setBusy(true);
    setError("");
    try {
      const f = new FormData();
      f.set("file", file);
      f.set("licensed", String(licensed));
      const r = await fetch("/api/uploads", { method: "POST", body: f }),
        result = await r.json();
      if (!r.ok) throw new Error(result.error);
      const rr = await fetch("/api/cms"),
        data = await rr.json();
      setSnapshot(data);
      if (slot && edit && section) {
        const media = {
          ...section.media,
          [slot]: {
            src: result.src,
            alt: section.media[slot]?.alt || "",
            fit: "contain" as const,
            x: 50,
            y: 50,
          },
        };
        setEdit({
          ...edit,
          sections: edit.sections.map((s) =>
            s.id === section.id ? { ...s, media } : s,
          ),
        });
        setDirty(true);
      }
      setMessage(`Uploaded successfully. ${(result.warnings || []).join(" ")}`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const editorVisible = ["sections", "navigation", "settings"].includes(module);
  const navButton = ([m, name, icon]: string[]) => (
    <button
      className={module === m ? "active" : ""}
      onClick={() => chooseModule(m)}
      key={m}
    >
      <span aria-hidden="true">{icon}</span>
      {name}
    </button>
  );
  return (
    <div
      className={`cms ${editorVisible ? "cms-editing" : ""} ${isAdministrator ? "cms-administrator" : "cms-content-manager"}`}
    >
      <aside className="cms-sidebar">
        <a href="/" className="cms-logo">
          G—BEVS<span>CONTENT STUDIO</span>
        </a>
        <div className="cms-nav-label">WORKSPACE</div>
        <nav>
          {modules
            .filter(
              ([m]) =>
                primaryModules.includes(m) &&
                (isAdministrator || m !== "media"),
            )
            .map(navButton)}
          {isAdministrator && (
            <details className="cms-advanced-nav">
              <summary>More options</summary>
              {modules
                .filter(
                  ([m]) =>
                    !primaryModules.includes(m) &&
                    m !== "sections" &&
                    m !== "fonts" &&
                    (m !== "users" || snapshot.user.role === "administrator") &&
                    (!["navigation", "settings"].includes(m) ||
                      snapshot.documents.some((d) => d.id === m)),
                )
                .map(navButton)}
            </details>
          )}
        </nav>
        <div className="cms-profile">
          <span className="cms-avatar">{snapshot.user.name.charAt(0)}</span>
          <div>
            <strong>{snapshot.user.name}</strong>
            <small>{label(snapshot.user.role)}</small>
          </div>
          <button
            aria-label="Sign out"
            onClick={async () => {
              if (!(await leave())) return;
              await fetch("/api/auth", { method: "DELETE" });
              window.location.assign("/admin");
            }}
          >
            ↪
          </button>
        </div>
      </aside>
      <div className="cms-main">
        <header className="cms-topbar">
          <span>
            Workspace <span className="muted">/</span>{" "}
            {modules.find((m) => m[0] === module)?.[1]}
          </span>
          <div>
            <select
              aria-label="Filter by brand"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
            >
              <option value="all">All brands</option>
              {snapshot.documents
                .filter((d) => d.kind === "brand")
                .map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
            </select>
            <a href="/" target="_blank" rel="noreferrer">
              View website ↗
            </a>
          </div>
        </header>
        <main className="cms-workspace">
          <div className="cms-page-heading">
            <div>
              <span className="cms-eyebrow">G-BEVS EDITORIAL</span>
              <h1>
                {editorVisible
                  ? doc?.name
                  : modules.find((m) => m[0] === module)?.[1]}
              </h1>
              <p>
                {editorVisible
                  ? "Choose a section in the preview, change its content, then save and publish."
                  : "Choose what to edit. Change it. Preview and publish."}
              </p>
            </div>
            {isAdministrator &&
              ["pages", "brands", "products"].includes(module) && (
                <button
                  className="cms-primary"
                  onClick={() => setModal("create")}
                >
                  + Add{" "}
                  {module === "brands"
                    ? "brand"
                    : module === "products"
                      ? "product"
                      : "page"}
                </button>
              )}
          </div>
          {error && (
            <div role="alert" className="cms-error">
              {error}
            </div>
          )}
          {message && (
            <div role="status" className="cms-success">
              {message}
            </div>
          )}
          {module === "overview" && (
            <>
              <div className="cms-start-grid">
                {[
                  [
                    "pages",
                    "Edit Website",
                    "Change a page’s words, images or design.",
                    "▤",
                  ],
                  [
                    "products",
                    "Manage Products",
                    "Choose a product and update its page.",
                    "◉",
                  ],
                  [
                    "media",
                    "Images & Fonts",
                    "Upload images and find the right font.",
                    "▧",
                  ],
                  [
                    "publishing",
                    "Publish Changes",
                    "Review saved drafts before they go live.",
                    "↗",
                  ],
                ]
                  .filter(([m]) => isAdministrator || m !== "media")
                  .map(([m, name, help, icon]) => (
                    <button
                      className="cms-start-card"
                      key={m}
                      onClick={() => chooseModule(m)}
                    >
                      <span aria-hidden="true">{icon}</span>
                      <strong>{name}</strong>
                      <small>{help}</small>
                    </button>
                  ))}
              </div>{" "}
              <div className="cms-section-title">
                <h2>Your brands</h2>
                <span>Choose a brand to start editing its homepage.</span>
              </div>
              <div className="cms-brand-grid">
                {snapshot.documents
                  .filter((d) => d.kind === "brand")
                  .sort(
                    (a, b) =>
                      ["sippy", "chillup", "milano"].indexOf(a.id) -
                      ["sippy", "chillup", "milano"].indexOf(b.id),
                  )
                  .map((b) => (
                    <button
                      className={`cms-brand-card card-${b.id}`}
                      key={b.id}
                      onClick={() =>
                        openDocument(
                          snapshot.documents.find(
                            (x) => x.brand === b.id && x.kind === "page",
                          )?.id || b.id,
                        )
                      }
                    >
                      <span className="cms-eyebrow">BRAND WORKSPACE</span>
                      <strong>{b.name}</strong>
                      <span>
                        {
                          snapshot.documents.filter(
                            (d) => d.brand === b.id && d.kind === "product",
                          ).length
                        }{" "}
                        products · 3 languages <b>↗</b>
                      </span>
                    </button>
                  ))}
              </div>
              {isAdministrator && (
                <details className="cms-dashboard-history">
                  <summary>Recent changes</summary>
                  <ActivityTable rows={snapshot.activity.slice(0, 6)} />
                </details>
              )}
            </>
          )}
          {snapshot.user.role === "administrator" &&
            ["pages", "brands", "products", "translations"].includes(
              module,
            ) && (
              <label className="cms-check cms-review-filter">
                <input
                  type="checkbox"
                  checked={needsReviewOnly}
                  onChange={(e) => setNeedsReviewOnly(e.target.checked)}
                />
                Only show content needing language review
              </label>
            )}
          {["pages", "brands", "products"].includes(module) && (
            <div className="cms-page-grid">
              {displayDocs.map((d) => {
                const en = snapshot.drafts.find(
                  (x) => x.document_id === d.id && x.locale === "en",
                );
                const hero =
                  en?.content.sections.find((s) => s.id === "hero") ||
                  en?.content.sections.find((s) => Object.keys(s.media).length);
                const artwork =
                  hero &&
                  (hero.media.product ||
                    hero.media.pack ||
                    hero.media.scene ||
                    Object.values(hero.media)[0]);
                return (
                  <article
                    className={`cms-page-card card-${d.brand || "group"}`}
                    key={d.id}
                  >
                    <button
                      className="cms-page-art"
                      onClick={() => openDocument(d.id)}
                      aria-label={`Edit ${d.name}`}
                    >
                      {artwork?.src && !/\.mp4$/i.test(artwork.src) ? (
                        <img src={artwork.src} alt="" />
                      ) : (
                        <span>{d.name.charAt(0)}</span>
                      )}
                    </button>
                    <div>
                      <small>{d.brand ? label(d.brand) : "G-Bevs"}</small>
                      <h2>{d.name}</h2>
                      <div className="cms-card-languages">
                        {locales.map((l) => {
                          const translation = snapshot.drafts.find(
                            (x) => x.document_id === d.id && x.locale === l,
                          );
                          const missing =
                            l !== "en" &&
                            (!translation ||
                              !en ||
                              translationProgress(
                                en.content,
                                translation.content,
                              ).percent === 0);
                          return (
                            <button
                              key={l}
                              onClick={() => openDocument(d.id, l)}
                              title={
                                missing
                                  ? `${localeNames[l]} text not added yet.`
                                  : `Edit ${localeNames[l]}`
                              }
                            >
                              {localeNames[l]}{" "}
                              <span aria-hidden="true">
                                {missing ? "+" : "→"}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </article>
                );
              })}
              {!displayDocs.length && (
                <p>No pages in this brand yet. Choose another brand above.</p>
              )}
            </div>
          )}
          {editorVisible && edit && doc && draft && section && (
            <>
              <div className="cms-editor-toolbar">
                <select
                  aria-label="Select page"
                  value={selected}
                  onChange={(e) => openDocument(e.target.value)}
                >
                  {siteDocuments
                    .filter(
                      (d) =>
                        isAdministrator ||
                        !["settings", "brand"].includes(d.kind),
                    )
                    .map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                </select>
                {doc.brand && (
                  <button
                    className="cms-secondary"
                    onClick={() => {
                      if (!dirty) {
                        setBrand(doc.brand!);
                        void chooseModule("products");
                      } else {
                        void leave().then((yes) => {
                          if (yes) {
                            setBrand(doc.brand!);
                            setDirty(false);
                            setModule("products");
                          }
                        });
                      }
                    }}
                  >
                    Choose product
                  </button>
                )}
                <div className="cms-language-tabs">
                  {locales.map((l) => (
                    <button
                      className={l === locale ? "active" : ""}
                      key={l}
                      onClick={() => openDocument(selected, l, module)}
                    >
                      {localeNames[l]}
                    </button>
                  ))}
                </div>
                <span
                  className={`cms-status status-${dirty ? "draft" : draft.status}`}
                >
                  {dirty ? "Unsaved changes" : draft.status}
                </span>
              </div>
              <p className="cms-editing-language">
                Editing <strong>{localeNames[locale]}</strong>.{" "}
                {locale !== "en" &&
                source &&
                translationProgress(source.content, edit).percent === 0
                  ? `${localeNames[locale]} text not added yet. Use the English hints below to add it.`
                  : "Your changes appear in the private preview."}
              </p>
              <div className="cms-editor-layout">
                <div className="cms-section-list">
                  <label>
                    Choose a section
                    <select
                      aria-label="Select section"
                      value={section.id}
                      onChange={(e) => {
                        setSectionId(e.target.value);
                        setFontTarget("section");
                      }}
                    >
                      {visibleSections.map((s, i) => (
                        <option key={s.id} value={s.id}>
                          {i + 1}. {s.name}
                          {!s.visible ? " (hidden)" : ""}
                        </option>
                      ))}
                    </select>
                  </label>
                  {isAdministrator && doc.kind === "navigation" && (
                    <button
                      className="cms-secondary"
                      onClick={() => {
                        const id = `link-${Date.now()}`;
                        update({
                          ...edit,
                          sections: [
                            ...edit.sections,
                            {
                              id,
                              name: "New navigation link",
                              fields: { label: "", href: "/" },
                              media: {},
                              layout: "links",
                              order: edit.sections.length,
                              visible: true,
                              typography: {},
                              elementTypography: {},
                            },
                          ],
                        });
                        setSectionId(id);
                      }}
                    >
                      + Add navigation link
                    </button>
                  )}
                </div>
                <section className="cms-field-panel">
                  <div className="cms-field-heading">
                    <h2>{section.name}</h2>
                  </div>
                  <div className="cms-field-tabs">
                    <span>EDIT TEXT</span>
                    <a href="#typography">Font & text style ↓</a>
                  </div>
                  {isAdministrator && section.fields.editorNote && (
                    <p className="cms-warning">
                      Editor note: {section.fields.editorNote}
                    </p>
                  )}
                  {Object.entries(section.fields)
                    .filter(
                      ([key]) =>
                        key !== "editorNote" &&
                        !technicalField(key) &&
                        (isAdministrator ||
                          doc?.brand !== "sippy" ||
                          doc?.kind !== "product" ||
                          (section.id === "hero"
                            ? key === "flavour"
                            : ["refreshment", "every-day"].includes(section.id)
                              ? key === "heading" || /^item\d+Title$/.test(key)
                              : true)),
                    )
                    .map(([key, value]) => (
                      <label key={`${section.id}-${key}`}>
                        {fieldName(key)}
                        {sourceFor(section.id, key) && (
                          <small
                            className="cms-source-label"
                            title={
                              sourceFor(section.id, key)?.source_reference || ""
                            }
                          >
                            {sourceLabel(sourceFor(section.id, key)!)}
                          </small>
                        )}
                        {doc.id === "settings" && section.id === "fonts" ? (
                          <select
                            value={value}
                            onChange={(e) =>
                              changeSection({
                                fields: {
                                  ...section.fields,
                                  [key]: e.target.value,
                                },
                              })
                            }
                          >
                            <option value="">Original design defaults</option>
                            {snapshot.fonts
                              .filter((f) =>
                                f.locales.includes(
                                  key === "dari"
                                    ? "fa-AF"
                                    : key === "pashto"
                                      ? "ps-AF"
                                      : "en",
                                ),
                              )
                              .map((f) => (
                                <option value={f.id} key={f.id}>
                                  {f.name}
                                </option>
                              ))}
                          </select>
                        ) : key === "body" ||
                          key.toLowerCase().includes("body") ||
                          value.includes("\n") ? (
                          <textarea
                            onFocus={() => setFontTarget(key)}
                            dir={locale === "en" ? "ltr" : "rtl"}
                            value={value}
                            rows={key === "body" ? 4 : 3}
                            onChange={(e) =>
                              changeSection({
                                fields: {
                                  ...section.fields,
                                  [key]: e.target.value,
                                },
                              })
                            }
                          />
                        ) : (
                          <input
                            onFocus={() => setFontTarget(key)}
                            dir={
                              /(href|url)$/i.test(key)
                                ? "ltr"
                                : locale === "en"
                                  ? "ltr"
                                  : "rtl"
                            }
                            value={value}
                            onChange={(e) =>
                              changeSection({
                                fields: {
                                  ...section.fields,
                                  [key]: e.target.value,
                                },
                              })
                            }
                          />
                        )}{" "}
                        {locale !== "en" && (
                          <small>
                            English:{" "}
                            {
                              source?.content.sections.find(
                                (s) => s.id === section.id,
                              )?.fields[key]
                            }
                          </small>
                        )}
                        {value.length > 160 && /heading|title/i.test(key) && (
                          <small className="cms-warning">
                            Long heading: review wrapping on mobile.
                          </small>
                        )}
                      </label>
                    ))}
                  <details id="typography" className="cms-typography" open>
                    <summary>Font & text style</summary>
                    <label>
                      Apply to
                      <select
                        value={fontTarget}
                        onChange={(e) => setFontTarget(e.target.value)}
                      >
                        <option value="section">This section</option>
                        <option value="page">
                          {doc.kind === "settings"
                            ? "Global default"
                            : doc.kind === "brand"
                              ? "Brand default"
                              : "Page default"}
                        </option>
                        {Object.keys(section.fields)
                          .filter(
                            (k) =>
                              k !== "editorNote" && !/(href|url)$/i.test(k),
                          )
                          .map((k) => (
                            <option key={k} value={k}>
                              {fieldName(k)} only
                            </option>
                          ))}
                      </select>
                    </label>
                    <TypeControls
                      locale={locale}
                      fonts={snapshot.fonts}
                      value={
                        fontTarget === "page"
                          ? edit.typography
                          : fontTarget === "section"
                            ? section.typography
                            : section.elementTypography[fontTarget] || {}
                      }
                      onChange={(t) =>
                        fontTarget === "page"
                          ? update({ ...edit, typography: t })
                          : fontTarget === "section"
                            ? changeSection({ typography: t })
                            : changeSection({
                                elementTypography: {
                                  ...section.elementTypography,
                                  [fontTarget]: t,
                                },
                              })
                      }
                    />
                    <p className="cms-help">
                      Fonts shown here support {localeNames[locale]}. Choose a
                      text field above to change its style, or apply a style to
                      the whole section.
                    </p>
                  </details>

                  {isAdministrator && (
                    <details className="cms-admin-settings">
                      <summary>Administrator settings</summary>
                      <p className="cms-help">
                        Images, visibility, page settings and link destinations.
                      </p>
                      <label className="cms-check">
                        <input
                          type="checkbox"
                          checked={section.visible}
                          onChange={(e) =>
                            changeSection({ visible: e.target.checked })
                          }
                        />
                        Visible
                      </label>{" "}
                      {doc.id !== "sippy-home" && (
                        <details>
                          <summary>Advanced section settings</summary>
                          <label>
                            Display order
                            <input
                              type="number"
                              min="0"
                              max="999"
                              value={section.order}
                              onChange={(e) =>
                                changeSection({ order: Number(e.target.value) })
                              }
                            />
                          </label>
                        </details>
                      )}
                      <details>
                        <summary>Advanced page settings</summary>
                        {doc.kind === "product" && (
                          <label>
                            Collection order
                            <input
                              type="number"
                              min="0"
                              max="999"
                              value={edit.order ?? doc.position}
                              onChange={(e) =>
                                update({
                                  ...edit,
                                  order: Number(e.target.value),
                                })
                              }
                            />
                          </label>
                        )}
                        <label>
                          Page title
                          <input
                            value={edit.title}
                            onChange={(e) =>
                              update({ ...edit, title: e.target.value })
                            }
                          />
                        </label>
                        <label>
                          Search description
                          <textarea
                            value={edit.description}
                            onChange={(e) =>
                              update({ ...edit, description: e.target.value })
                            }
                          />
                        </label>
                        <label className="cms-check">
                          <input
                            type="checkbox"
                            checked={edit.visible}
                            onChange={(e) =>
                              update({ ...edit, visible: e.target.checked })
                            }
                          />
                          Visible on website
                        </label>
                        <label>
                          Brand style
                          <select
                            value={edit.theme}
                            onChange={(e) =>
                              update({
                                ...edit,
                                theme: e.target.value as Content["theme"],
                              })
                            }
                          >
                            {[
                              "group",
                              "sippy",
                              "milano",
                              "chillup",
                              "neutral",
                            ].map((t) => (
                              <option key={t}>{t}</option>
                            ))}
                          </select>
                        </label>
                      </details>
                      {Object.entries(section.fields)
                        .filter(([key]) => technicalField(key))
                        .map(([key, value]) => (
                          <label key={key}>
                            {fieldName(key)}
                            <input
                              dir="ltr"
                              value={value}
                              onChange={(e) =>
                                changeSection({
                                  fields: {
                                    ...section.fields,
                                    [key]: e.target.value,
                                  },
                                })
                              }
                            />
                          </label>
                        ))}
                      {Object.entries(section.media)
                        .filter(
                          ([slot]) =>
                            !section.media.scene ||
                            !["product", "background"].includes(slot),
                        )
                        .map(([slot, m]) => {
                          const meta = snapshot.media.find(
                            (x) => x.src === m.src,
                          );
                          const original = snapshot.media.find(
                            (x) =>
                              x.src ===
                              source?.content.sections.find(
                                (s) => s.id === section.id,
                              )?.media[slot]?.src,
                          );
                          const ratioWarning =
                            meta?.width &&
                            meta?.height &&
                            original?.width &&
                            original?.height &&
                            Math.abs(
                              meta.width / meta.height -
                                original.width / original.height,
                            ) /
                              (original.width / original.height) >
                              0.2;
                          return (
                            <details
                              className="cms-media-slot"
                              key={`${section.id}-${slot}`}
                            >
                              <summary>
                                Replace Image · {label(slot)}{" "}
                                <span>
                                  {meta?.width} × {meta?.height}
                                </span>
                              </summary>
                              {meta?.kind !== "video" && (
                                <img src={m.src} alt="Selected artwork" />
                              )}
                              <label>
                                Choose an image
                                <select
                                  value={m.src}
                                  onChange={(e) =>
                                    changeSection({
                                      media: {
                                        ...section.media,
                                        [slot]: { ...m, src: e.target.value },
                                      },
                                    })
                                  }
                                >
                                  {snapshot.media
                                    .filter((x) =>
                                      meta?.kind === "video"
                                        ? x.kind === "video"
                                        : x.kind === "image",
                                    )
                                    .map((x) => (
                                      <option key={x.id} value={x.src}>
                                        {x.name}
                                      </option>
                                    ))}
                                </select>
                              </label>
                              <label>
                                Upload a replacement
                                <input
                                  type="file"
                                  accept="image/png,image/jpeg,image/webp"
                                  disabled={busy}
                                  onChange={(e) => {
                                    const f = e.target.files?.[0];
                                    if (f) void upload(f, false, slot);
                                  }}
                                />
                              </label>
                              <p className="cms-help">
                                PNG, JPEG or WebP, up to 12 MB.{" "}
                                {original?.width && original?.height
                                  ? `Recommended: ${original.width} × ${original.height} pixels, matching the original image.`
                                  : "Use a clear, large image."}{" "}
                                Check the result in Preview before saving.
                              </p>
                              {meta && meta.width && meta.width < 800 && (
                                <p className="cms-warning">
                                  Low resolution for a large image slot. You can
                                  accept it and adjust the crop, or replace it.
                                </p>
                              )}
                              {ratioWarning && (
                                <p className="cms-warning">
                                  This image has a different shape from the
                                  source slot. Choose “Show whole image” or
                                  adjust the focal point, then review each
                                  device.
                                </p>
                              )}
                              {original?.alpha && meta && !meta.alpha && (
                                <p className="cms-warning">
                                  This slot uses a transparent cutout. This
                                  replacement has an opaque background.
                                </p>
                              )}
                              <label>
                                Image description
                                <input
                                  value={m.alt}
                                  onChange={(e) =>
                                    changeSection({
                                      media: {
                                        ...section.media,
                                        [slot]: { ...m, alt: e.target.value },
                                      },
                                    })
                                  }
                                />
                              </label>
                              <details>
                                <summary>Advanced image settings</summary>
                                <label>
                                  Image fit
                                  <select
                                    value={m.fit}
                                    onChange={(e) =>
                                      changeSection({
                                        media: {
                                          ...section.media,
                                          [slot]: {
                                            ...m,
                                            fit: e.target
                                              .value as MediaSlot["fit"],
                                          },
                                        },
                                      })
                                    }
                                  >
                                    <option value="contain">
                                      Show whole image
                                    </option>
                                    <option value="cover">Fill and crop</option>
                                  </select>
                                </label>
                                {(["x", "y"] as const).map((axis) => (
                                  <label key={axis}>
                                    Focal point {axis.toUpperCase()} · {m[axis]}
                                    %
                                    <input
                                      type="range"
                                      min="0"
                                      max="100"
                                      value={m[axis]}
                                      onChange={(e) =>
                                        changeSection({
                                          media: {
                                            ...section.media,
                                            [slot]: {
                                              ...m,
                                              [axis]: Number(e.target.value),
                                            },
                                          },
                                        })
                                      }
                                    />
                                  </label>
                                ))}
                              </details>
                            </details>
                          );
                        })}
                      {!Object.keys(section.media).length &&
                        doc.id !== "sippy-home" && (
                          <button
                            className="cms-secondary"
                            onClick={() => {
                              const image = snapshot.media.find(
                                (m) => m.kind === "image",
                              );
                              if (image)
                                changeSection({
                                  media: {
                                    product: {
                                      src: image.src,
                                      alt: "",
                                      fit: "contain",
                                      x: 50,
                                      y: 50,
                                    },
                                  },
                                });
                            }}
                          >
                            + Add product image
                          </button>
                        )}
                    </details>
                  )}
                </section>
                {preview && (
                  <Preview
                    data={preview}
                    section={section.id}
                    onSelectSection={(id) => {
                      if (edit.sections.some((s) => s.id === id))
                        setSectionId(id);
                    }}
                  />
                )}
              </div>
              {snapshot.user.role === "administrator" &&
                fieldSources.some(
                  (s) => s.document_id === selected && s.locale === locale,
                ) && (
                  <details className="cms-review-report">
                    <summary>Content sources & language review</summary>
                    <p>
                      Company wording and AI drafts are prefilled for your team
                      to review. Font or image changes do not change the text
                      source.
                    </p>
                    <div className="cms-table-wrap">
                      <table>
                        <thead>
                          <tr>
                            <th>Section / text</th>
                            <th>Source</th>
                            <th>Original wording / reference</th>
                          </tr>
                        </thead>
                        <tbody>
                          {fieldSources
                            .filter(
                              (s) =>
                                s.document_id === selected &&
                                s.locale === locale,
                            )
                            .map((s) => (
                              <tr key={`${s.section_id}-${s.field}`}>
                                <td>
                                  {s.section_id === "$page"
                                    ? "Page"
                                    : edit.sections.find(
                                        (x) => x.id === s.section_id,
                                      )?.name || s.section_id}
                                  <small>{fieldName(s.field)}</small>
                                </td>
                                <td>
                                  {sourceLabel(s)}
                                  <small>
                                    {new Date(s.updated_at).toLocaleString()}
                                  </small>
                                </td>
                                <td dir="auto">
                                  {s.original_value || s.value}
                                  <small>{s.source_reference}</small>
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  </details>
                )}
              <div className="cms-savebar">
                <span>
                  {dirty ? "You have unsaved changes" : "All changes saved"}
                </span>
                <div>
                  <button
                    className="cms-secondary"
                    disabled={busy || !dirty}
                    onClick={async () => {
                      if (await leave()) {
                        setEdit(structuredClone(draft.content));
                        setDirty(false);
                      }
                    }}
                  >
                    Cancel changes
                  </button>
                  {!canPublish && (
                    <button
                      className="cms-secondary"
                      disabled={busy}
                      onClick={() => save("review")}
                    >
                      Send for review
                    </button>
                  )}
                  <button
                    className="cms-secondary"
                    onClick={() =>
                      document
                        .querySelector(".cms-preview")
                        ?.scrollIntoView({ behavior: "smooth", block: "start" })
                    }
                  >
                    Preview
                  </button>
                  <button
                    className="cms-secondary"
                    disabled={busy || !dirty}
                    onClick={() => save()}
                  >
                    Save Draft
                  </button>
                  <button
                    className="cms-primary"
                    disabled={busy || dirty || !canPublish}
                    title={
                      dirty
                        ? "Save your draft first"
                        : !canPublish
                          ? "Publisher permission required"
                          : ""
                    }
                    onClick={() =>
                      setPublishPrompt({
                        id: selected,
                        locale,
                        version: draft.version,
                      })
                    }
                  >
                    {busy ? "Working…" : "Publish"}
                  </button>
                </div>
              </div>
            </>
          )}
          {module === "translations" && (
            <div className="cms-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Content</th>
                    {locales.map((l) => (
                      <th key={l}>{localeNames[l]}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {displayDocs.map((d) => {
                    const en = snapshot.drafts.find(
                      (x) => x.document_id === d.id && x.locale === "en",
                    )!;
                    return (
                      <tr key={d.id}>
                        <td>{d.name}</td>
                        {locales.map((l) => {
                          const t = snapshot.drafts.find(
                            (x) => x.document_id === d.id && x.locale === l,
                          )!;
                          const p = translationProgress(en.content, t.content);
                          return (
                            <td key={l}>
                              <button
                                className="translation-cell"
                                onClick={() => openDocument(d.id, l)}
                              >
                                <strong>
                                  {t.status === "published"
                                    ? "Published"
                                    : p.percent === 0
                                      ? "Translation required"
                                      : `${p.percent}% complete`}
                                </strong>
                                <progress max="100" value={p.percent} />
                                <small>
                                  {p.done} of {p.total} text fields
                                </small>
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          {["media", "fonts"].includes(module) && (
            <>
              <div className="cms-library-tabs">
                <button
                  className={module === "media" ? "active" : ""}
                  onClick={() => chooseModule("media")}
                >
                  Images
                </button>
                <button
                  className={module === "fonts" ? "active" : ""}
                  onClick={() => chooseModule("fonts")}
                >
                  Fonts
                </button>
              </div>
              <form
                className="cms-upload-box"
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = new FormData(e.currentTarget),
                    file = f.get("file");
                  if (file instanceof File)
                    void upload(file, f.get("licensed") === "on");
                }}
              >
                <div>
                  <h2>
                    {module === "fonts" ? "Upload a font" : "Upload an image"}
                  </h2>
                  <p>
                    {module === "fonts"
                      ? "WOFF2 · character coverage checked for English, Dari, and Pashto."
                      : "PNG, JPEG, WebP · 12 MB maximum · originals remain protected."}
                  </p>
                </div>
                <input
                  type="file"
                  name="file"
                  required
                  accept={
                    module === "fonts"
                      ? ".woff2"
                      : "image/png,image/jpeg,image/webp"
                  }
                />
                {module === "fonts" && (
                  <label className="cms-check">
                    <input type="checkbox" name="licensed" required />I have a
                    license to use this font on the website.
                  </label>
                )}
                <button className="cms-primary" disabled={busy}>
                  Upload {module === "fonts" ? "font" : "image"}
                </button>
              </form>
              {usage && <div className="cms-success">{usage}</div>}
              <div
                className={
                  module === "fonts" ? "cms-font-grid" : "cms-media-grid"
                }
              >
                {snapshot.media
                  .filter((m) =>
                    module === "fonts" ? m.kind === "font" : m.kind !== "font",
                  )
                  .map((m) => (
                    <article className="cms-library-card" key={m.id}>
                      {m.kind === "font" ? (
                        <>
                          <style>
                            {m.src.startsWith("/media/")
                              ? `@font-face{font-family:"${m.metadata.family}";src:url("${m.src}")}`
                              : ""}
                          </style>
                          <div
                            className="font-sample"
                            style={{ fontFamily: m.metadata.family }}
                          >
                            {m.metadata.locales.includes("en")
                              ? "Aa Bb Cc"
                              : "پښتو · دری"}
                          </div>
                          <h3>{m.name}</h3>
                          <p>
                            {m.metadata.locales
                              .map((l) => localeNames[l])
                              .join(" · ")}
                          </p>
                        </>
                      ) : (
                        <>
                          {m.kind === "video" ? (
                            <video src={m.src} muted controls />
                          ) : (
                            <img src={m.src} alt={m.name} />
                          )}
                          <h3>{m.name}</h3>
                          <p>
                            {m.width} × {m.height} ·{" "}
                            {Math.round(m.bytes / 1024)} KB
                            {m.alpha ? " · Transparent" : ""}
                          </p>
                        </>
                      )}
                      <div className="cms-library-actions">
                        <button
                          onClick={async () => {
                            const r = await fetch(
                                `/api/uploads?src=${encodeURIComponent(m.src)}`,
                              ),
                              x = await r.json();
                            setUsage(
                              x.usage?.length
                                ? `Used in: ${x.usage.map((v: { name: string; locale: string }) => `${v.name} (${v.locale})`).join(", ")}`
                                : "No recorded page or revision uses this asset.",
                            );
                          }}
                        >
                          View usage
                        </button>
                        {m.src.startsWith("/media/") &&
                          snapshot.user.role === "administrator" && (
                            <button
                              onClick={() =>
                                perform(async () => {
                                  const r = await fetch("/api/uploads", {
                                    method: "DELETE",
                                    headers: {
                                      "Content-Type": "application/json",
                                    },
                                    body: JSON.stringify({ id: m.id }),
                                  });
                                  const x = await r.json();
                                  if (!r.ok) throw new Error(x.error);
                                }, "Unused asset removed from the library. File retained for recovery.")
                              }
                            >
                              Remove unused
                            </button>
                          )}
                      </div>
                    </article>
                  ))}
              </div>
            </>
          )}
          {module === "publishing" && (
            <div className="cms-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Content</th>
                    <th>Language</th>
                    <th>Status</th>
                    <th>Last saved</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {snapshot.drafts
                    .filter(
                      (d) =>
                        brand === "all" ||
                        snapshot.documents.find((x) => x.id === d.document_id)
                          ?.brand === brand,
                    )
                    .map((d) => (
                      <tr key={`${d.document_id}-${d.locale}`}>
                        <td>
                          {
                            snapshot.documents.find(
                              (x) => x.id === d.document_id,
                            )?.name
                          }
                        </td>
                        <td>{localeNames[d.locale]}</td>
                        <td>
                          <span className={`cms-status status-${d.status}`}>
                            {d.status}
                          </span>
                        </td>
                        <td>{new Date(d.updated_at).toLocaleString()}</td>
                        <td>
                          <div className="cms-row-actions">
                            <button
                              onClick={() =>
                                openDocument(d.document_id, d.locale)
                              }
                            >
                              Review
                            </button>
                            {permitted(
                              snapshot.user,
                              snapshot.documents.find(
                                (x) => x.id === d.document_id,
                              )!,
                              "publish",
                            ) && (
                              <>
                                <button
                                  disabled={busy}
                                  onClick={() =>
                                    setPublishPrompt({
                                      id: d.document_id,
                                      locale: d.locale,
                                      version: d.version,
                                    })
                                  }
                                >
                                  Publish
                                </button>
                                {isAdministrator &&
                                  d.published_id &&
                                  !["home", "navigation", "settings"].includes(
                                    d.document_id,
                                  ) && (
                                    <button
                                      disabled={busy}
                                      onClick={() =>
                                        perform(
                                          () =>
                                            api("archive", {
                                              id: d.document_id,
                                              locale: d.locale,
                                              version: d.version,
                                            }),
                                          "Edition archived. Revisions are retained.",
                                        )
                                      }
                                    >
                                      Archive
                                    </button>
                                  )}
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}
          {module === "revisions" && (
            <>
              <div className="cms-editor-toolbar">
                <select
                  aria-label="Revision page"
                  value={selected}
                  onChange={(e) => setSelected(e.target.value)}
                >
                  {snapshot.documents.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Revision language"
                  value={locale}
                  onChange={(e) => setLocale(e.target.value as Locale)}
                >
                  {locales.map((l) => (
                    <option key={l} value={l}>
                      {localeNames[l]}
                    </option>
                  ))}
                </select>
              </div>
              <p className="cms-help">
                Restore copies a historical revision into a new draft. Review
                and publish it to roll back the public site.
              </p>
              <div className="cms-table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Saved</th>
                      <th>Action</th>
                      <th>By</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {snapshot.revisions
                      .filter(
                        (r) =>
                          r.document_id === selected && r.locale === locale,
                      )
                      .map((r) => (
                        <tr key={r.id}>
                          <td>{new Date(r.created_at).toLocaleString()}</td>
                          <td>{r.action}</td>
                          <td>{r.actor || "Reference seed"}</td>
                          <td>
                            <button
                              className="cms-text-button"
                              disabled={busy}
                              onClick={() =>
                                perform(
                                  () =>
                                    api("restore", {
                                      id: selected,
                                      locale,
                                      revision: r.id,
                                      version: draft?.version,
                                    }),
                                  "Revision restored as a draft. Review before publishing.",
                                )
                              }
                            >
                              Restore as draft ↶
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
          {module === "activity" && <ActivityTable rows={snapshot.activity} />}
          {module === "users" && (
            <>
              <div className="cms-section-title">
                <p>
                  Editors save drafts. Publishers approve content.
                  Administrators manage access.
                </p>
                <button
                  className="cms-primary"
                  onClick={() => {
                    setEditUser(null);
                    setModal("user");
                  }}
                >
                  + Add user
                </button>
              </div>
              <div className="cms-table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Role</th>
                      <th>Brand access</th>
                      <th>Status</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {snapshot.users.map((u) => (
                      <tr key={u.id}>
                        <td>
                          <strong>{u.name}</strong>
                          <small>{u.email}</small>
                        </td>
                        <td>{label(u.role)}</td>
                        <td>{u.brands.join(", ") || "All brands"}</td>
                        <td>{u.active ? "Active" : "Disabled"}</td>
                        <td>
                          <button
                            className="cms-text-button"
                            onClick={() => {
                              setEditUser(u);
                              setModal("user");
                            }}
                          >
                            Edit →
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </main>
      </div>
      {modal && (
        <div className="cms-modal-backdrop">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            className="cms-modal"
          >
            <button
              className="cms-modal-close"
              aria-label="Close dialog"
              onClick={() => setModal(null)}
            >
              ×
            </button>
            <h2 id="modal-title">
              {modal === "create"
                ? `Add ${module === "brands" ? "brand" : module === "products" ? "product" : "page"}`
                : editUser
                  ? "Edit user"
                  : "Add user"}
            </h2>
            {modal === "create" ? (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const f = new FormData(e.currentTarget);
                  await perform(async () => {
                    const r = await api("create", {
                      data: {
                        name: f.get("name"),
                        slug: f.get("slug"),
                        kind:
                          module === "brands"
                            ? "brand"
                            : module === "products"
                              ? "product"
                              : "page",
                        brand: f.get("brand") || null,
                      },
                    });
                    setSelected(r.document.id);
                    setModal(null);
                    setModule("sections");
                  }, "Content created as an unpublished draft.");
                }}
              >
                <label>
                  Name
                  <input name="name" required maxLength={120} />
                </label>
                <label>
                  URL path
                  <input
                    name="slug"
                    required
                    pattern="[a-z0-9]+([/-][a-z0-9]+)*"
                    placeholder="products/new-product"
                  />
                  <small>
                    Lowercase letters, numbers, slashes and hyphens.
                  </small>
                </label>
                {module !== "brands" && (
                  <label>
                    Brand
                    <select
                      name="brand"
                      defaultValue={brand === "all" ? "" : brand}
                    >
                      <option value="">Website</option>
                      {snapshot.documents
                        .filter((d) => d.kind === "brand")
                        .map((d) => (
                          <option value={d.id} key={d.id}>
                            {d.name}
                          </option>
                        ))}
                    </select>
                  </label>
                )}
                <button className="cms-primary" disabled={busy}>
                  Create draft
                </button>
              </form>
            ) : (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const f = new FormData(e.currentTarget);
                  await perform(async () => {
                    await api("user", {
                      data: {
                        id: editUser?.id,
                        name: f.get("name"),
                        email: f.get("email"),
                        role: f.get("role"),
                        brands: f.getAll("brands"),
                        active: f.get("active") === "on",
                        password: f.get("password") || undefined,
                      },
                    });
                    setModal(null);
                  }, "User saved. Existing sessions for this user were revoked.");
                }}
              >
                <label>
                  Name
                  <input name="name" defaultValue={editUser?.name} required />
                </label>
                <label>
                  Email
                  <input
                    type="email"
                    name="email"
                    defaultValue={editUser?.email}
                    required
                  />
                </label>
                <label>
                  {editUser ? "New password (optional)" : "Password"}
                  <input
                    type="password"
                    name="password"
                    minLength={12}
                    required={!editUser}
                    autoComplete="new-password"
                  />
                </label>
                <label>
                  Role
                  <select name="role" defaultValue={editUser?.role || "editor"}>
                    <option value="editor">Content editor</option>
                    <option value="publisher">Publisher</option>
                    <option value="administrator">Administrator</option>
                  </select>
                </label>
                <fieldset>
                  <legend>Brand access (none selected means all)</legend>
                  {snapshot.documents
                    .filter((d) => d.kind === "brand")
                    .map((d) => (
                      <label className="cms-check" key={d.id}>
                        <input
                          name="brands"
                          value={d.id}
                          type="checkbox"
                          defaultChecked={editUser?.brands.includes(d.id)}
                        />
                        {d.name}
                      </label>
                    ))}
                </fieldset>
                <label className="cms-check">
                  <input
                    type="checkbox"
                    name="active"
                    defaultChecked={editUser?.active ?? true}
                  />
                  Active
                </label>
                <button className="cms-primary" disabled={busy}>
                  Save user
                </button>
              </form>
            )}
            {error && (
              <p className="cms-error" role="alert">
                {error}
              </p>
            )}
          </section>
        </div>
      )}
      {publishPrompt && (
        <PublishDialog
          name={
            snapshot.documents.find((d) => d.id === publishPrompt.id)?.name ||
            "this page"
          }
          language={localeNames[publishPrompt.locale]}
          onAnswer={(confirmed) => {
            const target = publishPrompt;
            setPublishPrompt(null);
            if (confirmed)
              void perform(
                () => api("publish", target),
                "Published. Your changes are now on the website.",
              );
          }}
        />
      )}
      {discardPrompt && (
        <DiscardDialog
          onAnswer={(answer) => {
            discardPrompt(answer);
            setDiscardPrompt(null);
          }}
        />
      )}
    </div>
  );
}
function PublishDialog({
  name,
  language,
  onAnswer,
}: {
  name: string;
  language: string;
  onAnswer: (answer: boolean) => void;
}) {
  const cancel = useRef<HTMLButtonElement>(null);
  const previous = useRef<HTMLElement | null>(null);
  useEffect(() => {
    previous.current = document.activeElement as HTMLElement;
    cancel.current?.focus();
    return () => previous.current?.focus();
  }, []);
  return (
    <div className="cms-modal-backdrop">
      <section
        className="cms-modal"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="publish-title"
        onKeyDown={(e) => {
          if (e.key === "Escape") onAnswer(false);
          if (e.key === "Tab") {
            e.preventDefault();
            const buttons = e.currentTarget.querySelectorAll("button");
            (document.activeElement === buttons[0]
              ? buttons[1]
              : buttons[0]
            ).focus();
          }
        }}
      >
        <h2 id="publish-title">Publish these changes?</h2>
        <p>
          <strong>
            {name} · {language}
          </strong>
        </p>
        <p>
          Everyone visiting this page will see the saved draft. Check the
          preview before continuing.
        </p>
        <div className="cms-form-grid">
          <button
            ref={cancel}
            className="cms-secondary"
            onClick={() => onAnswer(false)}
          >
            Keep editing
          </button>
          <button className="cms-primary" onClick={() => onAnswer(true)}>
            Publish now
          </button>
        </div>
      </section>
    </div>
  );
}
function DiscardDialog({ onAnswer }: { onAnswer: (answer: boolean) => void }) {
  const cancel = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    cancel.current?.focus();
  }, []);
  return (
    <div className="cms-modal-backdrop">
      <section
        className="cms-modal"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="discard-title"
        onKeyDown={(e) => {
          if (e.key === "Escape") onAnswer(false);
          if (e.key === "Tab") {
            e.preventDefault();
            const buttons = e.currentTarget.querySelectorAll("button");
            (document.activeElement === buttons[0]
              ? buttons[1]
              : buttons[0]
            ).focus();
          }
        }}
      >
        <h2 id="discard-title">Discard unsaved changes?</h2>
        <p>Your saved draft and published website will stay unchanged.</p>
        <div className="cms-form-grid">
          <button
            ref={cancel}
            className="cms-secondary"
            onClick={() => onAnswer(false)}
          >
            Keep editing
          </button>
          <button className="cms-primary" onClick={() => onAnswer(true)}>
            Discard changes
          </button>
        </div>
      </section>
    </div>
  );
}
function ActivityTable({ rows }: { rows: Activity[] }) {
  return (
    <div className="cms-table-wrap">
      <table>
        <thead>
          <tr>
            <th>Action</th>
            <th>By</th>
            <th>Content</th>
            <th>When</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td>{label(r.action)}</td>
              <td>{r.actor || "System"}</td>
              <td>
                {r.document_id || "Workspace"}
                {r.locale && ` · ${localeNames[r.locale as Locale]}`}
              </td>
              <td>{new Date(r.created_at).toLocaleString()}</td>
            </tr>
          ))}
          {!rows.length && (
            <tr>
              <td colSpan={4}>
                Activity will appear as your team saves and publishes content.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
