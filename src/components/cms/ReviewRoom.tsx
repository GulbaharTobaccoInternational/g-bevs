"use client";
import { useState, useEffect } from "react";
import { api, logout, words } from "./WorkflowBar";
import type { Review, Management, comparison } from "@/lib/cms/visual-service";
import { publicPath, localeNames, type Typography } from "@/lib/cms/model";
import { activeDocument } from "@/lib/site-mode";
import { sippyProductOrder } from "@/lib/sippy-catalog";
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
  new Date(v).toLocaleString("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  });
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
  name,
}: {
  initial: Review[];
  name: string;
}) {
  const [requests, setRequests] = useState(initial),
    [tab, setTab] = useState("Pending"),
    [id, select] = useState(""),
    [current, setCurrent] = useState<Changes>([]),
    [comment, setComment] = useState(""),
    [busy, setBusy] = useState(false),
    [error, fail] = useState(""),
    [message, tell] = useState(""),
    [invite, link] = useState(""),
    [filter, search] = useState("");
  const [revision, inspect] = useState<{ id: string; details: string } | null>(
    null,
  );
  const [admin, setAdmin] = useState<Management>({ people: [], history: [] });
  const record = requests.find((r) => r.id === id);
  const pending = requests.filter((r) => r.status === "pending");
  async function refresh() {
    const r = await api();
    setRequests(r.requests);
    if (tab === "Accounts" || tab === "History")
      setAdmin(await api(undefined, "?management"));
    if (id) setCurrent(await api(undefined, "?compare=" + id));
  }
  useEffect(() => {
    const run = () => refresh().catch((e) => fail(e.message));
    run();
    const timer = setInterval(run, 20000);
    return () => clearInterval(timer);
  }, [tab, id]);
  function go(t: string, next = "") {
    setTab(t);
    select(next);
    setCurrent([]);
    setComment("");
    fail("");
    tell("");
    link("");
    search("");
    inspect(null);
  }
  async function act(body: Record<string, unknown>, notice: string) {
    if (busy) return;
    setBusy(true);
    fail("");
    link("");
    tell("");
    try {
      const result = await api(body);
      if (result.token)
        link(location.origin + "/admin#activate=" + result.token);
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
          <span>{name}</span>
          <a href="/admin">Open editor ↗</a>
          <button onClick={logout}>Sign out</button>
        </nav>
      </header>
      <section>
        <p className="rr-kicker">Gulbahar Tobacco International</p>
        <h1>Content approvals</h1>
        <nav className="rr-tabs">
          {["Pending", "Decisions", "History", "Accounts"].map((t) => (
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
                Published content has changed. Return this request for review
                against the latest version before approval.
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
                <label>
                  Reviewer comments
                  <textarea
                    value={comment}
                    maxLength={2000}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Include feedback when returning or rejecting a request."
                  />
                </label>
                <nav>
                  {(["approved", "returned", "rejected"] as const).map(
                    (status, i) => (
                      <button
                        key={status}
                        disabled={
                          busy || (i === 0 ? !!conflict : !comment.trim())
                        }
                        className={["rr-primary", "", "rr-danger"][i]}
                        onClick={() =>
                          act(
                            { op: "decide", data: { id, status, comment } },
                            words.en[status],
                          )
                        }
                      >
                        {["Approve & Publish", "Request Changes", "Reject"][i]}
                      </button>
                    ),
                  )}
                </nav>
              </>
            ) : (
              <aside>
                {record.reviewer} · {date(record.decided!)}
                <p>{record.comment}</p>
              </aside>
            )}
          </div>
        ) : tab === "Accounts" ? (
          <>
            <div className="rr-card">
              <h2>Invite a Mahal admin</h2>
              <p>
                Access is limited to editing and submitting proposals. The
                activation link expires in 24 hours.
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const data = Object.fromEntries(
                    new FormData(e.currentTarget),
                  );
                  void act({ op: "invite", data }, "Invitation ready.");
                  e.currentTarget.reset();
                }}
              >
                <input
                  required
                  name="name"
                  aria-label="Name"
                  placeholder="Full name"
                  minLength={2}
                />
                <input
                  required
                  name="email"
                  aria-label="Email"
                  placeholder="Work email"
                  type="email"
                />
                <button className="rr-primary" disabled={busy}>
                  Create invitation
                </button>
              </form>
              {invite && (
                <label>
                  Share privately with the intended user only
                  <input
                    aria-label="Activation link"
                    readOnly
                    value={invite}
                    onFocus={(e) => e.target.select()}
                  />
                </label>
              )}
            </div>
            {admin.people.map((p) => (
              <div key={p.id} className="rr-card rr-meta">
                <div>
                  <b>{p.name}</b>
                  <p>
                    {p.email} ·{" "}
                    {p.revoked
                      ? "Revoked"
                      : p.invited
                        ? "Invited"
                        : p.active
                          ? "Active"
                          : "Suspended"}
                  </p>
                </div>
                {!p.revoked && (
                  <nav>
                    {[
                      p.active || p.invited ? "suspend" : "resume",
                      "reissue",
                      "revoke",
                    ].map((op) => (
                      <button
                        className={op === "revoke" ? "rr-danger" : ""}
                        key={op}
                        disabled={busy}
                        onClick={() => {
                          if (
                            confirm(
                              (
                                {
                                  reissue:
                                    "Invalidate current access and create a private activation link for ",
                                  suspend: "End all sessions and suspend ",
                                  resume: "Restore access for ",
                                  revoke: "Permanently revoke access for ",
                                } as Record<string, string>
                              )[op] +
                                p.email +
                                "?",
                            )
                          )
                            void act({ op, data: p.id }, "Account updated.");
                        }}
                      >
                        {op === "reissue"
                          ? "New invitation"
                          : op[0].toUpperCase() + op.slice(1)}
                      </button>
                    ))}
                  </nav>
                )}
              </div>
            ))}
          </>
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
                    <button
                      onClick={async () => {
                        if (revision?.id === r.id) {
                          inspect(null);
                          return;
                        }
                        try {
                          const item = await api(
                            undefined,
                            "?revision=" + encodeURIComponent(r.id),
                          );
                          inspect({
                            id: r.id,
                            details: JSON.stringify(item.content, null, 2),
                          });
                        } catch (e) {
                          fail((e as Error).message);
                        }
                      }}
                    >
                      {revision?.id === r.id ? "Close record" : "Full record"}
                    </button>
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
                  {revision?.id === r.id && <pre>{revision.details}</pre>}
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
