import { test } from "node:test";
import assert from "node:assert/strict";
import { mailSettings, renderMail } from "../src/lib/cms/mail";
const sample = {
  request_id: "123",
  created: new Date("2026-12-23T05:25:00Z"),
  changes: [
    { page: "Chillup <home>", locale: "ps-AF" as const },
    { page: "Milano", locale: "fa-AF" as const },
    { page: "Apple", locale: "en" as const },
  ],
  comment: 'Please <fix> & "revise"',
};
const env = {
  NODE_ENV: "test" as const,
  VERCEL_ENV: "preview",
  VERCEL_URL: "review.vercel.app",
  GBEVS_LIVE_EMAIL: "enabled",
  SMTP2GO_API_KEY: "unused",
  APPROVAL_RECIPIENTS: "admin@example.test,second@example.test",
  EDITOR_RECIPIENTS: "team@example.test",
  SMTP2GO_FROM_EMAIL: "approvals@g-bevs.com",
  SMTP2GO_FROM_NAME: "G-Bevs Approval Centre",
  SITE_URL: "https://g-bevs.com",
};
test("preview blocks real recipients, mail credentials and live links", () => {
  const config = mailSettings(env);
  assert.equal(config.key, undefined);
  for (const event of ["submitted", "approved", "rejected"] as const) {
    const mail = renderMail({ ...sample, event }, config);
    assert.deepEqual(mail.to, []);
    assert.match(mail.html, /review\.vercel\.app/);
    assert.doesNotMatch(mail.html, /g-bevs\.com|<home>|<fix>/);
    assert.match(mail.text, /Pashto/);
    assert.match(mail.text, /Dari/);
    assert.match(mail.text, /English/);
  }
});
test("server-only live settings use both GTI recipients, a private request link and decision feedback", () => {
  const config = mailSettings({ ...env, VERCEL_ENV: "production" });
  const submit = renderMail({ ...sample, event: "submitted" }, config);
  assert.equal(submit.from, "G-Bevs Approval Centre <approvals@g-bevs.com>");
  assert.match(submit.html, /Gulbahar General Trading/);
  assert.match(submit.html, /Gulbahar Tobacco International/);
  assert.deepEqual(submit.to, env.APPROVAL_RECIPIENTS.split(","));
  assert.ok(submit.html.includes("https://g-bevs.com/superadmin?request=123"));
  assert.ok(!submit.text.includes(sample.comment));
  const reject = renderMail({ ...sample, event: "rejected" }, config);
  assert.deepEqual(reject.to, [env.EDITOR_RECIPIENTS]);
  assert.ok(reject.html.includes("https://g-bevs.com/admin?feedback=123"));
  assert.ok(reject.html.includes("&lt;fix&gt;"));
  assert.ok(reject.text.includes(sample.comment));
  const approved = renderMail({ ...sample, event: "approved" }, config);
  assert.deepEqual(approved.to, [env.EDITOR_RECIPIENTS]);
  assert.match(approved.subject, /approved and published/);
  assert.ok(!approved.text.includes(sample.comment));
});

import { sendEmail } from "../src/lib/cms/smtp2go";
import { deliverPending } from "../src/lib/cms/mail";
import { database } from "../src/lib/cms/db";
import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

test("test messages are marked in every format and link only to the preview", () => {
  const mail = renderMail(
    { ...sample, event: "rejected" },
    mailSettings(env),
    true,
  );
  for (const part of [mail.subject, mail.text, mail.html])
    assert.match(part, /TEST — G-Bevs Approval System/);
  assert.match(mail.html, /review.vercel.app\/admin\?feedback=123/);
  assert.match(mail.text, /Reason for rejection/);
});

test("SMTP2GO inspects failures on HTTP 200 and quarantines uncertain results", async (t) => {
  const mail = renderMail({ ...sample, event: "submitted" }, mailSettings(env));
  const api = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ data: { failed: 1, succeeded: 0, failures: ["no"] } }),
  );
  const send = () => sendEmail("test", "first@example.test", mail);
  assert.equal((await send()).state, "retry");
  api.mock.mockImplementation(async () =>
    Response.json({ data: { failed: 0, succeeded: 1 } }),
  );
  assert.equal((await send()).state, "unknown");
  api.mock.mockImplementation(async () => new Response("", { status: 502 }));
  assert.equal((await send()).state, "unknown");
  api.mock.mockImplementation(async () => {
    throw new Error("timeout");
  });
  assert.equal((await send()).state, "unknown");
});

test("concurrent workers deduplicate recipients, retry only explicit failures and enforce the allowance", async (t) => {
  const original = { ...process.env };
  t.after(() => {
    process.env = original;
  });
  delete process.env.DATABASE_URL;
  delete process.env.VERCEL;
  Object.assign(process.env, env, {
    VERCEL_ENV: "production",
    APPROVAL_RECIPIENTS:
      "first@example.test,second@example.test,FIRST@example.test",
    CMS_DATA_DIR: await mkdtemp(path.join(tmpdir(), "gbevs-mail-")),
  });
  const db = await database();
  for (const file of ["008_approvals", "009_approval_mail", "010_smtp2go"]) {
    for (const sql of (await readFile("db/" + file + ".sql", "utf8"))
      .split(";")
      .map((s) => s.trim())
      .filter(Boolean))
      await db.query(sql);
  }
  await db.query(
    "INSERT INTO users(id,name,email,role,password_hash) VALUES('writer','Test','example@example.test','editor','unused')",
  );
  await db.query("INSERT INTO editorial_accounts(user_id) VALUES('writer')");
  await db.query(
    "INSERT INTO review_requests(id,author,changes) VALUES('example','writer',$1)",
    [JSON.stringify(sample.changes)],
  );
  await db.query(
    "INSERT INTO approval_mail(request_id,event) VALUES('example','submitted')",
  );
  const attempts: string[] = [];
  const api = t.mock.method(
    globalThis,
    "fetch",
    async (url: string, init: RequestInit) => {
      const body = JSON.parse(String(init.body));
      attempts.push(body.to[0]);
      if (body.to[0] === "second@example.test" && attempts.length <= 2)
        return Response.json({}, { status: 429 });
      return Response.json({
        data: {
          succeeded: 1,
          failed: 0,
          failures: [],
          email_id: "accepted-" + attempts.length,
        },
      });
    },
  );
  await Promise.all([deliverPending(), deliverPending()]);
  assert.deepEqual(attempts.sort(), [
    "first@example.test",
    "second@example.test",
  ]);
  const [url, request] = api.mock.calls[0].arguments;
  assert.equal(url, "https://api.smtp2go.com/v3/email/send");
  assert.equal(
    new Headers(request?.headers).get("X-Smtp2go-Api-Key"),
    "unused",
  );
  const body = JSON.parse(String(request?.body));
  assert.equal(body.to.length, 1);
  assert.match(body.sender, /approvals@g-bevs.com/);
  assert.match(body.html_body, /superadmin/);
  assert.match(body.text_body, /superadmin/);
  await db.query("UPDATE approval_delivery SET next_attempt=now()");
  await deliverPending();
  await deliverPending();
  assert.deepEqual(attempts, [
    "first@example.test",
    "second@example.test",
    "second@example.test",
  ]);
  assert.equal(
    (await db.query("SELECT 1 FROM approval_mail WHERE sent_at IS NOT NULL"))
      .rows.length,
    1,
  );
  await db.query(
    "INSERT INTO approval_mail(request_id,event) VALUES('example','rejected')",
  );
  api.mock.mockImplementation(async () => {
    throw Error("timeout");
  });
  await deliverPending();
  await deliverPending();
  assert.equal(api.mock.calls.length, 4);
  assert.equal(
    (
      await db.query(
        "SELECT state FROM approval_delivery WHERE event='rejected'",
      )
    ).rows[0].state,
    "unknown",
  );
  await db.query(
    "INSERT INTO approval_mail(request_id,event) VALUES('example','approved')",
  );
  await db.query(
    "INSERT INTO approval_delivery(request_id,event,recipient,state,reserved_at) SELECT 'example','submitted',i::text,'accepted',now() FROM generate_series(1,988) i",
  );
  await deliverPending();
  assert.equal(api.mock.calls.length, 4);
});
