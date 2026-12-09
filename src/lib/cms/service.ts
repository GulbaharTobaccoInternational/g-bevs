import { BRAND_PREVIEW_MODE, activeDocument } from "../site-mode";
import { randomUUID } from "node:crypto";
import { recordManualTextChanges } from "./translation-metadata";
import { z } from "zod";
import { database, type SQL } from "./db";
import { ensureSeed } from "./seed";
import { audit, HttpError, passwordHash } from "./auth";
import {
  blankTranslation,
  contentSchema,
  locales,
  permitted,
  roles,
  translationProgress,
  type Content,
  type Document,
  type Draft,
  type Font,
  type Locale,
  type User,
} from "./model";
export async function listDocuments() {
  await ensureSeed();
  return (
    await (
      await database()
    ).query<Document>("SELECT * FROM documents ORDER BY position,name")
  ).rows;
}
export async function getDocument(id: string) {
  await ensureSeed();
  const d = (
    await (
      await database()
    ).query<Document>("SELECT * FROM documents WHERE id=$1", [id])
  ).rows[0];
  if (!d) throw new HttpError(404, "Content not found.");
  return d;
}
export async function getDraft(id: string, locale: Locale, sql?: SQL) {
  const db = sql || (await database());
  return (
    await db.query<Draft>(
      "SELECT d.*,p.revision_id AS published_id FROM drafts d LEFT JOIN publications p ON p.document_id=d.document_id AND p.locale=d.locale WHERE d.document_id=$1 AND d.locale=$2",
      [id, locale],
    )
  ).rows[0];
}
export async function getPublished(id: string, locale: Locale) {
  await ensureSeed();
  return (
    (
      await (
        await database()
      ).query<{ content: Content; created_at: string }>(
        "SELECT r.content,r.created_at FROM publications p JOIN revisions r ON p.revision_id=r.id WHERE p.document_id=$1 AND p.locale=$2",
        [id, locale],
      )
    ).rows[0] || null
  );
}
export async function fonts() {
  await ensureSeed();
  return (
    await (
      await database()
    ).query<{ metadata: Font }>(
      "SELECT metadata FROM media WHERE kind='font' ORDER BY name",
    )
  ).rows.map((x) => x.metadata);
}
async function authorize(
  user: User,
  id: string,
  action: "edit" | "publish" = "edit",
) {
  const doc = await getDocument(id);
  if (!permitted(user, doc, action))
    throw new HttpError(
      403,
      action === "publish"
        ? "Only an authorized publisher or administrator can publish."
        : "You cannot edit this content.",
    );
  return doc;
}
async function validatePublish(
  tx: SQL,
  id: string,
  locale: Locale,
  content: Content,
) {
  if (!content.title.trim())
    throw new HttpError(400, "A page title is required.");
  const en = await getDraft(id, "en", tx);
  if (
    locale !== "en" &&
    translationProgress(en.content, content).percent !== 100
  )
    throw new HttpError(
      400,
      "Complete all source text and image descriptions before publishing this language.",
    );
  const source = en.content;
  for (const section of source.sections.filter(
    (s) => s.visible && s.id !== "fonts",
  )) {
    const target = content.sections.find((s) => s.id === section.id);
    if (target?.visible)
      for (const [k, v] of Object.entries(section.fields))
        if (k !== "editorNote" && v.trim() && !target.fields[k]?.trim())
          throw new HttpError(400, `Complete ${target.name}: ${k}.`);
  }
  for (const section of content.sections) {
    if (id === "settings" && section.id === "fonts") {
      for (const [key, supportedLocale] of [
        ["english", "en"],
        ["dari", "fa-AF"],
        ["pashto", "ps-AF"],
      ] as const) {
        const selected = section.fields[key];
        if (!selected) continue;
        const font = (
          await tx.query<{ metadata: Font }>(
            "SELECT metadata FROM media WHERE id=$1 AND kind='font'",
            [selected],
          )
        ).rows[0];
        if (!font?.metadata.locales.includes(supportedLocale))
          throw new HttpError(
            400,
            `Choose a font with verified ${supportedLocale} coverage.`,
          );
      }
    }
    for (const m of Object.values(section.media)) {
      if (
        !(await tx.query("SELECT id FROM media WHERE src=$1", [m.src])).rows
          .length
      )
        throw new HttpError(400, `Missing media in ${section.name}.`);
    }
    for (const t of [
      section.typography,
      ...Object.values(section.elementTypography),
      content.typography,
    ])
      if (t.font) {
        const f = (
          await tx.query<{ metadata: Font }>(
            "SELECT metadata FROM media WHERE id=$1 AND kind='font'",
            [t.font],
          )
        ).rows[0];
        if (!f || !f.metadata.locales.includes(locale))
          throw new HttpError(
            400,
            `The selected font does not support ${locale}.`,
          );
      }
  }
}
export async function saveDraft(
  user: User,
  id: string,
  locale: Locale,
  input: unknown,
  version: number,
  status: "draft" | "review" = "draft",
  origin: "manual" | "import" = "manual",
) {
  await authorize(user, id);
  const content = contentSchema.parse(input);
  const db = await database();
  return db.transaction(async (tx) => {
    const row = (
      await tx.query<Draft>(
        "SELECT * FROM drafts WHERE document_id=$1 AND locale=$2 FOR UPDATE",
        [id, locale],
      )
    ).rows[0];
    if (row.version !== version)
      throw new HttpError(
        409,
        "Someone saved a newer version. Reload the page before editing again.",
      );
    const source = (await getDraft(id, "en", tx)).content;
    // Fixed design slots cannot be removed or renamed by a translation edit.
    if (
      locale !== "en" &&
      source.sections.some((s) => !content.sections.some((t) => t.id === s.id))
    )
      throw new HttpError(
        400,
        "Translations must retain every source section.",
      );
    if (origin === "manual")
      await recordManualTextChanges(tx, id, locale, row.content, content);
    await tx.query(
      "UPDATE drafts SET content=$3,version=version+1,status=$4,updated_at=now() WHERE document_id=$1 AND locale=$2",
      [id, locale, JSON.stringify(content), status],
    );
    await tx.query(
      "INSERT INTO revisions(id,document_id,locale,content,action,actor_id) VALUES($1,$2,$3,$4,'save draft',$5)",
      [randomUUID(), id, locale, JSON.stringify(content), user.id],
    );
    if (locale === "en") {
      // New source slots must also appear in each translation editor, without
      // copying English prose or changing an already published translation.
      const template = blankTranslation(content);
      for (const other of locales.filter((l) => l !== "en")) {
        const translated = (
          await tx.query<Draft>(
            "SELECT * FROM drafts WHERE document_id=$1 AND locale=$2 FOR UPDATE",
            [id, other],
          )
        ).rows[0];
        const next = structuredClone(translated.content);
        for (const section of template.sections) {
          const existing = next.sections.find((s) => s.id === section.id);
          if (!existing) next.sections.push(section);
          else {
            for (const [key, value] of Object.entries(section.fields))
              if (
                !(key in existing.fields) ||
                (key === "editorNote" && !existing.fields[key])
              )
                existing.fields[key] = value;
            for (const [key, value] of Object.entries(section.media))
              if (!(key in existing.media)) existing.media[key] = value;
          }
        }
        if (JSON.stringify(next) !== JSON.stringify(translated.content)) {
          await tx.query(
            "UPDATE drafts SET content=$3,version=version+1,status='draft',updated_at=now() WHERE document_id=$1 AND locale=$2",
            [id, other, JSON.stringify(next)],
          );
          await tx.query(
            "INSERT INTO revisions(id,document_id,locale,content,action,actor_id) VALUES($1,$2,$3,$4,'sync source structure',$5)",
            [randomUUID(), id, other, JSON.stringify(next), user.id],
          );
        }
      }
    }
    await audit(
      tx,
      user.id,
      status === "review" ? "submit for review" : "save draft",
      id,
      locale,
    );
    return getDraft(id, locale, tx);
  });
}
export async function publish(
  user: User,
  id: string,
  locale: Locale,
  version: number,
) {
  await authorize(user, id, "publish");
  return (await database()).transaction(async (tx) => {
    const draft = (
      await tx.query<Draft>(
        "SELECT * FROM drafts WHERE document_id=$1 AND locale=$2 FOR UPDATE",
        [id, locale],
      )
    ).rows[0];
    if (draft.version !== version)
      throw new HttpError(409, "The draft changed. Reload before publishing.");
    const content = contentSchema.parse(draft.content);
    await validatePublish(tx, id, locale, content);
    const revision = randomUUID();
    await tx.query(
      "INSERT INTO revisions(id,document_id,locale,content,action,actor_id) VALUES($1,$2,$3,$4,'publish',$5)",
      [revision, id, locale, JSON.stringify(content), user.id],
    );
    await tx.query(
      "INSERT INTO publications(document_id,locale,revision_id) VALUES($1,$2,$3) ON CONFLICT(document_id,locale) DO UPDATE SET revision_id=excluded.revision_id",
      [id, locale, revision],
    );
    await tx.query(
      "UPDATE drafts SET status='published',version=version+1,updated_at=now() WHERE document_id=$1 AND locale=$2",
      [id, locale],
    );
    await audit(tx, user.id, "publish", id, locale, { revision });
    return getDraft(id, locale, tx);
  });
}
export async function restore(
  user: User,
  id: string,
  locale: Locale,
  revision: string,
  version: number,
) {
  await authorize(user, id);
  const row = (
    await (
      await database()
    ).query<{ content: Content }>(
      "SELECT content FROM revisions WHERE id=$1 AND document_id=$2 AND locale=$3",
      [revision, id, locale],
    )
  ).rows[0];
  if (!row) throw new HttpError(404, "Revision not found.");
  const restored = await saveDraft(user, id, locale, row.content, version);
  await audit(
    await database(),
    user.id,
    "restore revision to draft",
    id,
    locale,
    { revision },
  );
  return restored;
}
export async function archive(
  user: User,
  id: string,
  locale: Locale,
  version: number,
) {
  await authorize(user, id, "publish");
  if (["settings", "navigation", "home"].includes(id))
    throw new HttpError(400, "Essential website content cannot be archived.");
  return (await database()).transaction(async (tx) => {
    const d = (
      await tx.query<Draft>(
        "SELECT * FROM drafts WHERE document_id=$1 AND locale=$2 FOR UPDATE",
        [id, locale],
      )
    ).rows[0];
    if (d.version !== version)
      throw new HttpError(409, "The content changed. Reload first.");
    await tx.query(
      "DELETE FROM publications WHERE document_id=$1 AND locale=$2",
      [id, locale],
    );
    await tx.query(
      "UPDATE drafts SET status='archived',version=version+1,updated_at=now() WHERE document_id=$1 AND locale=$2",
      [id, locale],
    );
    await audit(tx, user.id, "archive", id, locale);
    return getDraft(id, locale, tx);
  });
}
export async function createDocument(user: User, input: unknown) {
  const value = z
    .object({
      name: z.string().min(1).max(120),
      slug: z.string().regex(/^[a-z0-9]+(?:[/-][a-z0-9]+)*$/),
      kind: z.enum(["page", "product", "brand"]),
      brand: z.string().nullable(),
    })
    .parse(input);
  if (value.kind === "brand" && user.role !== "administrator")
    throw new HttpError(403, "Only administrators can add brands.");
  if (
    ["admin", "api", "media", "en", "fa-af", "ps-af"].some(
      (x) => value.slug.split("/")[0] === x,
    )
  )
    throw new HttpError(400, "This URL is reserved.");
  if (value.brand) {
    const b = await getDocument(value.brand);
    if (b.kind !== "brand") throw new HttpError(400, "Select a brand.");
  }
  const id = randomUUID();
  const doc: Document = {
    ...value,
    id,
    position: (await listDocuments()).length,
  };
  if (!permitted(user, doc))
    throw new HttpError(403, "You cannot create content for this brand.");
  const content: Content = {
    title: value.name,
    description: "",
    theme:
      value.brand === "sippy"
        ? "sippy"
        : value.brand === "milano"
          ? "milano"
          : value.brand === "chillup"
            ? "chillup"
            : "neutral",
    visible: true,
    typography: {},
    sections: [
      {
        id: "hero",
        name: "Main content",
        layout: "hero",
        visible: true,
        order: 0,
        fields: { heading: value.name, body: "", button: "", href: "" },
        media: {},
        typography: {},
        elementTypography: {},
      },
    ],
  };
  await (
    await database()
  ).transaction(async (tx) => {
    await tx.query(
      "INSERT INTO documents(id,slug,kind,brand,name,position) VALUES($1,$2,$3,$4,$5,$6)",
      [id, value.slug, value.kind, value.brand, value.name, doc.position],
    );
    for (const locale of locales)
      await tx.query(
        "INSERT INTO drafts(document_id,locale,content) VALUES($1,$2,$3)",
        [
          id,
          locale,
          JSON.stringify(locale === "en" ? content : blankTranslation(content)),
        ],
      );
    await audit(tx, user.id, "create content", id);
  });
  return doc;
}
export async function upsertUser(actor: User, input: unknown) {
  if (actor.role !== "administrator")
    throw new HttpError(403, "Administrator access is required.");
  const data = z
    .object({
      id: z.string().optional(),
      email: z.email(),
      name: z.string().min(1).max(100),
      role: z.enum(roles),
      brands: z.array(z.string()).max(100),
      active: z.boolean(),
      password: z.string().max(256).optional(),
    })
    .parse(input);
  const id = data.id || randomUUID();
  if (actor.id === id && (!data.active || data.role !== "administrator"))
    throw new HttpError(
      400,
      "You cannot remove your own administrator access.",
    );
  for (const brand of data.brands)
    if ((await getDocument(brand)).kind !== "brand")
      throw new HttpError(400, "Invalid brand assignment.");
  if (!data.id && !data.password)
    throw new HttpError(400, "A password is required for a new user.");
  const hash = data.password ? await passwordHash(data.password) : null;
  await (
    await database()
  ).transaction(async (tx) => {
    await tx.query("LOCK TABLE users IN EXCLUSIVE MODE");
    if (data.id) {
      const exists = (
        await tx.query<User>("SELECT * FROM users WHERE id=$1", [id])
      ).rows[0];
      if (!exists) throw new HttpError(404, "User not found.");
      await tx.query(
        "UPDATE users SET email=$2,name=$3,role=$4,brands=$5,active=$6,password_hash=COALESCE($7,password_hash) WHERE id=$1",
        [
          id,
          data.email.toLowerCase(),
          data.name,
          data.role,
          JSON.stringify(data.brands),
          data.active,
          hash,
        ],
      );
      await tx.query("DELETE FROM sessions WHERE user_id=$1", [id]);
    } else
      await tx.query(
        "INSERT INTO users(id,email,name,role,brands,active,password_hash) VALUES($1,$2,$3,$4,$5,$6,$7)",
        [
          id,
          data.email.toLowerCase(),
          data.name,
          data.role,
          JSON.stringify(data.brands),
          data.active,
          hash,
        ],
      );
    await audit(
      tx,
      actor.id,
      data.id ? "update user" : "create user",
      null,
      null,
      { userId: id },
    );
  });
}
export async function dashboard(user: User) {
  const db = await database();
  const documents = (await listDocuments()).filter(
    (d) =>
      permitted(user, d) &&
      (!BRAND_PREVIEW_MODE ||
        user.role === "administrator" ||
        activeDocument(d.id)),
  );
  const ids = documents.map((d) => d.id);
  const drafts = (
    await db.query<Draft>(
      "SELECT d.*,p.revision_id AS published_id FROM drafts d LEFT JOIN publications p ON p.document_id=d.document_id AND p.locale=d.locale WHERE d.document_id=ANY($1::text[]) ORDER BY d.document_id,d.locale",
      [ids],
    )
  ).rows;
  const media = (await db.query("SELECT * FROM media ORDER BY created_at DESC"))
    .rows;
  const revisions = (
    await db.query(
      "SELECT r.id,r.document_id,r.locale,r.action,r.created_at,u.name AS actor FROM revisions r LEFT JOIN users u ON u.id=r.actor_id WHERE r.document_id=ANY($1::text[]) ORDER BY r.created_at DESC LIMIT 300",
      [ids],
    )
  ).rows;
  const activity = (
    await db.query(
      "SELECT a.*,u.name AS actor FROM activity a LEFT JOIN users u ON u.id=a.actor_id WHERE ($2::boolean OR a.document_id=ANY($1::text[])) ORDER BY a.created_at DESC LIMIT 100",
      [ids, user.role === "administrator"],
    )
  ).rows;
  const users =
    user.role === "administrator"
      ? (
          await db.query(
            "SELECT id,email,name,role,brands,active FROM users ORDER BY name",
          )
        ).rows
      : [];
  const shared: Record<string, Partial<Record<Locale, Content>>> = {};
  for (const d of (await listDocuments()).filter((d) =>
    ["settings", "navigation", "brand"].includes(d.kind),
  )) {
    shared[d.id] = {};
    for (const l of locales) {
      const p = await getPublished(d.id, l);
      if (p) shared[d.id][l] = p.content;
    }
  }
  return {
    user,
    documents,
    drafts,
    media,
    revisions,
    activity,
    users,
    shared,
    editorialReviews: (
      await db.query<{
        document_id: string;
        locale: Locale;
        section_id: string;
        field: string;
      }>(
        "SELECT document_id,locale,section_id,field FROM content_field_sources WHERE document_id=ANY($1::text[]) AND review_status='needs-review'",
        [ids],
      )
    ).rows,
    fieldSources:
      user.role === "administrator"
        ? (
            await db.query(
              "SELECT * FROM content_field_sources WHERE document_id=ANY($1::text[]) ORDER BY document_id,locale,section_id,field",
              [ids],
            )
          ).rows
        : [],
    fonts: await fonts(),
  };
}
