import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { createHash } from "node:crypto";
const origin = "http://127.0.0.1:3000";
let routes = 0;
for (const locale of ["en", "fa-AF", "ps-AF"]) {
  const page = await fetch(`${origin}/${locale}/milano`);
  assert.equal(page.status, 200);
  const html = await page.text();
  assert(html.includes("milano-new"));
  assert(!html.includes("Local CMS persistence check."));
  routes++;
  const root = await fetch(`${origin}/${locale}`, { redirect: "manual" });
  assert.equal(root.status, 307);
  assert.equal(root.headers.get("location"), `/${locale}/milano`);
  for (const slug of [
    "sippy-home-english",
    "chillup",
    "products/milano-classic",
    "products/orange-nectar",
    "contact",
  ]) {
    assert.equal((await fetch(`${origin}/${locale}/${slug}`)).status, 404);
    routes++;
  }
}
assert.equal(
  (await fetch(origin + "/", { redirect: "manual" })).headers.get("location"),
  "/en/milano",
);
assert.equal((await fetch(origin + "/sippy-home-english")).status, 404);
assert.equal((await fetch(origin + "/admin")).status, 200);
assert.equal((await fetch(origin + "/api/cms")).status, 401);
assert.equal((await fetch(origin + "/.data/LOCAL-ACCESS.txt")).status, 404);
assert.equal(
  (await fetch(origin + "/en/milano?preview=1", { redirect: "manual" })).status,
  307,
);
assert.equal(
  (
    await fetch(origin + "/api/cms", {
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
const sitemap = await (await fetch(origin + "/sitemap.xml")).text();
assert(!sitemap.includes("sippy-home") && !sitemap.includes("chillup"));
const credentials = await readFile(".data/LOCAL-ACCESS.txt", "utf8");
const login = await fetch(origin + "/api/auth", {
  method: "POST",
  headers: { Origin: origin, "Content-Type": "application/json" },
  body: JSON.stringify({
    email: credentials.match(/Email: (.+)/)[1],
    password: credentials.match(/Password: (.+)/)[1],
  }),
});
assert.equal(login.status, 200);
const cookie = login.headers.get("set-cookie").split(";")[0];
const snapshot = await (
  await fetch(origin + "/api/cms", { headers: { Cookie: cookie } })
).json();
assert.equal(snapshot.drafts.length, 84);
const milano = snapshot.drafts.filter((d) => d.document_id === "milano-home");
assert.equal(milano.length, 3);
for (const d of milano) {
  assert(d.published_id);
  assert(!JSON.stringify(d.content).includes("Local CMS persistence check."));
}
assert.notEqual(
  milano.find((d) => d.locale === "ps-AF").content.sections[0].fields.heading,
  milano.find((d) => d.locale === "fa-AF").content.sections[0].fields.heading,
);
await fetch(origin + "/api/auth", {
  method: "DELETE",
  headers: { Origin: origin, Cookie: cookie },
});
let files = 0;
const hash = (b) => createHash("sha256").update(b).digest("hex");
async function walk(dir, prefix = "") {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue;
    const file = dir + "/" + entry.name,
      url = prefix + "/" + entry.name;
    if (entry.isDirectory()) await walk(file, url);
    else {
      const r = await fetch(origin + url);
      assert.equal(r.status, 200, url);
      assert.equal(
        hash(Buffer.from(await r.arrayBuffer())),
        hash(await readFile(file)),
        url,
      );
      files++;
    }
  }
}
await walk("public");
console.log(
  JSON.stringify({
    localizedRoutes: routes,
    restrictedBrands: "pass",
    localeRedirects: "pass",
    authentication: "pass",
    csrf: "pass",
    privatePreviews: "pass",
    sitemap: "Milano only",
    editions: snapshot.drafts.length,
    publishedMilanoEditions: milano.length,
    servedFilesMatchingLocalBytes: files,
    testTextRestored: true,
  }),
);
