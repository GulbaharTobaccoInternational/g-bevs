"use client";
import { useState, useEffect, useRef } from "react";
import { api as workspaceApi, logout, words } from "./WorkflowBar";
import type { Review, Management, comparison } from "@/lib/cms/visual-service";
import { publicPath, localeNames, type Typography } from "@/lib/cms/model";
import { activeDocument } from "@/lib/site-mode";
import { sippyProductOrder } from "@/lib/sippy-catalog";
const api = (body?: unknown, query?: string) =>
  workspaceApi(body, query, "review");
type Changes = Awaited<ReturnType<typeof comparison>>;
type Field = Review["changes"][number];
function path(c: Field) {
  const slug =
    c.id === "sippy-home"
      ? "sippy-home-english"
      : sippyProductOrder.includes(c.id)
        ? "products/" + c.id
        : c.id.replace(/-home$/, "");
  return publicPath({ slug }, c.locale);
}
const date = (v: string) =>
  new Date(v).toISOString().slice(0, 16).replace("T", " ") + " UTC";
function delta(a: string, b: string) {
  let start = 0,
    end = 0;
  while (start < a.length && a[start] === b[start]) start++;
  while (
    end < Math.min(a.length, b.length) - start &&
    a[a.length - 1 - end] === b[b.length - 1 - end]
  )
    end++;
  return (
    <>
      {a.slice(0, start)}
      <mark>{a.slice(start, a.length - end)}</mark>
      {a.slice(a.length - end)}
    </>
  );
}
function styleDiff(a: Typography, b: Typography) {
  return (Object.keys({ ...a, ...b }) as (keyof Typography)[])
    .filter((k) => a[k] !== b[k])
    .map((k) => (
      <small key={k}>
        {k} · {a[k] ?? "Default"}
      </small>
    ));
}
function summary(r: Review) {
  return [
    ...new Set(
      r.changes.map(
        (c) =>
          (c.brand && !c.page.toLowerCase().includes(c.brand.toLowerCase())
            ? c.brand.toUpperCase() + " / "
            : "") +
          c.page +
          " · " +
          localeNames[c.locale],
      ),
    ),
  ].join(" / ");
}
export function ReviewRoom({
  initial,
  requested,
}: {
  initial: Review[];
  requested?: string;
}) {
  const rejectDialog = useRef<HTMLDialogElement>(null);
  const start = initial.find((r) => r.id === requested);
  const [requests, setRequests] = useState(initial),
    [tab, setTab] = useState(
      start && start.status !== "pending" ? "Decisions" : "Pending",
    ),
    [id, select] = useState(start?.id ?? ""),
    [current, setCurrent] = useState<Changes>([]),
    [comment, setComment] = useState(""),
    [busy, setBusy] = useState(false),
    [error, fail] = useState(""),
    [message, tell] = useState(""),
    [filter, search] = useState("");
  const [admin, setAdmin] = useState<Management>({ history: [] });
  const record = requests.find((r) => r.id === id);
  const pending = requests.filter((r) => r.status === "pending");
  const latest = useRef(0);
  async function refresh() {
    const seq = ++latest.current;
    const [r, history, compared] = await Promise.all([
      api(),
      tab === "History" ? api(undefined, "?management") : null,
      id ? api(undefined, "?compare=" + id) : null,
    ]);
    if (seq !== latest.current) return;
    setRequests(r.requests);
    if (history) setAdmin(history);
    if (compared) setCurrent(compared);
  }
  useEffect(() => {
    const run = () => refresh().catch((e) => fail(e.message));
    run();
    const timer = setInterval(run, 20000);
    return () => clearInterval(timer);
  }, [tab, id]);
  function go(t: string, next = "") {
    if (busy) return;
    ++latest.current;
    const url = new URL(location.href);
    if (next) url.searchParams.set("request", next);
    else url.searchParams.delete("request");
    history.replaceState(null, "", url);
    setTab(t);
    select(next);
    setCurrent([]);
    setComment("");
    fail("");
    tell("");

    search("");
  }
  async function act(body: Record<string, unknown>, notice: string) {
    if (busy) return;
    setBusy(true);
    fail("");

    tell("");
    try {
      await api(body);
      rejectDialog.current?.close();
      await refresh();
      tell(notice);
    } catch (e) {
      fail((e as Error).message);
      void refresh().catch(() => {});
    } finally {
      setBusy(false);
    }
  }
  const conflict =
    record &&
    record.status === "pending" &&
    record.changes.some(
      (c) =>
        !current.some(
          (x) =>
            x.id === c.id && x.locale === c.locale && x.revision === c.revision,
        ),
    );
  const items =
    tab === "Pending"
      ? pending
      : requests.filter((r) => r.status !== "pending");
  return (
    <main className="rr">
      <header>
        <strong>
          G–BEVS <span> / GTI</span>
        </strong>
        <nav>
          <a href="/">Website ↗</a>
          <button onClick={() => logout("review")}>Sign out</button>
        </nav>
      </header>
      <section>
        <p className="rr-kicker">Gulbahar Tobacco International</p>
        <h1>Content approvals</h1>
        <nav className="rr-tabs">
          {["Pending", "Decisions", "History"].map((t) => (
            <button key={t} aria-pressed={tab === t} onClick={() => go(t)}>
              {t}
              {t === "Pending" && <b aria-live="polite">{pending.length}</b>}
            </button>
          ))}
        </nav>
        {error && (
          <p className="rr-warn" role="alert">
            {error}
          </p>
        )}
        {message && (
          <p className="rr-ok" role="status">
            {message}
          </p>
        )}
        {record ? (
          <div className="rr-card">
            <button onClick={() => go(tab)}>← Back</button>
            <h2>{summary(record)}</h2>
            <p>
              {record.submitter} · {date(record.created)} ·{" "}
              {words.en[record.status]}
            </p>
            {record.parent && (
              <button onClick={() => go("Decisions", record.parent!)}>
                Earlier request
              </button>
            )}
            {conflict && current.length > 0 && (
              <p className="rr-warn">
                This page has changed since submission. Reject the proposal and
                ask GGT to check the latest version.
              </p>
            )}
            {record.changes.map((c, i) => {
              const page = current.find(
                (x) => x.id === c.id && x.locale === c.locale,
              );
              const currentField = page?.values.find(
                (x) => x?.section === c.section && x.field === c.field,
              );
              const live = record.status === "pending" ? currentField : null;
              const previous = live?.value ?? c.previous,
                style = live?.typography ?? c.previousStyle;
              return (
                <article key={i}>
                  <div className="rr-meta">
                    <b>
                      {c.brand} / {c.page} · {localeNames[c.locale]}
                    </b>
                    <a
                      target="_blank"
                      rel="noreferrer"
                      href={"/admin?review=" + id + "&path=" + path(c)}
                    >
                      Preview proposal ↗
                    </a>
                  </div>
                  <small>
                    {c.section} · {c.field}
                  </small>
                  <div className="rr-pair">
                    <div>
                      <strong>
                        {record.status === "pending"
                          ? "Current published content"
                          : "Published at submission"}
                      </strong>
                      <p dir={c.locale === "en" ? "ltr" : "rtl"}>
                        {delta(previous, c.value)}
                      </p>
                      {styleDiff(style, c.typography)}
                    </div>
                    <div>
                      <strong>Proposed content</strong>
                      <p dir={c.locale === "en" ? "ltr" : "rtl"}>
                        {delta(c.value, previous)}
                      </p>
                      {styleDiff(c.typography, style)}
                    </div>
                  </div>
                  {record.status === "pending" &&
                    page &&
                    page.revision !== c.revision && (
                      <details>
                        <summary>Original at submission</summary>
                        <p dir="auto">{c.previous}</p>
                        {styleDiff(c.previousStyle, c.typography)}
                      </details>
                    )}
                </article>
              );
            })}
            {record.status === "pending" ? (
              <>
                <nav className="rr-actions">
                  <button
                    className="rr-primary"
                    disabled={busy || !!conflict}
                    onClick={() =>
                      act(
                        {
                          op: "decide",
                          data: { id, status: "approved", comment: "" },
                        },
                        "Approved and published.",
                      )
                    }
                  >
                    {busy ? "Please wait…" : "Approve and Publish"}
                  </button>
                  <button
                    className="rr-danger"
                    disabled={busy}
                    onClick={() => {
                      fail("");
                      rejectDialog.current?.showModal();
                    }}
                  >
                    Reject
                  </button>
                </nav>
                <dialog
                  className="rr-reject"
                  ref={rejectDialog}
                  aria-labelledby="reject-title"
                  onCancel={(e) => {
                    if (busy) e.preventDefault();
                  }}
                >
                  <h2 id="reject-title">Reject changes</h2>
                  <p>GGT will receive your reason and can revise this draft.</p>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (comment.trim())
                        void act(
                          {
                            op: "decide",
                            data: { id, status: "rejected", comment },
                          },
                          "Rejected. The draft is available for correction.",
                        );
                    }}
                  >
                    <label>
                      Reason for rejection
                      <textarea
                        autoFocus
                        required
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        maxLength={2000}
                        placeholder="What should the team change?"
                      />
                    </label>
                    {error && <p role="alert">{error}</p>}
                    <nav>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => {
                          rejectDialog.current?.close();
                          setComment("");
                          fail("");
                        }}
                      >
                        Cancel
                      </button>
                      <button
                        className="rr-danger"
                        type="submit"
                        disabled={!comment.trim() || busy}
                      >
                        Reject changes
                      </button>
                    </nav>
                  </form>
                </dialog>
              </>
            ) : (
              <aside>
                {record.reviewer} · {date(record.decided!)}
                <p>{record.comment}</p>
              </aside>
            )}
          </div>
        ) : tab === "History" ? (
          <div className="rr-card">
            <input
              placeholder="Filter by page, language, editor or action"
              aria-label="Filter history"
              value={filter}
              onChange={(e) => search(e.target.value)}
            />
            {admin.history
              .filter((r) =>
                [r.page, r.locale, r.action, r.actor, localeNames[r.locale]]
                  .join(" ")
                  .toLowerCase()
                  .includes(filter.toLowerCase()),
              )
              .map((r) => (
                <article key={r.id} className="rr-meta">
                  <div>
                    <b>
                      {r.page} · {localeNames[r.locale]}
                    </b>
                    <p>
                      {r.action} · {r.actor || "System"} · {date(r.created_at)}{" "}
                      {r.id === r.current ? "· Live" : ""}
                    </p>
                  </div>
                  <nav>
                    {(r.document_id === "home" ||
                      activeDocument(r.document_id)) &&
                      r.current && (
                        <>
                          <a
                            href={
                              "/admin?revision=" +
                              encodeURIComponent(r.id) +
                              "&path=" +
                              publicPath(r, r.locale)
                            }
                            target="_blank"
                            rel="noreferrer"
                          >
                            View ↗
                          </a>
                          {r.published && r.current && r.current !== r.id && (
                            <button
                              disabled={busy}
                              onClick={() => {
                                if (
                                  confirm(
                                    "Restore editable text and typography for " +
                                      r.page +
                                      " (" +
                                      r.locale +
                                      ") from " +
                                      date(r.created_at) +
                                      "? This creates a new live revision.",
                                  )
                                )
                                  void act(
                                    {
                                      op: "rollback",
                                      id: r.id,
                                      expected: r.current,
                                    },
                                    "Previous copy restored as a new publication.",
                                  );
                              }}
                            >
                              Restore
                            </button>
                          )}
                        </>
                      )}
                  </nav>
                </article>
              ))}
          </div>
        ) : (
          <>
            {!items.length && (
              <div className="rr-card">
                <h2>
                  {tab === "Pending"
                    ? "No requests waiting"
                    : "No decisions yet"}
                </h2>
                <p>
                  Submitted changes and review updates appear here
                  automatically.
                </p>
              </div>
            )}
            {items.map((r) => (
              <button
                className="rr-card rr-row"
                key={r.id}
                onClick={() => go(tab, r.id)}
              >
                <span>
                  <strong>{summary(r)}</strong>
                  <small>
                    {r.submitter} · {date(r.created)} · {r.changes.length}{" "}
                    {r.changes.length === 1 ? "change" : "changes"}
                  </small>
                </span>
                <b>{words.en[r.status]} →</b>
              </button>
            ))}
          </>
        )}
      </section>
    </main>
  );
}
