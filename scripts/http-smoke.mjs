import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
const origin = process.env.TEST_ORIGIN || "http://127.0.0.1:3000";
assert(
  ["127.0.0.1", "localhost"].includes(new URL(origin).hostname),
  "Local smoke tests only",
);
const pagePaths = [
  "",
  "/sippy-home-english",
  "/chillup",
  "/milano",
  ...[
    "orange-nectar",
    "peach-nectar",
    "tropical-nectar",
    "guava-nectar",
    "mango-nectar",
    "apple-drink",
    "mango-drink",
    "colada-drink",
    "tropical-drink",
    "chillup-lemon-lime",
    "milano-classic",
  ].map((p) => "/products/" + p),
];
const routes = [
  "/",
  "/sippy-home-english",
  ...["en", "fa-AF", "ps-AF"].flatMap((l) => pagePaths.map((p) => "/" + l + p)),
  "/sitemap.xml",
  "/robots.txt",
];
for (const route of routes) {
  const r = await fetch(origin + route);
  assert.equal(r.status, 200, route);
  const text = await r.text();
  assert(!text.includes("Lorem ipsum"), route + " placeholder");
}
assert.equal((await fetch(origin + "/api/cms")).status, 401);
assert.equal((await fetch(origin + "/api/uploads")).status, 401);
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
assert.equal(
  (await fetch(origin + "/en/milano?preview=1", { redirect: "manual" })).status,
  307,
);
assert.equal((await fetch(origin + "/en/contact")).status, 404);
assert.equal((await fetch(origin + "/.data/LOCAL-ACCESS.txt")).status, 404);
const c = await readFile(".data/LOCAL-ACCESS.txt", "utf8");
const login = await fetch(origin + "/api/auth", {
  method: "POST",
  headers: { Origin: origin, "Content-Type": "application/json" },
  body: JSON.stringify({
    email: c.match(/Email: (.+)/)[1],
    password: c.match(/Password: (.+)/)[1],
  }),
});
assert.equal(login.status, 200);
const cookie = login.headers.get("set-cookie").split(";")[0];
assert(login.headers.get("set-cookie").includes("HttpOnly"));
const snapshot = await (
  await fetch(origin + "/api/cms", { headers: { Cookie: cookie } })
).json();
const hash = createHash("sha256")
  .update(
    JSON.stringify(
      snapshot.drafts
        .map((d) => ({
          id: d.document_id,
          locale: d.locale,
          version: d.version,
          content: d.content,
          published: d.published_id,
        }))
        .sort((a, b) => (a.id + a.locale).localeCompare(b.id + b.locale)),
    ),
  )
  .digest("hex");
if (process.argv.includes("--record"))
  await writeFile(".data/persistence-baseline.json", JSON.stringify({ hash }));
if (process.argv.includes("--compare"))
  assert.equal(
    hash,
    JSON.parse(await readFile(".data/persistence-baseline.json", "utf8")).hash,
    "Drafts/publications must survive server restart and build",
  );
for (const locale of ["fa-AF", "ps-AF"])
  assert(
    snapshot.drafts
      .find((d) => d.document_id === "milano-home" && d.locale === locale)
      .content.sections.find((s) => s.id === "hero")
      .fields.heading.trim(),
    "Imported campaign headings must be populated",
  );
await fetch(origin + "/api/auth", {
  method: "DELETE",
  headers: { Origin: origin, Cookie: cookie },
});
console.log(
  JSON.stringify({
    routes: routes.length,
    authorization: "pass",
    csrf: "pass",
    privatePreview: "pass",
    privateFiles: "pass",
    unpublishedTemplates: "pass",
    persistence: process.argv.includes("--compare")
      ? "verified across restart"
      : "baseline recorded",
    drafts: snapshot.drafts.length,
  }),
);
