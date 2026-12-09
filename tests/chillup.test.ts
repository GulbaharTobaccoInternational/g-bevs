import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ensureSeed } from "../src/lib/cms/seed";
import { database } from "../src/lib/cms/db";
import { releaseChillup } from "../src/lib/cms/chillup-release";
import { getDraft, getPublished } from "../src/lib/cms/service";
import { locales, translationProgress } from "../src/lib/cms/model";
import { chillupSections, chillupFields } from "../src/lib/cms/chillup-2026";
import { activeDocument } from "../src/lib/site-mode";
import { milanoTextEditOnly } from "../src/lib/cms/milano-edit-policy";
test("Chillup release provides four editable, complete sections in each published language and leaves previous revisions intact", async () => {
  process.env.CMS_DATA_DIR = await mkdtemp(join(tmpdir(), "chillup-release-"));
  delete process.env.DATABASE_URL;
  await ensureSeed();
  const db = await database();
  const source = (await getDraft("chillup-home", "en")).content;
  for (const l of locales) {
    const draft = await getDraft("chillup-home", l);
    assert.deepEqual(
      (await getPublished("chillup-home", l))!.content,
      draft.content,
    );
    assert.equal(translationProgress(source, draft.content).percent, 100);
    assert.deepEqual(
      draft.content.sections.map((s) => s.id),
      chillupSections,
    );
    for (const s of draft.content.sections)
      for (const k of chillupFields(s.id)) assert(s.fields[k]?.trim());
    const rows = (
      await db.query(
        "SELECT field FROM content_field_sources WHERE document_id='chillup-home' AND section_id='citrus' AND field LIKE 'benefit%' AND review_status='needs-review' AND locale=$1",
        [l],
      )
    ).rows;
    assert.equal(rows.length, 10);
    const changed = structuredClone(draft.content);
    changed.sections[0].fields.heading += "!";
    assert(milanoTextEditOnly(draft.content, changed));
    changed.sections[0].visible = false;
    assert(!milanoTextEditOnly(draft.content, changed));
  }
  const before = (
    await db.query("SELECT * FROM publications ORDER BY document_id,locale")
  ).rows;
  await releaseChillup(db);
  assert.deepEqual(
    (await db.query("SELECT * FROM publications ORDER BY document_id,locale"))
      .rows,
    before,
  );
});
test("presentation routing admits the completed brand pages and Sippy products", () => {
  assert(activeDocument("milano-home"));
  assert(activeDocument("chillup-home"));
  assert(activeDocument("sippy-home"));
  assert(activeDocument("tropical-nectar"));
  for (const id of ["chillup-lemon-lime", undefined, "settings", "chillup"])
    assert(!activeDocument(id));
});
