import { randomUUID } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { activeDocument } from "../site-mode";
import { database } from "./db";
import { audit, HttpError } from "./auth";
import {
  contentSchema,
  permitted,
  type User,
  type Content,
  type Document,
  type Draft,
} from "./model";
import { fonts, listDocuments, getDocument } from "./service";
import { recordManualTextChanges } from "./translation-metadata";
import {
  applyVisual,
  readVisual,
  visualEditSchema,
  type Edition,
} from "./visual-fields";

function mayPublish(user: User, doc: Document) {
  if (!user.active) return false;
  if (activeDocument(doc.id)) return permitted(user, doc, "publish");
  return (
    ["settings", "navigation", "home"].includes(doc.id) &&
    (user.role === "administrator" ||
      (user.id === "internal-brand-preview" && user.role === "publisher"))
  );
}

// The preview starts from the same live revisions as the site. Do not send
// private draft text, account details, or activity logs to this interface.
export async function visualSnapshot(user: User) {
  const all = await listDocuments();
  const documents = all.filter(
    (d) => mayPublish(user, d) && !["navigation", "settings"].includes(d.id),
  );
  const ids = [
    ...new Set([
      "settings",
      "navigation",
      ...documents.flatMap((d) => [d.id, d.brand || "home"]),
    ]),
  ];
  const editions = (
    await (
      await database()
    ).query<Edition>(
      `SELECT p.document_id AS id,p.locale,r.content,d.version FROM publications p
      JOIN revisions r ON r.id=p.revision_id JOIN drafts d ON d.document_id=p.document_id AND d.locale=p.locale
      WHERE p.document_id=ANY($1::text[])`,
      [ids],
    )
  ).rows;
  return {
    documents,
    editions,
    fonts: await fonts(),
    shared: all.some((d) => d.id === "navigation" && mayPublish(user, d)),
  };
}
export type VisualSnapshot = Awaited<ReturnType<typeof visualSnapshot>>;

export async function publishText(user: User, raw: unknown) {
  const edit = visualEditSchema.parse(raw);
  const { id, locale, version, section, field, value, typography } = edit;
  const denied = () =>
    new HttpError(403, "Only displayed website text can be edited.");
  if (!mayPublish(user, await getDocument(id))) throw denied();
  if (
    (field === "email" && !/^[^\s@?]+@[^\s@?]+\.[^\s@?]+$/.test(value)) ||
    (field === "phone" && !/^[+0-9 ()-]{5,36}$/.test(value))
  )
    throw new HttpError(400, "Invalid contact.");
  if (
    typography.font &&
    !(await fonts()).some(
      (f) => f.id === typography.font && f.locales.includes(locale),
    )
  )
    throw new HttpError(400, "Unsupported font.");
  return (await database()).transaction(async (tx) => {
    const row = (
      await tx.query<
        Pick<Draft, "version" | "content" | "status"> & { live: Content }
      >(
        `SELECT d.version,d.content,d.status,r.content AS live FROM drafts d
       JOIN publications p ON d.document_id=p.document_id AND d.locale=p.locale
       JOIN revisions r ON r.id=p.revision_id
       WHERE d.document_id=$1 AND d.locale=$2 FOR UPDATE OF d`,
        [id, locale],
      )
    ).rows[0];
    if (!row || row.version !== version)
      throw new HttpError(
        409,
        "Please reload the page to see the latest change.",
      );
    const before = readVisual({ id, locale, version, content: row.live }, edit);
    const draft = readVisual(
      { id, locale, version, content: row.content },
      edit,
    );
    if (!before || !draft) throw denied();
    if (
      value === before.value &&
      isDeepStrictEqual(typography, before.typography)
    )
      return { version };
    if (
      draft.value !== before.value ||
      !isDeepStrictEqual(draft.typography, before.typography)
    )
      throw new HttpError(409, "This text has a separate draft.");
    // Patch the two snapshots independently. A single click cannot publish
    // another field's pending work or copy an English draft to a translation.
    const live = contentSchema.parse(applyVisual(row.live, edit));
    const next = contentSchema.parse(applyVisual(row.content, edit));
    const revision = randomUUID();
    await recordManualTextChanges(tx, id, locale, row.content, next);
    await tx.query(
      "INSERT INTO revisions(id,document_id,locale,content,action,actor_id) VALUES($1,$2,$3,$4,'publish',$5)",
      [revision, id, locale, JSON.stringify(live), user.id],
    );
    await tx.query(
      "UPDATE publications SET revision_id=$3 WHERE document_id=$1 AND locale=$2",
      [id, locale, revision],
    );
    await tx.query(
      "UPDATE drafts SET content=$3, version=version+1,status=$4,updated_at=now() WHERE document_id=$1 AND locale=$2",
      [
        id,
        locale,
        JSON.stringify(next),
        isDeepStrictEqual(next, live) ? "published" : row.status,
      ],
    );
    await audit(tx, user.id, "publish text", id, locale, {
      section,
      field,
      revision,
    });
    return { version: version + 1 };
  });
}
