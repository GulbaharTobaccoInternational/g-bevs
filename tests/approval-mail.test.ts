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
  RESEND_API_KEY: "unused",
  APPROVAL_RECIPIENTS: "admin@example.test,second@example.test",
  EDITOR_RECIPIENTS: "team@example.test",
  APPROVAL_FROM: "g-bevs@toolio-gti.com",
  SITE_URL: "https://g-bevs.com",
};
test("preview blocks real recipients, mail credentials and live links", () => {
  const config = mailSettings(env);
  assert.equal(config.key, undefined);
  for (const event of ["submitted", "approved", "rejected"] as const) {
    const mail = renderMail({ ...sample, event }, config);
    assert.ok(mail.to.every((x) => x.endsWith("@resend.dev")));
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
  assert.equal(submit.from, "G-Bevs Approval Centre <g-bevs@toolio-gti.com>");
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
