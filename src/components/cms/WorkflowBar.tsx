"use client";
import { useEffect, useRef, useState } from "react";
import { publicPath, type Locale, type Document } from "@/lib/cms/model";
import type { Overview, Review } from "@/lib/cms/visual-service";

export const words = {
  en: {
    draft: "Draft",
    unsent: "unsent changes",
    submit: "Submit for Approval",
    list: "My submissions",
    pending: "Pending Approval",
    approved: "Approved and Published",
    returned: "Changes Requested",
    rejected: "Rejected",
    revise: "Open as draft to revise",
    discard: "Discard",
    logout: "Sign out",
    preview: "Preview",
    close: "Close",
    back: "Back",
    empty: "No submissions yet",
    conflict:
      "Content changed. Refresh and check your draft. Re-save the affected fields before submitting.",
    sent: "Sent to GTI",
    review: "GTI review",
    confirm: "Submit this batch to GTI?",
    failed: "Please try again or sign in again.",
    refresh: "Refresh draft",
    notice: "A decision is ready",
  },
  "fa-AF": {
    draft: "پیش‌نویس",
    unsent: "تغییر ارسال‌نشده",
    submit: "ارسال برای تأیید",
    list: "درخواست‌های من",
    pending: "در انتظار تأیید",
    approved: "تأیید و نشر شد",
    returned: "نیاز به اصلاح",
    rejected: "رد شد",
    revise: "اصلاح و ارسال مجدد",
    discard: "حذف تغییر",
    logout: "خروج از حساب",
    preview: "پیش‌نمایش",
    close: "بستن",
    back: "بازگشت",
    empty: "هنوز درخواستی ندارید",
    conflict:
      "محتوا تغییر کرده است. صفحه را تازه کنید و تغییرات را دوباره بررسی و ذخیره کنید.",
    sent: "به GTI ارسال شد",
    review: "بررسی GTI",
    confirm: "این تغییرات برای تأیید ارسال شود؟",
    failed: "دوباره تلاش کنید یا وارد حساب شوید.",
    refresh: "تازه‌سازی پیش‌نویس",
    notice: "نتیجه بررسی آماده است",
  },
  "ps-AF": {
    draft: "مسوده",
    unsent: "نااستول شوي بدلونونه",
    submit: "د تصویب لپاره واستوئ",
    list: "زما غوښتنې",
    pending: "د تصویب په تمه",
    approved: "تصویب او خپور شو",
    returned: "سمون ته اړتیا لري",
    rejected: "رد شو",
    revise: "سمون او بیا لېږل",
    discard: "بدلون لرې کړئ",
    logout: "له حسابه وتل",
    preview: "مخکتنه",
    close: "تړل",
    back: "شاته",
    empty: "تر اوسه غوښتنه نشته",
    conflict:
      "منځپانګه بدله شوې ده. پاڼه تازه او بدلونونه بیا وګورئ او خوندي کړئ.",
    sent: "GTI ته واستول شو",
    review: "د GTI کتنه",
    confirm: "دا بدلونونه د تصویب لپاره واستول شي؟",
    failed: "بیا هڅه وکړئ یا بیا ننوځئ.",
    refresh: "مسوده تازه کړئ",
    notice: "د کتنې پایله چمتو ده",
  },
};
export async function api(body?: unknown, query = "") {
  const r = await fetch(
    "/api/cms" + query,
    body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : { cache: "no-store" },
  );
  const data = await r.json();
  if (!r.ok) throw Object.assign(new Error(data.error), { status: r.status });
  return data;
}
export async function logout() {
  const result = await fetch("/api/auth", { method: "DELETE" });
  location.replace(result.ok ? "/admin" : "/");
}
export function WorkflowBar({
  desk,
  locale,
  preview,
  superAdmin,
  documents,
}: {
  desk: Overview["desk"];
  locale: Locale;
  preview: string | null;
  superAdmin: boolean;
  documents: Document[];
}) {
  const t = words[locale],
    ref = useRef<HTMLDialogElement>(null);
  const [requests, setRequests] = useState<Review[]>([]),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [stale, setStale] = useState(false);
  const pending = requests.filter((x) => x.status === "pending").length;
  const own = requests.filter((x) => x.mine);
  const count = own.filter((x) => !x.seen && x.status !== "pending").length;
  const latest = useRef(0);
  function refresh() {
    const seq = ++latest.current;
    api()
      .then((d: Overview) => {
        if (seq !== latest.current) return;
        setRequests(d.requests);
        setStale(d.desk.version !== desk.version);
      })
      .catch(() => setError(t.failed));
  }
  useEffect(() => {
    if (preview) return;
    refresh();
    const id = setInterval(refresh, 25000);
    return () => clearInterval(id);
  }, [desk.version, preview]);
  async function act(op: string, extra = {}) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await api({ op, cursor: desk.version, ...extra });
      location.reload();
    } catch (e) {
      setBusy(false);
      setError(
        (e as { status: number }).status === 409 ? t.conflict : t.failed,
      );
    }
  }
  function show() {
    refresh();
    ref.current?.showModal();
    for (const item of own)
      if (!item.seen && item.status !== "pending")
        void api({ op: "seen", id: item.id }).catch(() => {});
  }
  const href = (c: Review["changes"][number]) =>
    publicPath(
      documents.find((d) => d.id === c.id)!,
      c.locale,
    );
  if (preview)
    return (
      <div className="wf-bar">
        <strong>{t.preview}</strong>
        <a href={superAdmin ? "/superadmin" : "/admin"}>{t.back}</a>
      </div>
    );
  return (
    <div className="wf-bar" data-reviewer={superAdmin}>
      <button
        type="button"
        className="wf-inbox"
        onClick={show}
        aria-haspopup="dialog"
      >
        {desk.changes.length ? (
          <>
            {desk.changes.length}
            <span className="wf-unsent">{" " + t.unsent}</span>
          </>
        ) : (
          t.list
        )}
        {count > 0 && (
          <b aria-live="polite" title={t.notice}>
            {count}
          </b>
        )}
      </button>
      {!!desk.changes.length && (
        <button className="wf-submit" onClick={show}>
          {t.submit}
        </button>
      )}
      {superAdmin && (
        <a href="/superadmin">
          {t.review} · {pending}
        </a>
      )}
      <dialog className="wf-dialog" ref={ref} aria-label={t.list}>
        <header>
          <b>{t.list}</b>
          <button onClick={() => ref.current?.close()} aria-label={t.close}>
            ×
          </button>
        </header>
        {stale && (
          <button onClick={() => location.reload()}>{t.refresh}</button>
        )}
        {error && <p role="alert">{error}</p>}
        {desk.changes.length > 0 && (
          <section>
            <h3>
              {t.draft} · {desk.changes.length} {t.unsent}
            </h3>
            {desk.changes.map((c, i) => (
              <article key={i}>
                <a href={"/admin?path=" + href(c)}>
                  {c.page} · {c.locale}
                </a>{" "}
                <small>
                  {c.section} · {c.field}
                </small>
                <p dir="auto">{c.value}</p>
                <button
                  disabled={busy}
                  onClick={() => act("discard", { index: i })}
                >
                  {t.discard}
                </button>
              </article>
            ))}
            <button
              className="wf-submit"
              disabled={busy || stale}
              onClick={() => act("submit")}
            >
              {t.submit}
            </button>
          </section>
        )}
        {!own.length && !desk.changes.length && <p>{t.empty}</p>}
        {own.map((r) => (
          <article key={r.id}>
            <div className="wf-head">
              <strong className={"wf-status " + r.status}>{t[r.status]}</strong>{" "}
              <small>
                {new Date(r.created).toLocaleString(locale, {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </small>
            </div>
            {r.comment && <blockquote dir="auto">{r.comment}</blockquote>}
            {r.changes.map((c, i) => (
              <p key={i}>
                <a
                  target="_blank"
                  rel="noreferrer"
                  href={"/admin?review=" + r.id + "&path=" + href(c)}
                >
                  {c.page} · {c.locale} ↗
                </a>{" "}
                <span
                  style={{ display: "block" }}
                  dir={c.locale === "en" ? "ltr" : "rtl"}
                >
                  {c.value}
                </span>
              </p>
            ))}
            {r.status === "returned" && !r.resubmitted && (
              <button
                className="wf-submit"
                disabled={busy || !!desk.changes.length}
                onClick={() => act("revise", { id: r.id })}
              >
                {t.revise}
              </button>
            )}
          </article>
        ))}
        <button onClick={logout}>{t.logout}</button>
      </dialog>
    </div>
  );
}
