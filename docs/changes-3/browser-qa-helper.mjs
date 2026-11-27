// Run only inside cua_repl, with its documented browser/tab capabilities.
export const pages = [
  { id: "group", path: "" },
  { id: "sippy", path: "/sippy-home-english" },
  { id: "chillup", path: "/chillup" },
  { id: "milano", path: "/milano" },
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
  ].map((id) => ({ id, path: "/products/" + id })),
];

export async function capture({
  tab,
  viewport,
  fs,
  out,
  rows,
  locale,
  width,
  height,
  items,
  progress,
}) {
  await viewport.set({ width, height });
  const results = [];
  for (const item of items) {
    await tab.goto("http://127.0.0.1:3000/" + locale + item.path);
    await tab.playwright.domSnapshot();
    for (let n = 0; n < 40; n++) {
      if (
        await tab.playwright.evaluate(
          () =>
            scrollY + innerHeight >= document.documentElement.scrollHeight - 2,
        )
      )
        break;
      await tab.playwright
        .locator("body")
        .press("PageDown", { timeoutMs: 2000 });
      await tab.playwright.domSnapshot();
    }
    if (await tab.playwright.locator("footer h2").count())
      await tab.playwright.locator("footer h2").click({ timeoutMs: 3000 });
    await tab.playwright.waitForLoadState({
      state: "networkidle",
      timeoutMs: 8000,
    });
    const data = await tab.playwright.evaluate(() => {
      const rect = (e) => {
        if (!e) return null;
        const r = e.getBoundingClientRect();
        return { x: r.x, y: r.y + scrollY, w: r.width, h: r.height };
      };
      const intersects = (a, b) =>
        a.x < b.x + b.w - 2 &&
        a.x + a.w > b.x + 2 &&
        a.y < b.y + b.h - 2 &&
        a.y + a.h > b.y + 2;
      const campaigns = [...document.querySelectorAll(".br-section")].map(
        (s) => {
          const frame = rect(s.querySelector(".br-frame")),
            copy = rect(s.querySelector(".br-copy-zone"));
          const features = [...s.querySelectorAll("[data-feature-banner]")]
            .filter((e) => e.children.length)
            .map((e) => {
              const r = rect(e);
              return {
                class: e.className,
                rect: r,
                inside:
                  r.y >= frame.y - 2 && r.y + r.h <= frame.y + frame.h + 2,
                intersectsCopy: copy && intersects(copy, r),
                articles: [...e.querySelectorAll("article")].map((a) => ({
                  rect: rect(a),
                  direction: getComputedStyle(a).direction,
                  icon: rect(a.querySelector(".br-feature-icon")),
                })),
              };
            });
          return { id: s.id, frame, copy, features };
        },
      );
      return {
        path: location.pathname,
        width: innerWidth,
        height: innerHeight,
        docWidth: document.documentElement.scrollWidth,
        docHeight: document.documentElement.scrollHeight,
        shell: rect(document.querySelector(".website-shell")),
        background: getComputedStyle(
          document.querySelector(".website-backdrop"),
        ).backgroundColor,
        broken: [...document.images]
          .filter(
            (i) =>
              getComputedStyle(i).display !== "none" &&
              (!i.complete || !i.naturalWidth),
          )
          .map((i) => i.getAttribute("src")),
        clipped: [...document.querySelectorAll("h1,h2,h3")]
          .filter((e) => e.clientWidth && e.scrollWidth > e.clientWidth + 3)
          .map((e) => e.textContent),
        header: rect(document.querySelector(".site-header,.navigation")),
        controls: rect(
          document.querySelector(
            ".site-header-controls,.navigation .languages",
          ),
        ),
        pack: rect(document.querySelector(".slider-pack,.detail-pack")),
        footer: rect(document.querySelector("footer")),
        footerGBevs:
          document.querySelector("footer")?.textContent.includes("G-Bevs") ||
          false,
        drops: document.querySelectorAll("[data-water-droplet]").length,
        campaigns,
      };
    });
    if (
      data.width !== width ||
      data.height !== height ||
      data.path !== "/" + locale + item.path
    )
      throw Error("Wrong page or viewport");
    const row = { page: item.id, locale, build: "production", ...data };
    const index = rows.findIndex(
      (x) => x.page === row.page && x.locale === locale && x.width === width,
    );
    if (index < 0) rows.push(row);
    else rows[index] = row;
    await fs.writeFile(
      out +
        "/screenshots/final-" +
        locale +
        "-" +
        item.id +
        "-" +
        width +
        ".png",
      await tab.screenshot({ fullPage: true }),
    );
    await fs.writeFile(
      out + "/production-checks.json",
      JSON.stringify(rows, null, 2),
    );
    results.push(row);
    if (progress)
      progress({ page: item.id, locale, width, completed: rows.length });
  }
  return results;
}
