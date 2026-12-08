import { claimField } from "./chillup-2026";
import type { Content, Locale } from "./model";
import type { SQL } from "./db";

export type TextSourceRecord = {
  documentId: string;
  sectionId: string;
  field: string;
  locale: Locale;
  value: string;
  source:
    | "company-pdf"
    | "company-powerpoint"
    | "ai-translation"
    | "ai-corrected"
    | "manual";
  originalValue?: string;
  sourceReference?: string;
  reviewStatus: "company-provided" | "needs-review" | "approved";
  initialValues?: string[];
};
export type FieldSource = {
  document_id: string;
  section_id: string;
  field: string;
  locale: Locale;
  value: string;
  source: TextSourceRecord["source"];
  original_value: string | null;
  source_reference: string | null;
  review_status: TextSourceRecord["reviewStatus"];
  updated_at: string;
};
export function contentTextFields(content: Content) {
  const out = [
    { sectionId: "$page", field: "title", value: content.title },
    { sectionId: "$page", field: "description", value: content.description },
  ];
  for (const section of content.sections) {
    if (section.id !== "fonts" && section.id !== "artwork") {
      for (const [field, value] of Object.entries(section.fields)) {
        if (field !== "editorNote" && !/(href|url|destination)$/i.test(field))
          out.push({ sectionId: section.id, field, value });
      }
    }
    for (const [slot, media] of Object.entries(section.media))
      out.push({
        sectionId: section.id,
        field: `media.${slot}.alt`,
        value: media.alt,
      });
  }
  return out;
}
export function readTextField(
  content: Content,
  sectionId: string,
  field: string,
) {
  return contentTextFields(content).find(
    (x) => x.sectionId === sectionId && x.field === field,
  )?.value;
}
export function writeTextField(
  content: Content,
  sectionId: string,
  field: string,
  value: string,
) {
  if (sectionId === "$page") {
    if (field === "title" || field === "description") {
      content[field] = value;
      return true;
    }
    return false;
  }
  const section = content.sections.find((x) => x.id === sectionId);
  if (!section) return false;
  const media = /^media\.(.+)\.alt$/.exec(field);
  if (media) {
    if (!section.media[media[1]]) return false;
    section.media[media[1]].alt = value;
    return true;
  }
  if (
    !(field in section.fields) ||
    field === "editorNote" ||
    section.id === "fonts" ||
    /(href|url|destination)$/i.test(field)
  )
    return false;
  section.fields[field] = value;
  return true;
}
export async function recordFieldSource(tx: SQL, record: TextSourceRecord) {
  await tx.query(
    `INSERT INTO content_field_sources(document_id,section_id,field,locale,value,source,original_value,source_reference,review_status)
     VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)
     ON CONFLICT(document_id,section_id,field,locale) DO UPDATE SET
       value=EXCLUDED.value,source=EXCLUDED.source,original_value=COALESCE(EXCLUDED.original_value,content_field_sources.original_value),
       source_reference=COALESCE(EXCLUDED.source_reference,content_field_sources.source_reference),review_status=EXCLUDED.review_status,updated_at=now()
     WHERE content_field_sources.value IS DISTINCT FROM EXCLUDED.value OR content_field_sources.source IS DISTINCT FROM EXCLUDED.source
       OR content_field_sources.review_status IS DISTINCT FROM EXCLUDED.review_status
       OR (EXCLUDED.original_value IS NOT NULL AND content_field_sources.original_value IS DISTINCT FROM EXCLUDED.original_value)
       OR (EXCLUDED.source_reference IS NOT NULL AND content_field_sources.source_reference IS DISTINCT FROM EXCLUDED.source_reference)`,
    [
      record.documentId,
      record.sectionId,
      record.field,
      record.locale,
      record.value,
      record.source,
      record.originalValue ?? null,
      record.sourceReference ?? null,
      record.reviewStatus,
    ],
  );
}
export async function recordManualTextChanges(
  tx: SQL,
  id: string,
  locale: Locale,
  before: Content,
  after: Content,
) {
  const previous = new Map(
    contentTextFields(before).map((x) => [
      `${x.sectionId}\u0000${x.field}`,
      x.value,
    ]),
  );
  for (const entry of contentTextFields(after)) {
    if (previous.get(`${entry.sectionId}\u0000${entry.field}`) === entry.value)
      continue;
    await recordFieldSource(tx, {
      documentId: id,
      sectionId: entry.sectionId,
      field: entry.field,
      locale,
      value: entry.value,
      source: "manual",
      reviewStatus:
        id === "chillup-home" && claimField(entry.sectionId, entry.field)
          ? "needs-review"
          : "approved",
    });
  }
}
