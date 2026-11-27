/** Import reviewed source mappings into the local CMS. Stop the local server first. */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { z } from "zod";
import { database } from "../src/lib/cms/db";
import { initialDocuments } from "../src/lib/cms/seed";
import {
  contentSchema,
  locales,
  type Draft,
  type User,
} from "../src/lib/cms/model";
import {
  getDraft,
  getPublished,
  publish,
  saveDraft,
} from "../src/lib/cms/service";
import {
  readTextField,
  recordFieldSource,
  writeTextField,
  type FieldSource,
  type TextSourceRecord,
} from "../src/lib/cms/translation-metadata";
const recordSchema = z.object({
  documentId: z.string(),
  sectionId: z.string(),
  field: z.string(),
  locale: z.enum(locales),
  value: z.string(),
  source: z.enum([
    "company-pdf",
    "company-powerpoint",
    "ai-translation",
    "ai-corrected",
    "manual",
  ]),
  originalValue: z.string().optional(),
  sourceReference: z.string().optional(),
  reviewStatus: z
    .enum(["company-provided", "needs-review", "approved"])
    .default("needs-review"),
  initialValues: z.array(z.string()).optional(),
});
async function main() {
  if (process.env.DATABASE_URL)
    throw Error(
      "Translation import is restricted to the local review database. No live production publication is authorized.",
    );
  const records = z
    .array(recordSchema)
    .parse(
      JSON.parse(
        await readFile(
          process.argv[2] || "docs/translations/translations.json",
          "utf8",
        ),
      ),
    ) as TextSourceRecord[];
  const keys = new Set<string>();
  for (const r of records) {
    const key = JSON.stringify([r.documentId, r.sectionId, r.field, r.locale]);
    if (keys.has(key))
      throw Error(`Duplicate translation source mapping: ${key}`);
    keys.add(key);
  }
  const db = await database();
  const user = (
    await db.query<User>(
      "SELECT * FROM users WHERE role='administrator' AND active=true LIMIT 1",
    )
  ).rows[0];
  if (!user) throw Error("A local administrator is required.");
  const drafts = (await db.query<Draft>("SELECT * FROM drafts")).rows;
  const publications = (await db.query("SELECT * FROM publications")).rows;
  const sources = (
    await db.query<FieldSource>("SELECT * FROM content_field_sources")
  ).rows;
  await mkdir(".data/translation-backups", { recursive: true });
  const backup = `.data/translation-backups/${Date.now()}.json`;
  await writeFile(backup, JSON.stringify({ drafts, publications, sources }), {
    mode: 0o600,
  });
  // Only explicitly retained default snapshots qualify for replacement. Private
  // draft backups may contain authored edits, so they are never seed baselines.
  const seedSets = [
    new Map(initialDocuments().map((x) => [x.doc.id, x.content])),
  ];
  for (const filename of [
    "docs/visual-correction/previous-seed.json",
    "docs/translations/english-seed.json",
  ]) {
    try {
      const entries = JSON.parse(await readFile(filename, "utf8")) as {
        doc: { id: string };
        content: import("../src/lib/cms/model").Content;
      }[];
      seedSets.push(new Map(entries.map((x) => [x.doc.id, x.content])));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }
  }
  const reviewAudit: {
    documentId: string;
    sectionId: string;
    field: string;
    locale: string;
    reason: string;
    current?: string;
    proposed: string;
  }[] = [];
  let imported = 0,
    preserved = 0,
    unchanged = 0,
    unmapped = 0,
    published = 0;
  const groups = new Map<string, TextSourceRecord[]>();
  for (const r of records) {
    const key = JSON.stringify([r.documentId, r.locale]);
    const group = groups.get(key) || [];
    group.push(r);
    groups.set(key, group);
  }
  // English first ensures shared section structures and required public copy are ready.
  for (const group of [...groups.values()].sort(
    (a, b) => Number(b[0].locale === "en") - Number(a[0].locale === "en"),
  )) {
    const { documentId: id, locale } = group[0];
    if (!drafts.some((d) => d.document_id === id && d.locale === locale)) {
      unmapped += group.length;
      continue;
    }
    const draft = await getDraft(id, locale);
    if (draft.status === "archived") {
      preserved += group.length;
      continue;
    }
    const next = structuredClone(draft.content);
    // Font IDs are shared configuration, never translated copy. Older blank
    // translations may have lost these IDs; fill empty slots without replacing
    // an editor's chosen font. Coverage validation still runs when publishing.
    if (id === "settings" && locale !== "en") {
      const englishFonts = (await getDraft(id, "en")).content.sections.find(
        (s) => s.id === "fonts",
      );
      const targetFonts = next.sections.find((s) => s.id === "fonts");
      if (englishFonts && targetFonts)
        for (const [key, value] of Object.entries(englishFonts.fields)) {
          if (!targetFonts.fields[key]?.trim() && value.trim())
            targetFonts.fields[key] = value;
        }
    }
    const accepted: TextSourceRecord[] = [];
    for (const r of group) {
      const current = readTextField(next, r.sectionId, r.field);
      if (current === undefined) {
        unmapped++;
        reviewAudit.push({
          documentId: id,
          sectionId: r.sectionId,
          field: r.field,
          locale,
          reason: "No matching CMS field",
          proposed: r.value,
        });
        continue;
      }
      const old = sources.find(
        (s) =>
          s.document_id === id &&
          s.locale === locale &&
          s.section_id === r.sectionId &&
          s.field === r.field,
      );
      const designatedSeeds =
        locale === "en"
          ? seedSets
              .map((set) => set.get(id))
              .filter((x) => !!x)
              .map((seed) => readTextField(seed!, r.sectionId, r.field))
          : [];
      const safe =
        old?.source !== "manual" &&
        (!current.trim() ||
          current === r.value ||
          (!!old && current === old.value) ||
          designatedSeeds.includes(current) ||
          r.initialValues?.includes(current));
      if (!safe) {
        preserved++;
        reviewAudit.push({
          documentId: id,
          sectionId: r.sectionId,
          field: r.field,
          locale,
          reason:
            old?.source === "manual"
              ? "Preserved manual CMS edit"
              : "Preserved unmatched nonempty field",
          current,
          proposed: r.value,
        });
        continue;
      }
      accepted.push(r);
      if (current === r.value) {
        unchanged++;
        continue;
      }
      if (!writeTextField(next, r.sectionId, r.field, r.value)) {
        unmapped++;
        accepted.pop();
        continue;
      }
      imported++;
    }
    contentSchema.parse(next);
    const changed = JSON.stringify(next) !== JSON.stringify(draft.content);
    if (changed)
      await saveDraft(user, id, locale, next, draft.version, "draft", "import");
    await db.transaction(async (tx) => {
      for (const r of accepted) await recordFieldSource(tx, r);
    });
  }
  // Publish only to local language editions of pages already public in English.
  // Unpublished business templates and archived editions remain private.
  const refreshed = (await db.query<Draft>("SELECT * FROM drafts")).rows;
  const publicationFailures: string[] = [];
  for (const draft of refreshed) {
    if (draft.status === "archived") continue;
    const enBefore = drafts.find(
      (x) => x.document_id === draft.document_id && x.locale === "en",
    );
    const wasPublic = publications.some(
      (p: any) => p.document_id === draft.document_id && p.locale === "en",
    );
    if (!wasPublic || enBefore?.status !== "published") continue;
    const current = await getPublished(draft.document_id, draft.locale);
    if (
      current &&
      JSON.stringify(current.content) === JSON.stringify(draft.content)
    )
      continue;
    try {
      await publish(user, draft.document_id, draft.locale, draft.version);
      published++;
    } catch (error) {
      publicationFailures.push(
        `${draft.document_id}/${draft.locale}: ${(error as Error).message}`,
      );
    }
  }
  const audit = backup.replace(/\.json$/, "-audit.json");
  await writeFile(audit, JSON.stringify(reviewAudit, null, 2), { mode: 0o600 });
  console.log(
    JSON.stringify({
      imported,
      preserved,
      unchanged,
      unmapped,
      published,
      publicationFailures,
      backup,
      audit,
    }),
  );
  if (unmapped || publicationFailures.length) process.exitCode = 1;
}
main()
  .then(() => process.exit(process.exitCode || 0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
