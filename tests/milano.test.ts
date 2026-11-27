import { test } from "node:test";
import assert from "node:assert/strict";
import { milanoTextEditOnly } from "../src/lib/cms/milano-edit-policy";
import { applyMilano2026 } from "../src/lib/cms/milano-2026";
import type { Content } from "../src/lib/cms/model";
const content: Content = {
  title: "Milano",
  description: "",
  visible: true,
  theme: "milano",
  typography: {},
  sections: [
    {
      id: "hero",
      name: "Own the Energy",
      layout: "hero",
      visible: true,
      order: 0,
      fields: { heading: "ENERGY", href: "/en/milano" },
      media: {
        can: {
          src: "/assets/can.webp",
          alt: "Milano",
          fit: "contain",
          x: 50,
          y: 50,
        },
      },
      typography: {},
      elementTypography: {},
    },
  ],
};
test("Milano staff may edit copy and typography together", () => {
  const after = structuredClone(content);
  after.sections[0].fields.heading = "YOUR ENERGY";
  after.sections[0].elementTypography.heading = { size: 100, weight: 700 };
  assert(milanoTextEditOnly(content, after));
});
test("Milano text policy rejects artwork, layout, links and field insertion", () => {
  for (const change of [
    (c: Content) => (c.sections[0].media.can.x = 30),
    (c: Content) => (c.sections[0].visible = false),
    (c: Content) => (c.sections[0].fields.href = "/en/chillup"),
    (c: Content) => (c.sections[0].fields.newField = "unsafe"),
    (c: Content) => c.sections.reverse().push(structuredClone(c.sections[0])),
  ]) {
    const after = structuredClone(content);
    change(after);
    assert(!milanoTextEditOnly(content, after));
  }
});
test("Redesign defaults replace old typography while keeping Dari independent", () => {
  const c = structuredClone(content);
  c.sections[0].fields.heading = "انرژی";
  c.sections[0].elementTypography.heading = { font: "noto-arabic", size: 20 };
  const after = applyMilano2026(c, "fa-AF");
  assert.equal(after.sections[0].fields.heading, "انرژی");
  assert.deepEqual(after.sections[0].elementTypography, {});
});
