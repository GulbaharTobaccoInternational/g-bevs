import test from "node:test";
import assert from "node:assert/strict";
import { initialDocuments } from "../src/lib/cms/seed";
import { applySippyEdition } from "../src/lib/cms/sippy-release";
import { sippyProductOrder } from "../src/lib/sippy-catalog";
import type { FieldSource } from "../src/lib/cms/translation-metadata";

test("each Sippy product keeps its carton and receives both banner photographs", () => {
  const docs = initialDocuments();
  for (const id of sippyProductOrder) {
    const before = docs.find(({ doc }) => doc.id === id)!.content;
    const { content } = applySippyEdition(before, id, "en", []);
    const get = (key: string) => content.sections.find((s) => s.id === key)!;
    assert.deepEqual(
      get("hero").media.product,
      before.sections.find((s) => s.id === "hero")!.media.product,
    );
    assert(get("refreshment").media.bannerArt.src.endsWith(".webp"));
    assert(get("every-day").media.bannerArt.src.endsWith(".webp"));
    assert(get("every-day").fields.item5Title);
    if (id === "tropical-nectar")
      assert(get("hero").media.fruit3.src.endsWith("/grapes.webp"));
  }
});
test("the Sippy release preserves private revisions and reviewed words", () => {
  const id = "orange-nectar";
  const content = initialDocuments().find(({ doc }) => doc.id === id)!.content;
  const copy = structuredClone(content);
  const find = (c: typeof copy) =>
    c.sections.find((s) => s.id === "refreshment")!.fields;
  find(copy).heading = "Private heading from an editor";
  const protectedField = {
    field: "item1Title",
    section_id: "refreshment",
    review_status: "approved",
    source: "manual",
  } as FieldSource;
  const result = applySippyEdition(copy, id, "en", [protectedField]);
  assert.equal(find(result.content).heading, find(copy).heading);
  assert.equal(find(result.content).item1Title, find(content).item1Title);
  assert.notEqual(
    find(applySippyEdition(content, id, "en", []).content).heading,
    find(copy).heading,
  );
});
