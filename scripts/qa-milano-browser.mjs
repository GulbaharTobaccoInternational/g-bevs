import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require(
  process.env.PLAYWRIGHT_MODULE || "playwright-core",
);
const origin = process.env.QA_ORIGIN || "http://127.0.0.1:3000";
const sizes = [
  [1920, 1080],
  [1672, 941],
  [1440, 900],
  [1280, 800],
  [1024, 768],
  [768, 1024],
  [430, 932],
  [390, 844],
  [375, 812],
  [844, 390],
];
const languages = ["en", "fa-AF", "ps-AF"];

// Capture actual text ink rectangles after shaping, including wrapped RTL lines.
function measure() {
  const box = (e) => {
    const { x, y, width, height } = e.getBoundingClientRect();
    return [x, y + window.scrollY, width, height].map(
      (n) => Math.round(n * 10) / 10,
    );
  };
  const problems = [];
  for (const section of document.querySelectorAll(".m-section")) {
    const bounds = section.getBoundingClientRect();
    const cans = [...section.querySelectorAll(".m-can,.m-motion-can")].map(
      (e) => e.getBoundingClientRect(),
    );
    for (const c of cans) {
      if (
        c.left < bounds.left - 1 ||
        c.right > bounds.right + 1 ||
        c.top < bounds.top - 1 ||
        c.bottom > bounds.bottom + 1
      )
        problems.push(section.id + " clips a can");
    }
    for (const field of section.querySelectorAll("[data-content]")) {
      const range = document.createRange();
      range.selectNodeContents(field);
      for (const r of range.getClientRects()) {
        if (!r.width || !r.height) continue;
        if (
          r.left < bounds.left - 2 ||
          r.right > bounds.right + 2 ||
          r.top < bounds.top - 2 ||
          r.bottom > bounds.bottom + 2
        )
          problems.push(field.dataset.content + " outside section");
        if (
          cans.some(
            (c) =>
              Math.min(r.right, c.right) - Math.max(r.left, c.left) > 3 &&
              Math.min(r.bottom, c.bottom) - Math.max(r.top, c.top) > 3,
          )
        )
          problems.push(field.dataset.content + " touches a can");
      }
    }
  }
  return {
    fixed: [
      ...document.querySelectorAll(
        ".stage-logo,.stage-controls,.m-can,.m-motion-can",
      ),
    ].map(box),
    problems,
    overflow: document.documentElement.scrollWidth > innerWidth,
    missing: [...document.images]
      .filter((i) => !i.naturalWidth)
      .map((i) => i.getAttribute("src")),
  };
}

assert(
  process.env.SITE_ACCESS_PIN,
  "Supply SITE_ACCESS_PIN in the environment.",
);
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || "chrome",
  headless: true,
});
try {
  const ctx = await browser.newContext();
  const p = await ctx.newPage(),
    initial = new Map(),
    errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  for (const l of languages) {
    await p.goto(origin + "/" + l + "/milano");
    assert.equal(await p.locator(".m-section").count(), 4);
    assert.equal(await p.locator(".m-motion-can").count(), 5);
    for (const [width, height] of sizes) {
      await p.setViewportSize({ width, height });
      await p.evaluate(async () => {
        scrollTo({ top: 0, behavior: "instant" });
        await document.fonts.ready;
        await Promise.all([...document.images].map((i) => i.decode()));
      });
      const result = await p.evaluate(measure),
        name = l + " at " + width + " × " + height;
      assert.deepEqual(result.problems, [], name);
      assert.deepEqual(result.missing, [], name);
      assert.equal(result.overflow, false, name);
      if (l === "en") initial.set(width, result.fixed);
      else
        assert.deepEqual(
          result.fixed,
          initial.get(width),
          name + " artwork or header moved",
        );
    }
  }
  // Authenticate only after checking the public layouts.
  const login = await ctx.request.post(origin + "/api/site-access", {
    headers: { Origin: origin },
    data: { pin: process.env.SITE_ACCESS_PIN },
  });
  assert.equal(login.status(), 200);
  const site = p.frameLocator(".ve-stage iframe"),
    edits = [];
  await ctx.route("**/api/cms", (route) => {
    if (route.request().method() === "GET") return route.continue();
    edits.push(route.request().method());
    return route.abort();
  });
  await p.goto(origin + "/admin");
  await site.locator(".sippy-page").waitFor();
  assert.equal(await p.locator(".ve-tools select").count(), 2);
  assert.equal(await p.locator(".cms-sidebar,.m-studio,.ve-page").count(), 0);
  let checks = 0;
  for (const width of [1440, 390]) {
    await p.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    for (const [brand, selector, key] of [
      ["sippy-home", ".sippy-page", "intro.button"],
      ["chillup-home", ".chillup-stage", "moments.coolBody"],
      ["milano-home", ".milano-new", "hero.heading"],
    ]) {
      await p.selectOption(".ve-brand", brand);
      await site.locator(selector).waitFor();
      for (const locale of languages) {
        await p.selectOption(".ve-language", locale);
        const root = site.locator('.website-backdrop[lang="' + locale + '"]');
        await root.waitFor();
        const field = root.locator('[data-content="' + key + '"]');
        const original = await field.textContent();
        const pencil = site.locator('[data-pencil="' + key + '"]');
        await pencil.waitFor();
        assert.equal(
          await site
            .locator(
              '[data-document="navigation"],[data-document="settings"],[data-pencil$=".backToTop"],[data-pencil="hero.footerTitle"],[data-pencil="classic.eyebrow"]',
            )
            .count(),
          0,
        );
        await pencil.click();
        const popup = p.getByRole("dialog");
        await popup.waitFor();
        assert.equal(await popup.locator("details[open]").count(), 0);
        const input = popup.getByRole("textbox");
        assert.equal(await input.inputValue(), original);
        await input.fill(original + "!");
        assert.equal(await field.textContent(), original + "!");
        assert.equal(
          await popup.locator(".ve-sample > div").textContent(),
          original + "!",
        );
        await popup.locator("summary").click();
        assert.equal(await popup.locator("fieldset select").count(), 5);
        await popup.locator(".ve-actions button").first().click();
        await popup.waitFor({ state: "detached" });
        assert.equal(await field.textContent(), original);
        await root.evaluate((n) =>
          n.ownerDocument.defaultView.scrollTo({ top: 0, behavior: "instant" }),
        );
        checks++;
      }
    }
  }
  await p.reload();
  await site.locator('.website-backdrop[lang="ps-AF"] .milano-new').waitFor();
  await p.locator(".ve-view").click();
  await p.waitForURL(origin + "/ps-AF/milano");
  assert.equal(await p.locator(".visual-editor,[data-pencil]").count(), 0);
  assert.deepEqual(edits, []);
  assert.deepEqual(errors, []);
  console.log(
    "30 Milano layouts and",
    checks,
    "on-page previews, cancellations, reload and exit passed.",
  );
} finally {
  await browser.close();
}
