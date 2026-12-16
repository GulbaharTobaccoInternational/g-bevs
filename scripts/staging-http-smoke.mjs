import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { createHash } from "node:crypto";

const origin = process.env.SMOKE_ORIGIN || "http://127.0.0.1:3000";
const pin = process.env.SITE_ACCESS_PIN;
assert(pin, "Set SITE_ACCESS_PIN privately before running this check.");
const request = (path, options = {}) => fetch(origin + path, { redirect: "manual", ...options });
const root = await request("/");
assert.equal(root.status, 307);
assert(new URL(root.headers.get("location"), origin).pathname === "/access");
const admin = await request("/admin");
assert.equal(new URL(admin.headers.get("location"), origin).searchParams.get("next"), "/admin");
assert.equal((await request("/api/cms")).status, 401);
assert.equal((await request("/api/cms", { method: "POST", headers: { Origin: origin, "Content-Type": "application/json" }, body: "{}" })).status, 401);
assert.equal((await request("/assets/milano-2026/hero-bg.webp")).status, 401);
const unlock = (code) => request("/api/site-access", { method: "POST", headers: { Origin: origin, "Content-Type": "application/json" }, body: JSON.stringify({ pin: code, next: "/admin" }) });
assert.equal((await unlock("000000000000")).status, 401);
const login = await unlock(pin);
assert.equal(login.status, 200);
const setCookie = login.headers.get("set-cookie");
assert(/HttpOnly/i.test(setCookie));
assert(/SameSite=Lax/i.test(setCookie));
if (origin.startsWith("https:")) assert(/; Secure/i.test(setCookie));
const Cookie = setCookie.split(";")[0];
const auth = (path, options = {}) => request(path, { ...options, headers: { ...options.headers, Cookie } });
assert.equal((await auth("/admin")).status, 200);
const studio = await (await auth("/admin")).text();
assert(studio.includes("visual-editor"));
assert(!studio.includes("Sign in to your workspace"));
const snapshot = await (await auth("/api/cms")).json();
assert.equal(snapshot.user.role, "publisher");
assert(snapshot.documents.every(d => ["milano","chillup","sippy"].includes(d.brand)) && ["milano-home","chillup-home","sippy-home","tropical-nectar"].every(id=>snapshot.documents.some(d=>d.id===id)));
for (const locale of ["en", "fa-AF", "ps-AF"]) {
  const response = await auth(`/${locale}/milano`);
  assert.equal(response.status, 200);
  const html = await response.text();
  assert(html.includes("milano-new"));
  assert(html.includes(`href="/${locale}/milano" aria-current="page"`));
  const chill=await auth(`/${locale}/chillup`);assert.equal(chill.status,200);assert((await chill.text()).includes("chillup-stage"));
  assert.equal((await auth(`/${locale}/sippy-home-english`)).status,200);
  for (const doc of snapshot.documents.filter(d=>d.kind==="product")){const res=await auth(`/${locale}/${doc.slug}`);assert.equal(res.status,200);assert((await res.text()).includes("sippy-refreshment-banner"));}
}
assert.equal((await auth("/api/cms", { method: "POST", headers: { Origin: "https://invalid.example", "Content-Type": "application/json" }, body: "{}" })).status, 403);
assert.equal((await auth("/api/cms", { method: "POST", headers: { Origin: origin, "Content-Type": "application/json" }, body: JSON.stringify({op:"user",data:{}}) })).status, 403);
for(const id of ["milano-home","chillup-home","sippy-home","tropical-nectar"]){
 const d=snapshot.drafts.find(d=>d.document_id===id&&d.locale==="en");
 const altered=structuredClone(d.content);altered.sections[0].visible=!altered.sections[0].visible;
 assert.equal((await auth("/api/cms",{method:"POST",headers:{Origin:origin,"Content-Type":"application/json"},body:JSON.stringify({op:"save",id,locale:"en",version:d.version,content:altered})})).status,403);
}
assert.equal((await auth("/api/uploads",{method:"POST",headers:{Origin:origin}})).status,403);
const files = await readdir("public", { recursive: true, withFileTypes: true });
let verified = 0;
const assets = files.filter(f => f.isFile() && !f.name.startsWith(".")).map(f => `${f.parentPath}/${f.name}`);
for (let start = 0; start < assets.length; start += 8) {
  await Promise.all(assets.slice(start,start+8).map(async file => {
    const relative = file.slice("public".length);
    const response = await auth(relative);
    assert.equal(response.status, 200, relative);
    const hash = b => createHash("sha256").update(b).digest("hex");
    assert.equal(hash(Buffer.from(await response.arrayBuffer())), hash(await readFile(file)), relative);
    verified++;
  }));
}
console.log(JSON.stringify({ origin, gate:true, wrongPinRejected:true, cmsWithoutSecondLogin:true, locales:3, scopedPublisher:true, unauthenticatedWritesRejected:true, assetsVerified:verified }));
