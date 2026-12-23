import { z } from "zod";
import { database, type SQL } from "./db";
import { localeNames, type Locale } from "./model";

type Event = "submitted" | "approved" | "rejected";
type Notice = {
  request_id: string;
  event: Event;
  created: Date;
  comment: string | null;
  changes: { page: string; locale: Locale }[];
};
const escape = (text: string) =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const addresses = (v?: string) =>
  z
    .array(z.email())
    .min(1)
    .parse(v?.split(",").map((s) => s.trim()));
export async function queueMail(tx: SQL, id: string, event: Event) {
  await tx.query("INSERT INTO approval_mail(request_id,event) VALUES($1,$2)", [
    id,
    event,
  ]);
}
export function mailSettings(env: NodeJS.ProcessEnv) {
  if (env.VERCEL_ENV === "production" && env.GBEVS_LIVE_EMAIL === "enabled") {
    const base = new URL(env.SITE_URL || "");
    if (
      base.protocol !== "https:" ||
      !["g-bevs.com", "www.g-bevs.com"].includes(base.host)
    )
      throw Error("Invalid production origin");
    return {
      base: base.origin,
      key: env.RESEND_API_KEY,
      from: z.email().parse(env.APPROVAL_FROM),
      gti: addresses(env.APPROVAL_RECIPIENTS),
      editors: addresses(env.EDITOR_RECIPIENTS),
    };
  }
  // Never use operational mailboxes or keys in a preview.
  return {
    base: env.VERCEL_URL
      ? "https://" + env.VERCEL_URL
      : "http://127.0.0.1:3027",
    key: env.GBEVS_SANDBOX_MAIL_KEY,
    from: "g-bevs@toolio-gti.com",
    gti: ["delivered+gbevs-gti1@resend.dev", "delivered+gbevs-gti2@resend.dev"],
    editors: ["delivered+gbevs-editor@resend.dev"],
  };
}
export function renderMail(
  item: Notice,
  settings: ReturnType<typeof mailSettings>,
) {
  const submitted = item.event === "submitted",
    rejected = item.event === "rejected";
  const subject = submitted
    ? "Changes ready for review"
    : rejected
      ? "Changes rejected"
      : "Changes approved and published";
  const text = submitted
    ? "Gulbahar General Trading (GGT) submitted website edits for GTI approval."
    : rejected
      ? "GTI returned your submission without publishing it. Update the saved draft and submit it again."
      : "GTI approved your changes. The updated content is now published.";
  const cta = submitted
    ? "Review Changes"
    : rejected
      ? "Return to editor"
      : "View website";
  const href =
    settings.base +
    (submitted
      ? "/superadmin?request=" + item.request_id
      : rejected
        ? "/admin?feedback=" + item.request_id
        : "/");
  const date =
    new Date(item.created).toLocaleString("en-GB", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "UTC",
    }) + " UTC";
  const pages = [
    ...new Set(item.changes.map((c) => c.page + " · " + localeNames[c.locale])),
  ];
  const summary =
    pages.slice(0, 8).join("\n") +
    (pages.length > 8 ? "\n+" + (pages.length - 8) + " more" : "");
  const reason = rejected ? "Reason for rejection\n" + item.comment : "";
  return {
    from: "G-Bevs Approval Centre <" + settings.from + ">",
    to: submitted ? settings.gti : settings.editors,
    subject: "G-Bevs · " + subject,
    text: [
      "G-Bevs",
      subject,
      text,
      "Submitted " + date,
      summary,
      reason,
      cta,
      href,
    ]
      .filter(Boolean)
      .join("\n\n"),
    html: `<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;background:#f1f5ef;padding:22px 10px;color:#10382d;font:16px/1.6 Arial,sans-serif"><div style="max-width:540px;margin:auto;border-radius:20px;background:white;overflow:hidden"><div style="background:#073d31;color:white;padding:24px 28px;font-size:22px;letter-spacing:1px;font-weight:bold">G–BEVS <span style="color:#d2f29b;font-size:11px"> / APPROVAL CENTRE</span></div><div style="padding:24px;overflow-wrap:anywhere"><h1 style="font-size:26px;line-height:1.2;margin:0">${subject}</h1><p>${text}</p><p style="font-size:13px;color:#536961">Submitted ${date}</p><div style="background:#f3f7f2;padding:16px;border-radius:12px">${escape(summary).replaceAll("\n", "<br>")}</div>${reason ? '<p style="padding:16px;background:#fff2dc;border-radius:10px;overflow-wrap:anywhere">' + escape(reason).replaceAll("\n", "<br>") + "</p>" : ""}<p style="margin:26px 0 10px"><a href="${escape(href)}" style="display:inline-block;border-radius:30px;padding:12px 24px;background:#07553e;color:white;text-decoration:none;font-weight:bold">${cta}</a></p><p style="margin:24px 0 0;padding-top:14px;border-top:1px solid #dde5df;font-size:13px;color:#536961">${submitted ? "GTI · Gulbahar Tobacco International" : "GGT · Gulbahar General Trading"}</p></div></div></body></html>`,
  };
}
// Claim jobs after commit. A failed delivery never discards the request or decision.
// Authenticated inbox refreshes pick up retries, even after an interrupted function.
export async function deliverPending() {
  const settings = mailSettings(process.env);
  if (!settings.key) return;
  const db = await database();
  const jobs = await db.query<Notice>(`WITH due AS (
 SELECT request_id,event FROM approval_mail WHERE sent_at IS NULL AND attempts<8 AND next_attempt<=now()
 ORDER BY queued_at LIMIT 4 FOR UPDATE SKIP LOCKED
 ), claimed AS (
 UPDATE approval_mail m SET attempts=attempts+1,next_attempt=now()+interval '1 minute'*power(2,least(attempts,6))
 FROM due WHERE m.request_id=due.request_id AND m.event=due.event RETURNING m.request_id,m.event
 ) SELECT c.*,q.created,q.changes,d.comment FROM claimed c JOIN review_requests q ON q.id=c.request_id LEFT JOIN review_decisions d ON d.request_id=q.id`);
  for (const item of jobs.rows) {
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + settings.key,
          "Idempotency-Key": "gbevs/" + item.request_id + "/" + item.event,
        },
        body: JSON.stringify(renderMail(item, settings)),
        signal: AbortSignal.timeout(7500),
      });
      if (!response.ok) {
        console.warn("Approval email deferred", response.status);
        continue;
      }
      const { id } = await response.json();
      if (!id) continue;
      await db.query(
        "UPDATE approval_mail SET sent_at=now(),provider_id=$3 WHERE request_id=$1 AND event=$2",
        [item.request_id, item.event, id],
      );
    } catch {
      console.warn("Approval email deferred");
    }
  }
}
