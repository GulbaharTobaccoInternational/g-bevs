import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { createHash } from "node:crypto";

const origin = process.env.SMOKE_ORIGIN || "http://127.0.0.1:3000";
const pin = process.env.SITE_ACCESS_PIN;
assert(pin, "Set SITE_ACCESS_PIN privately before running this check.");
const request = (path, options = {}) =>
  fetch(origin + path, { redirect: "manual", ...options });
const root = await request("/");
assert.equal(root.status, 200);
assert((await root.text()).includes("br-group-frame"));
for (const path of ["/admin/preview-shell", "/en/milano?preview=1"]) {
  const res = await request(path);
  assert.equal(res.status, 307);
  assert.equal(
    new URL(res.headers.get("location"), origin).pathname,
    "/access",
  );
}
const admin = await request("/admin");
assert.equal(
  new URL(admin.headers.get("location"), origin).searchParams.get("next"),
  "/admin",
);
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
const unlock = (code) =>
  request("/api/site-access", {
    method: "POST",
    headers: { Origin: origin, "Content-Type": "application/json" },
    body: JSON.stringify({ pin: code, next: "/admin" }),
  });
assert.equal((await unlock("000000000000")).status, 401);
const login = await unlock(pin);
assert.equal(login.status, 200);
const setCookie = login.headers.get("set-cookie");
assert(/HttpOnly/i.test(setCookie));
assert(/SameSite=Lax/i.test(setCookie));
if (origin.startsWith("https:")) assert(/; Secure/i.test(setCookie));
const Cookie = setCookie.split(";")[0];
const auth = (path, options = {}) =>
  request(path, { ...options, headers: { ...options.headers, Cookie } });
assert.equal((await auth("/admin")).status, 200);
const studio = await (await auth("/admin")).text();
assert(studio.includes("visual-editor"));
assert(!studio.includes("Sign in to your workspace"));
const snapshot = await (await auth("/api/cms")).json();
assert(!snapshot.drafts && snapshot.editions.length);
assert(
  snapshot.documents.every(
    (d) => d.id === "home" || ["milano", "chillup", "sippy"].includes(d.brand),
  ) &&
    ["milano-home", "chillup-home", "sippy-home", "tropical-nectar"].every(
      (id) => snapshot.documents.some((d) => d.id === id),
    ),
);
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
  for (const doc of snapshot.documents.filter((d) => d.kind === "product")) {
    const res = await request(`/${locale}/${doc.slug}`);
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
for (const op of ["save", "publish", "create", "restore", "archive"]) {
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
  assert.equal((await write({ op: "updateText", data })).status, 403);
}
assert.equal(
  (await auth("/api/uploads", { method: "POST", headers: { Origin: origin } }))
    .status,
  403,
);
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
    wrongPinRejected: true,
    cmsWithoutSecondLogin: true,
    locales: 3,
    protectedFields: true,
    unauthenticatedWritesRejected: true,
    assetsVerified: verified,
  }),
);
