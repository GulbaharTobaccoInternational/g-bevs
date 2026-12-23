import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { createHash } from "node:crypto";

const origin = process.env.SMOKE_ORIGIN || "http://127.0.0.1:3000";
const { QA_EMAIL: email, QA_PASSWORD: password } = process.env;
assert(
  email && password,
  "Use an isolated Mahal test account via QA_EMAIL and QA_PASSWORD.",
);
const request = (path, options = {}) =>
  fetch(origin + path, { redirect: "manual", ...options });
const root = await request("/");
assert.equal(root.status, 200);
assert((await root.text()).includes("br-group-frame"));
for (const path of ["/admin/preview-shell", "/en/milano?preview=1"]) {
  const res = await request(path);
  assert.equal(res.status, 307);
  assert.equal(new URL(res.headers.get("location"), origin).pathname, "/admin");
}
for (const path of ["/admin", "/superadmin"]) {
  const page = await request(path);
  assert.equal(page.status, 200);
  assert((await page.text()).includes('class="cms-login"'));
}
assert.equal((await request("/api/cms")).status, 401);
assert.equal(
  (
    await request("/api/cms", {
      method: "POST",
      headers: { Origin: origin, "Content-Type": "application/json" },
      body: "{}",
    })
  ).status,
  401,
);
assert.equal((await request("/assets/milano-2026/hero-bg.webp")).status, 200);
for (const path of ["/api/auth", "/api/uploads"])
  assert.equal((await request(path)).status, 401);
assert.equal(
  (await request("/api/site-access", { method: "POST" })).status,
  410,
);
const login = await request("/api/auth", {
  method: "POST",
  headers: { Origin: origin, "Content-Type": "application/json" },
  body: JSON.stringify({ email, password }),
});
assert.equal(login.status, 200);
const setCookie = login.headers.get("set-cookie");
assert(/HttpOnly/i.test(setCookie));
assert(/SameSite=Strict/i.test(setCookie));
if (origin.startsWith("https:")) assert(/; Secure/i.test(setCookie));
const Cookie = setCookie.split(";")[0];
const auth = (path, options = {}) =>
  request(path, { ...options, headers: { ...options.headers, Cookie } });
assert.equal((await auth("/admin")).status, 200);
const studio = await (await auth("/admin")).text();
assert(studio.includes("visual-editor"));
assert(!studio.includes("Sign in to your workspace"));
const snapshot = await (await auth("/api/cms")).json();
assert(snapshot.desk && snapshot.requests);
assert.equal((await auth("/api/cms?management")).status, 403);
assert.equal((await auth("/api/cms?revision=unknown")).status, 403);
for (const locale of ["en", "fa-AF", "ps-AF"]) {
  assert.equal((await request(`/${locale}`)).status, 200);
  const response = await request(`/${locale}/milano`);
  assert.equal(response.status, 200);
  const html = await response.text();
  assert(html.includes("milano-new"));
  assert(html.includes(`href="/${locale}/milano" aria-current="page"`));
  const chill = await request(`/${locale}/chillup`);
  assert.equal(chill.status, 200);
  assert((await chill.text()).includes("chillup-stage"));
  assert.equal((await request(`/${locale}/sippy-home-english`)).status, 200);
  for (const slug of [
    "apple-drink",
    "mango-drink",
    "colada-drink",
    "tropical-drink",
    "orange-nectar",
    "peach-nectar",
    "guava-nectar",
    "mango-nectar",
    "tropical-nectar",
  ]) {
    const res = await request(`/${locale}/products/${slug}`);
    assert.equal(res.status, 200);
    assert((await res.text()).includes("sippy-refreshment-banner"));
  }
}
assert.equal(
  (
    await auth("/api/cms", {
      method: "POST",
      headers: {
        Origin: "https://invalid.example",
        "Content-Type": "application/json",
      },
      body: "{}",
    })
  ).status,
  403,
);
assert.equal(
  (
    await auth("/api/cms", {
      method: "POST",
      headers: { Origin: origin, "Content-Type": "application/json" },
      body: JSON.stringify({ op: "user", data: {} }),
    })
  ).status,
  403,
);
const write = (data) =>
  auth("/api/cms", {
    method: "POST",
    headers: { Origin: origin, "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
for (const op of [
  "save",
  "publish",
  "create",
  "restore",
  "archive",
  "updateText",
  "decide",
  "invite",
]) {
  assert.equal((await write({ op })).status, 403);
}
for (const [id, section, field] of [
  ["navigation", "labels", "switchDari"],
  ["settings", "identity", "email"],
  ["milano-home", "motion", "backToTop"],
  ["apple-drink", "hero", "footerTitle"],
  ["chillup-home", "hero", "logo"],
]) {
  // An impossible version ensures this check can never alter live content.
  const data = {
    id,
    section,
    field,
    value: "Protected",
    locale: "en",
    version: Number.MAX_SAFE_INTEGER,
    typography: { weight: 700 },
  };
  assert.equal(
    (await write({ op: "saveChange", cursor: 0, base: "unknown", data }))
      .status,
    403,
  );
}
assert.equal(
  (await auth("/api/uploads", { method: "POST", headers: { Origin: origin } }))
    .status,
  403,
);
assert.equal(
  (await auth("/api/auth", { method: "DELETE", headers: { Origin: origin } }))
    .status,
  200,
);
assert.equal((await auth("/api/cms")).status, 401);
const files = await readdir("public", { recursive: true, withFileTypes: true });
let verified = 0;
const assets = files
  .filter((f) => f.isFile() && !f.name.startsWith("."))
  .map((f) => `${f.parentPath}/${f.name}`);
for (let start = 0; start < assets.length; start += 8) {
  await Promise.all(
    assets.slice(start, start + 8).map(async (file) => {
      const relative = file.slice("public".length);
      const response = await request(relative);
      assert.equal(response.status, 200, relative);
      const hash = (b) => createHash("sha256").update(b).digest("hex");
      assert.equal(
        hash(Buffer.from(await response.arrayBuffer())),
        hash(await readFile(file)),
        relative,
      );
      verified++;
    }),
  );
}
console.log(
  JSON.stringify({
    origin,
    publicSite: true,
    adminGate: true,
    sharedPinDisabled: true,
    individualSession: true,
    locales: 3,
    protectedFields: true,
    unauthenticatedWritesRejected: true,
    assetsVerified: verified,
  }),
);
