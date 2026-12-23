import { randomUUID } from "node:crypto";
import { isDeepStrictEqual as equal } from "node:util";
import { z } from "zod";
import { database, type SQL } from "./db";
import { activeDocument } from "../site-mode";
import { audit, HttpError } from "./auth";
import { requireGTI, authorizeActor } from "./accounts";
import {
  contentSchema,
  permitted,
  type User,
  type Typography,
  type Content,
  type Locale,
} from "./model";
import { fonts, listDocuments } from "./service";
import { recordManualTextChanges } from "./translation-metadata";
import {
  applyVisual,
  editable,
  readVisual,
  visualEditSchema,
  type Edition,
  type VisualEdit,
} from "./visual-fields";

type Base = Edition & { revision: string };
type Change = VisualEdit & {
  revision: string;
  previous: string;
  previousStyle: Typography;
  page: string;
  brand: string;
};
type Workspace = { version: number; changes: Change[]; parent: string | null };
export type Review = {
  id: string;
  author: string;
  mine: boolean;
  resubmitted: boolean;
  submitter: string;
  created: string;
  changes: Change[];
  status: "pending" | "approved" | "returned" | "rejected";
  reviewer: string | null;
  comment: string | null;
  decided: string | null;
  seen: boolean;
  parent: string | null;
};
const conflict = () =>
  new HttpError(
    409,
    "A newer version exists. Review the current content first.",
  );
const denied = () => new HttpError(403, "This action is not permitted.");
const pageKey = (e: { id: string; locale: Locale }) => e.id + "/" + e.locale;
const slot = (c: VisualEdit) => pageKey(c) + "/" + c.section + "/" + c.field;
const compare = (c: Change) =>
  c.value === c.previous && equal(c.typography, c.previousStyle);
const published = `SELECT p.document_id id,p.locale,p.revision_id revision,r.content,d.version,doc.name page,coalesce(doc.brand,'G-Bevs') brand
 FROM publications p JOIN revisions r ON r.id=p.revision_id JOIN drafts d ON (d.document_id,d.locale)=(p.document_id,p.locale) JOIN documents doc ON doc.id=p.document_id`;
async function current(tx: SQL, id: string, l: Locale, lock = false) {
  const row = (
    await tx.query<Base & { page: string; brand: string }>(
      published +
        " WHERE p.document_id=$1 AND p.locale=$2" +
        (lock ? " FOR UPDATE OF d,p" : ""),
      [id, l],
    )
  ).rows[0];
  if (!row || !row.content.visible) throw denied();
  return row;
}
async function workspace(tx: SQL, u: User) {
  const w = (
    await tx.query<Workspace>(
      "SELECT version,changes,parent FROM editorial_accounts WHERE user_id=$1",
      [u.id],
    )
  ).rows[0];
  if (!w) throw denied();
  return w;
}
async function reviews(tx: SQL, u: User, id?: string) {
  return (
    await tx.query<Review>(
      `SELECT q.*, q.author=$2 AS mine,
       EXISTS(SELECT 1 FROM review_requests later WHERE later.parent=q.id) AS resubmitted,
       a.name submitter,coalesce(d.status,'pending') status,d.comment,d.decided,d.seen,r.name reviewer FROM review_requests q JOIN users a ON a.id=q.author LEFT JOIN review_decisions d ON d.request_id=q.id LEFT JOIN users r ON r.id=d.reviewer WHERE ($1::boolean OR q.author=$2) AND ($3::text IS NULL OR q.id=$3) ORDER BY q.created DESC`,
      [u.role === "administrator", u.id, id ?? null],
    )
  ).rows;
}
async function review(tx: SQL, u: User, id: string) {
  const r = (await reviews(tx, u, id))[0];
  if (!r) throw denied();
  return r;
}
export async function overview(user: User) {
  const db = await database();
  const [requests, desk] = await Promise.all([
    reviews(db, user),
    workspace(db, user),
  ]);
  return { requests, desk };
}
export type Overview = Awaited<ReturnType<typeof overview>>;
export async function visualSnapshot(
  user: User,
  request?: string,
  revision?: string,
) {
  const documents = (await listDocuments()).filter(
    (d) => (d.id === "home" || activeDocument(d.id)) && permitted(user, d),
  );
  const ids = [
    ...new Set([
      "settings",
      "navigation",
      ...documents.flatMap((d) => [d.id, d.brand || "home"]),
    ]),
  ];
  const db = await database(),
    desk = await workspace(db, user);
  const editions = (
    await db.query<Base>(published + " WHERE p.document_id=ANY($1::text[])", [
      ids,
    ])
  ).rows;
  const changes = request
    ? (await review(db, user, request)).changes
    : revision
      ? []
      : desk.changes;
  if (revision) {
    const item = await historyEntry(user, revision);
    const e = editions.find(
      (e) => e.id === item.document_id && e.locale === item.locale,
    );
    if (!e) throw denied();
    e.content = item.content;
  }
  // A submission always previews its immutable base, even after a later approval.
  if (request) {
    const bases = (
      await db.query<{ id: string; content: Content }>(
        "SELECT id,content FROM revisions WHERE id=ANY($1::text[])",
        [changes.map((c) => c.revision)],
      )
    ).rows;
    for (const e of editions) {
      const change = changes.find((c) => pageKey(c) === pageKey(e));
      if (change)
        e.content = bases.find((b) => b.id === change.revision)!.content;
    }
  }
  for (const change of changes) {
    const e = editions.find((e) => pageKey(e) === pageKey(change));
    if (e && readVisual(e, change)) e.content = applyVisual(e.content, change);
  }
  return {
    documents,
    editions,
    fonts: await fonts(),
    desk,
    superAdmin: user.role === "administrator",
    preview: request || revision || null,
  };
}
export type VisualSnapshot = Awaited<ReturnType<typeof visualSnapshot>>;

function prepare(
  row: Base & { page: string; brand: string },
  edit: VisualEdit,
): Change {
  const original = readVisual(row, edit);
  if (!original) throw denied();
  return {
    ...edit,
    version: row.version,
    revision: row.revision,
    page: row.page,
    brand: row.brand,
    previous: original.value,
    previousStyle: original.typography,
  };
}
export const draftAction = z.discriminatedUnion("op", [
  z
    .object({
      op: z.literal("saveChange"),
      cursor: z.number().int(),
      base: z.string(),
      data: visualEditSchema,
    })
    .strict(),
  z
    .object({
      op: z.literal("discard"),
      cursor: z.number().int(),
      index: z.number().int().min(0),
    })
    .strict(),
  z
    .object({ op: z.literal("revise"), cursor: z.number().int(), id: z.uuid() })
    .strict(),
  z.object({ op: z.literal("submit"), cursor: z.number().int() }).strict(),
]);
export async function editWorkspace(user: User, raw: unknown) {
  const a = draftAction.parse(raw);
  if (a.op === "saveChange") {
    if (!editable(a.data) || a.data.typography.spacing !== undefined)
      throw denied();
    if (
      a.data.typography.font &&
      !(await fonts()).some(
        (f) =>
          f.id === a.data.typography.font && f.locales.includes(a.data.locale),
      )
    )
      throw denied();
  }
  return (await database()).transaction(async (tx) => {
    await authorizeActor(tx, user);
    const desk = await workspace(tx, user);
    if (desk.version !== a.cursor) throw conflict();
    let { changes, parent } = desk;
    let requestId: string | null = null;
    if (a.op === "saveChange") {
      const edit = a.data,
        row = await current(tx, edit.id, edit.locale, true);
      if (row.version !== edit.version || row.revision !== a.base)
        throw conflict();
      const patch = prepare(row, edit);
      const index = changes.findIndex((c) => slot(c) === slot(edit));
      if (index >= 0) changes.splice(index, 1);
      if (!compare(patch)) changes.push(patch);
      if (changes.length > 200)
        throw new HttpError(
          400,
          "Submit the first 200 changes before adding more.",
        );
      await audit(
        tx,
        user.id,
        "save private change",
        edit.id,
        edit.locale,
        patch,
      );
    } else if (a.op === "discard") {
      const removed = changes.splice(a.index, 1)[0];
      if (!removed) throw conflict();
      await audit(
        tx,
        user.id,
        "discard private change",
        removed.id,
        removed.locale,
        removed,
      );
    } else if (a.op === "revise") {
      const source = await review(tx, user, a.id);
      if (
        source.author !== user.id ||
        source.status !== "returned" ||
        source.resubmitted
      )
        throw denied();
      if (changes.length)
        throw new HttpError(409, "Submit or discard your current draft first.");
      parent = a.id;
      for (const c of source.changes) {
        const patch = prepare(await current(tx, c.id, c.locale), c);
        if (!compare(patch)) changes.push(patch);
      }
      await audit(tx, user.id, "revise submission", null, null, { parent });
    } else {
      if (!changes.length) throw conflict();
      for (const c of changes)
        if ((await current(tx, c.id, c.locale)).revision !== c.revision)
          throw conflict();
      requestId = randomUUID();
      await tx.query(
        "INSERT INTO review_requests(id,author,changes,parent) VALUES($1,$2,$3,$4)",
        [requestId, user.id, JSON.stringify(changes), parent],
      );
      await audit(tx, user.id, "submit for approval", null, null, {
        requestId,
        count: changes.length,
        parent,
      });
      changes = [];
    }
    const next = (
      await tx.query<Workspace>(
        "UPDATE editorial_accounts SET changes=$2,version=version+1,parent=$3 WHERE user_id=$1 RETURNING changes,version,parent",
        [user.id, JSON.stringify(changes), changes.length ? parent : null],
      )
    ).rows[0];
    return { desk: next, requestId };
  });
}
async function publish(
  tx: SQL,
  u: User,
  base: Base,
  changes: Change[],
  requestId: string,
  rollback = false,
) {
  requireGTI(u);
  const { id, locale } = base;
  const draft = (
    await tx.query<{ content: Content; status: string }>(
      "SELECT content,status FROM drafts WHERE document_id=$1 AND locale=$2",
      [id, locale],
    )
  ).rows[0];
  let live = base.content,
    next = draft.content;
  for (const c of changes) {
    if (c.revision !== base.revision || !readVisual(base, c)) throw conflict();
    const prior = readVisual({ ...base, content: next }, c);
    // Keep unrelated legacy work, including private text in this same field.
    if (
      prior &&
      prior.value === c.previous &&
      equal(prior.typography, c.previousStyle)
    )
      next = applyVisual(next, c);
    live = applyVisual(live, c);
  }
  contentSchema.parse(live);
  const revision = randomUUID();
  await recordManualTextChanges(tx, id, locale, draft.content, next);
  await tx.query(
    "INSERT INTO revisions(id,document_id,locale,content,action,actor_id) VALUES($1,$2,$3,$4,$5,$6)",
    [
      revision,
      id,
      locale,
      JSON.stringify(live),
      rollback ? "rollback" : "approval",
      u.id,
    ],
  );
  await tx.query(
    "UPDATE publications SET revision_id=$3 WHERE document_id=$1 AND locale=$2",
    [id, locale, revision],
  );
  await tx.query(
    "UPDATE drafts SET content=$3,version=version+1,status=$4,updated_at=now() WHERE document_id=$1 AND locale=$2",
    [
      id,
      locale,
      JSON.stringify(next),
      equal(next, live) ? "published" : draft.status,
    ],
  );
  await audit(
    tx,
    u.id,
    rollback ? "rollback" : "approve and publish",
    id,
    locale,
    { requestId, previous: base.revision, revision, changes },
  );
  return { id, locale, revision };
}
export const decision = z
  .object({
    id: z.uuid(),
    status: z.enum(["approved", "returned", "rejected"]),
    comment: z.string().trim().max(2000),
  })
  .strict();
export async function decide(user: User, raw: unknown) {
  requireGTI(user);
  const { id, status, comment } = decision.parse(raw);
  if (status !== "approved" && !comment)
    throw new HttpError(400, "Add feedback for the author.");
  return (await database()).transaction(async (tx) => {
    await authorizeActor(tx, user);
    await tx.query("SELECT id FROM review_requests WHERE id=$1 FOR UPDATE", [
      id,
    ]);
    const r = await review(tx, user, id);
    if (r.status !== "pending") throw conflict();
    const published = [];
    if (status === "approved") {
      // Consistent lock order avoids cycles when two requests span the same pages.
      for (const key of [...new Set(r.changes.map(pageKey))].sort()) {
        const group = r.changes.filter((c) => pageKey(c) === key),
          c = group[0];
        published.push(
          await publish(
            tx,
            user,
            await current(tx, c.id, c.locale, true),
            group,
            id,
          ),
        );
      }
    }
    await tx.query(
      "INSERT INTO review_decisions(request_id,reviewer,status,comment,published) VALUES($1,$2,$3,$4,$5)",
      [id, user.id, status, comment, JSON.stringify(published)],
    );
    await audit(tx, user.id, "decision " + status, null, null, {
      id,
      comment,
      published,
    });
    return { published };
  });
}
export async function seen(user: User, id: string) {
  await (
    await database()
  ).query(
    "UPDATE review_decisions SET seen=true WHERE request_id=$1 AND EXISTS(SELECT 1 FROM review_requests WHERE id=$1 AND author=$2)",
    [id, user.id],
  );
}
export async function comparison(user: User, id: string) {
  const db = await database(),
    r = await review(db, user, id);
  return (
    await db.query<Base>(published + " WHERE p.document_id=ANY($1::text[])", [
      r.changes.map((c) => c.id),
    ])
  ).rows.map((row) => ({
    id: row.id,
    locale: row.locale,
    revision: row.revision,
    values: r.changes
      .filter((c) => pageKey(c) === pageKey(row))
      .map((c) => readVisual(row, c)),
  }));
}
const historySQL = ` FROM revisions r JOIN documents d ON d.id=r.document_id LEFT JOIN users u ON u.id=r.actor_id LEFT JOIN publications p ON p.document_id=r.document_id AND p.locale=r.locale`;
const released = [
  "seed",
  "publish",
  "approval",
  "rollback",
  "Chillup reference release",
  "Sippy product banners",
];
export async function management(user: User) {
  requireGTI(user);
  const db = await database();
  const people = (
    await db.query<{
      id: string;
      name: string;
      email: string;
      active: boolean;
      invited: boolean;
      revoked: boolean;
    }>(
      "SELECT u.id,u.name,u.email,u.active,a.invitation IS NOT NULL invited,a.revoked FROM users u JOIN editorial_accounts a ON u.id=a.user_id WHERE u.role='editor' ORDER BY u.name",
    )
  ).rows;
  const history = (
    await db.query<{
      id: string;
      document_id: string;
      locale: Locale;
      page: string;
      action: string;
      created_at: string;
      actor: string;
      current: string;
      published: boolean;
      slug: string;
    }>(
      `SELECT r.id,r.document_id,r.locale,d.name page,d.slug,r.action,r.created_at,u.name actor,p.revision_id AS current,r.action=ANY($1::text[]) published${historySQL} ORDER BY r.created_at DESC`,
      [released],
    )
  ).rows;
  return { people, history };
}
export type Management = Awaited<ReturnType<typeof management>>;
export async function historyEntry(user: User, id: string) {
  requireGTI(user);
  const row = (
    await (
      await database()
    ).query<{
      document_id: string;
      locale: Locale;
      content: Content;
      action: string;
    }>("SELECT document_id,locale,content,action FROM revisions WHERE id=$1", [
      id,
    ])
  ).rows[0];
  if (!row) throw denied();
  return row;
}
export async function rollback(user: User, id: string, expected: string) {
  const prior = await historyEntry(user, id);
  if (
    !(activeDocument(prior.document_id) || prior.document_id === "home") ||
    !released.includes(prior.action)
  )
    throw denied();
  return (await database()).transaction(async (tx) => {
    await authorizeActor(tx, user);
    const row = await current(tx, prior.document_id, prior.locale, true);
    if (row.revision !== expected) throw conflict();
    const changes: Change[] = [];
    for (const section of prior.content.sections)
      for (const field of Object.keys(section.fields)) {
        const target = { id: row.id, section: section.id, field };
        const before = readVisual(row, target),
          old = readVisual({ ...row, content: prior.content }, target);
        if (!old || !before) continue;
        const patch = prepare(row, old);
        if (!compare(patch)) changes.push(patch);
      }
    if (!changes.length)
      throw new HttpError(
        400,
        "This version has no different editable text or typography.",
      );
    return { published: [await publish(tx, user, row, changes, id, true)] };
  });
}
