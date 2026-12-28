import { z } from "zod";
import { sendEmail } from "./smtp2go";
import { database, type Database, type SQL } from "./db";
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
      key: env.SMTP2GO_API_KEY,
      name: z.literal("G-Bevs Approval Centre").parse(env.SMTP2GO_FROM_NAME),
      from: z.literal("approvals@g-bevs.com").parse(env.SMTP2GO_FROM_EMAIL),
      gti: addresses(env.APPROVAL_RECIPIENTS),
      editors: addresses(env.EDITOR_RECIPIENTS),
    };
  }
  // Ordinary previews never send, including when the project has a test key.
  return {
    base: env.VERCEL_URL
      ? "https://" + env.VERCEL_URL
      : "http://127.0.0.1:3027",
    key: undefined,
    name: "G-Bevs Approval Centre",
    from: "approvals@g-bevs.com",
    gti: [] as string[],
    editors: [] as string[],
  };
}
export function renderMail(
  item: Notice,
  settings: ReturnType<typeof mailSettings>,
  example = false,
) {
  const label = example ? "TEST — G-Bevs Approval System" : "";
  const disclaimer =
    "Example only. No action is needed. These links open protected staging. The live website is unchanged.";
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
    from: settings.name + " <" + settings.from + ">",
    to: submitted ? settings.gti : settings.editors,
    subject: (label || "G-Bevs") + " · " + subject,
    text: [
      label || "G-Bevs",
      example ? disclaimer : "",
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
    html: `<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;background:#f1f5ef;padding:22px 10px;color:#10382d;font:16px/1.6 Arial,sans-serif"><div style="max-width:540px;margin:auto;border-radius:20px;background:white;overflow:hidden"><div style="background:#073d31;color:white;padding:24px 28px;font-size:22px;letter-spacing:1px;font-weight:bold">G–BEVS <span style="color:#d2f29b;font-size:11px"> / APPROVAL CENTRE</span></div><div style="padding:24px;overflow-wrap:anywhere">${example ? '<div style="margin-bottom:20px;padding:14px;background:#fff2dc;color:#583906;border-radius:10px;font-size:14px"><strong>' + label + "</strong><br>" + disclaimer + "</div>" : ""}<h1 style="font-size:26px;line-height:1.2;margin:0">${subject}</h1><p>${text}</p><p style="font-size:13px;color:#536961">Submitted ${date}</p><div style="background:#f3f7f2;padding:16px;border-radius:12px">${escape(summary).replaceAll("\n", "<br>")}</div>${reason ? '<p style="padding:16px;background:#fff2dc;border-radius:10px;overflow-wrap:anywhere">' + escape(reason).replaceAll("\n", "<br>") + "</p>" : ""}<p style="margin:26px 0 10px"><a href="${escape(href)}" style="display:inline-block;border-radius:30px;padding:12px 24px;background:#07553e;color:white;text-decoration:none;font-weight:bold">${cta}</a></p><p style="margin:24px 0 0;padding-top:14px;border-top:1px solid #dde5df;font-size:13px;color:#536961">${submitted ? "GTI · Gulbahar Tobacco International" : "GGT · Gulbahar General Trading"}</p></div></div></body></html>`,
  };
}
type Delivery = Notice & { recipient: string; attempts: number };
type Settings = ReturnType<typeof mailSettings>;

// Hold the lock only while reserving capacity, never across the HTTP call.
// A rolling 31 days covers each monthly cycle. Reserve nine for launch tests.
async function claim(db: Database, settings: Settings) {
  return db.transaction(async (tx) => {
    await tx.query("LOCK TABLE approval_delivery IN SHARE ROW EXCLUSIVE MODE");
    const {
      rows: [usage],
    } = await tx.query<{ slots: number }>(
      `SELECT (991-count(*))::int slots FROM approval_delivery WHERE reserved_at >= now()-interval '31 days'`,
    );
    if (usage.slots <= 0) return [];
    const jobs = await tx.query<Pick<Notice, "event" | "request_id">>(
      `SELECT request_id,event FROM approval_mail WHERE sent_at IS NULL AND attempts=0 AND next_attempt<=now() ORDER BY queued_at LIMIT 4 FOR UPDATE SKIP LOCKED`,
    );
    for (const job of jobs.rows) {
      const keys = [job.request_id, job.event];
      const recipients =
        job.event === "submitted" ? settings.gti : settings.editors;
      await tx.query(
        `INSERT INTO approval_delivery(request_id,event,recipient)
      SELECT $1,$2,lower(address) FROM unnest($3::text[]) address ON CONFLICT DO NOTHING`,
        [...keys, recipients],
      );
      // Prevent an older worker from replaying a partially delivered batch.
      await tx.query(
        "UPDATE approval_mail SET next_attempt='infinity' WHERE request_id=$1 AND event=$2",
        keys,
      );
    }
    const deliveries = await tx.query<Delivery>(
      `WITH due AS (
      SELECT request_id,event,recipient FROM approval_delivery
      WHERE state='pending' AND next_attempt<=now() ORDER BY next_attempt,request_id,event,recipient LIMIT $1 FOR UPDATE SKIP LOCKED
    ), claimed AS (
      UPDATE approval_delivery d SET state='sending',attempts=attempts+1,reserved_at=now()
      FROM due WHERE (d.request_id,d.event,d.recipient)=(due.request_id,due.event,due.recipient) RETURNING d.*
    ) SELECT c.*,q.created,q.changes,r.comment FROM claimed c JOIN review_requests q ON q.id=c.request_id LEFT JOIN review_decisions r ON r.request_id=q.id`,
      [Math.min(4, usage.slots)],
    );
    return deliveries.rows;
  });
}

export async function deliverPending() {
  const settings = mailSettings(process.env);
  const key = settings.key;
  if (!key) return;
  const db = await database();
  const deliveries = await claim(db, settings);
  await Promise.all(
    deliveries.map(async (item) => {
      const result = await sendEmail(
        key,
        item.recipient,
        renderMail(item, settings),
      );
      const state =
        result.state === "retry"
          ? item.attempts >= 8
            ? "failed"
            : "pending"
          : result.state;
      if (state !== "accepted")
        console.warn("Approval delivery", state, result.status);
      await db.transaction(async (tx) => {
        const keys = [item.request_id, item.event];
        // Serialize completions for the same notice before testing the whole batch.
        await tx.query(
          "SELECT 1 FROM approval_mail WHERE request_id=$1 AND event=$2 FOR UPDATE",
          keys,
        );
        await tx.query(
          `UPDATE approval_delivery SET state=$4,provider_id=$5,http_status=$6,
        reserved_at=CASE WHEN $4 IN ('pending','failed') THEN NULL ELSE reserved_at END,
        next_attempt=now()+interval '1 minute'*power(2,least(attempts-1,6))
        WHERE request_id=$1 AND event=$2 AND recipient=$3 AND state='sending'`,
          [
            ...keys,
            item.recipient,
            state,
            result.state === "accepted" ? result.id : null,
            result.status,
          ],
        );
        await tx.query(
          `UPDATE approval_mail m SET attempts=a.attempts,
       sent_at=CASE WHEN a.complete THEN now() END,provider_id=CASE WHEN a.complete THEN a.ids END
       FROM (SELECT bool_and(state='accepted') complete,max(attempts) attempts,string_agg(provider_id,',' ORDER BY recipient) ids
       FROM approval_delivery WHERE request_id=$1 AND event=$2) a WHERE m.request_id=$1 AND m.event=$2`,
          keys,
        );
      });
    }),
  );
}
