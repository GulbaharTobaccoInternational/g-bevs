import { randomUUID } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { applyChillup2026, claimField } from "./chillup-2026";
import { contentSchema, locales, type Content } from "./model";
import { type Database } from "./db";
import { type FieldSource } from "./translation-metadata";
const doc = "chillup-home";
/** Explicit, repeat-safe content release. Previous publications remain in revisions. */
export async function releaseChillup(db: Database) {
  return db.transaction(async (tx) => {
    await tx.query("LOCK TABLE schema_migrations IN EXCLUSIVE MODE");
    if (
      (await tx.query("SELECT version FROM schema_migrations WHERE version=4"))
        .rows.length
    )
      return;
    const sources = (
      await tx.query<FieldSource>(
        "SELECT * FROM content_field_sources WHERE document_id=$1",
        [doc],
      )
    ).rows;
    for (const locale of locales) {
      const row = (
        await tx.query<{
          content: Content;
          published: Content;
          status: string;
        }>(
          "SELECT d.content,r.content AS published,d.status FROM drafts d JOIN publications p USING(document_id,locale) JOIN revisions r ON p.revision_id=r.id WHERE d.document_id=$1 AND d.locale=$2 FOR UPDATE OF d",
          [doc, locale],
        )
      ).rows[0];
      if (
        !row ||
        row.status !== "published" ||
        !isDeepStrictEqual(row.content, row.published)
      )
        throw Error(
          "Chillup has an unpublished edition in " +
            locale +
            ". Preserve it before applying the reference release.",
        );
      const content = contentSchema.parse(
        applyChillup2026(structuredClone(row.content), locale),
      );
      const records = [];
      for (const [i, s] of content.sections.entries())
        for (const [field, value] of Object.entries(s.fields)) {
          if (!value.trim())
            throw Error("Missing " + locale + " " + s.id + "." + field);
          const old = sources.find(
            (x) =>
              x.locale === locale && x.section_id === s.id && x.field === field,
          );
          const isClaim = claimField(s.id, field),
            duplicate =
              s.id === "moments" && field === "coolBody" && locale !== "fa-AF",
            completed =
              locale === "ps-AF" && s.id === "pure" && field === "side3Body";
          if (locale === "fa-AF" && old && !isClaim) continue;
          const reference =
            locale === "fa-AF"
              ? old?.source_reference || "Existing Dari edition"
              : "Chillup Reference PDF, p. " +
                (i * 2 + (locale === "en" ? 1 : 2));
          records.push({
            section_id: s.id,
            field,
            value,
            source:
              locale === "fa-AF"
                ? old?.source || "ai-translation"
                : completed
                  ? "ai-corrected"
                  : "company-pdf",
            original_value: old?.original_value ?? old?.value ?? null,
            source_reference:
              reference +
              (isClaim
                ? " | Company substantiation required."
                : duplicate
                  ? " | Caption repeated in the approved artwork."
                  : completed
                    ? " | Clipped source sentence completed from the English parallel."
                    : ""),
            review_status:
              isClaim || duplicate || completed
                ? "needs-review"
                : locale === "fa-AF"
                  ? old?.review_status || "needs-review"
                  : "company-provided",
          });
        }
      const revision = randomUUID();
      await tx.query(
        "INSERT INTO revisions(id,document_id,locale,content,action) VALUES($1,$2,$3,$4,'Chillup reference release')",
        [revision, doc, locale, JSON.stringify(content)],
      );
      await tx.query(
        "UPDATE publications SET revision_id=$3 WHERE document_id=$1 AND locale=$2",
        [doc, locale, revision],
      );
      await tx.query(
        "UPDATE drafts SET content=$3, version=version+1, updated_at=now() WHERE document_id=$1 AND locale=$2",
        [doc, locale, JSON.stringify(content)],
      );
      await tx.query(
        `INSERT INTO content_field_sources(document_id,locale,section_id,field,value,source,original_value,source_reference,review_status)
 SELECT $1,$2,x.* FROM jsonb_to_recordset($3::jsonb) AS x(section_id text,field text,value text,source text,original_value text,source_reference text,review_status text)
 ON CONFLICT(document_id,locale,section_id,field) DO UPDATE SET value=excluded.value,source=excluded.source,original_value=excluded.original_value,source_reference=excluded.source_reference,review_status=excluded.review_status,updated_at=now()`,
        [doc, locale, JSON.stringify(records)],
      );
    }
    for (const [family, weight, rtl] of [
      ["MarkerFelt-Thin", "400", false],
      ["MarkerFelt-Wide", "700", false],
      ["Gotham-Black", "900", false],
      ["Gotham-Bold", "700", false],
      ["Gotham-Medium", "500", false],
      ["RedHatDisplay-Regular", "400", false],
      ["BahijFedraArabic-Regular", "400", true],
      ["BahijHelveticaNeue-Roman", "400", true],
    ] as const) {
      const id = "chillup-" + family,
        src = "/fonts/chillup/" + family + ".woff2",
        name = "Chillup · " + family;
      await tx.query(
        "INSERT INTO media(id,name,src,mime,bytes,kind,metadata) VALUES($1,$2,$3,'font/woff2',0,'font',$4) ON CONFLICT(src) DO NOTHING",
        [
          id,
          name,
          src,
          JSON.stringify({
            id,
            name,
            family,
            src,
            weight,
            locales: rtl ? ["ps-AF", "fa-AF"] : ["en"],
            licensed: true,
          }),
        ],
      );
    }
    await tx.query("INSERT INTO schema_migrations(version) VALUES(4)");
  });
}
