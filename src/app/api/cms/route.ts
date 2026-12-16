import { publishText } from "@/lib/cms/visual-service";
import { requestUser } from "@/lib/cms/request-user";
import { z } from "zod";
import { checkOrigin, HttpError } from "@/lib/cms/auth";
import { locales } from "@/lib/cms/model";
import {
  archive,
  createDocument,
  dashboard,
  getDraft,
  publish,
  restore,
  saveDraft,
  upsertUser,
} from "@/lib/cms/service";
import { BRAND_PREVIEW_MODE, activeDocument } from "@/lib/site-mode";
import { milanoTextEditOnly } from "@/lib/cms/milano-edit-policy";
import { contentSchema } from "@/lib/cms/model";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const actionSchema = z.object({
  op: z.enum([
    "updateText",
    "save",
    "publish",
    "restore",
    "archive",
    "create",
    "user",
  ]),
  id: z.string().optional(),
  locale: z.enum(locales).default("en"),
  version: z.number().int().positive().optional(),
  content: z.unknown().optional(),
  status: z.enum(["draft", "review"]).optional(),
  revision: z.string().optional(),
  data: z.unknown().optional(),
});
async function user() {
  const u = await requestUser();
  if (!u) throw new HttpError(401, "Please sign in.");
  return u;
}
function failure(e: unknown) {
  return Response.json(
    {
      error:
        e instanceof HttpError
          ? e.message
          : e instanceof z.ZodError
            ? e.issues.map((x) => x.message).join(" ")
            : (e as { code?: string })?.code === "23505"
              ? "That URL or email is already in use."
              : "The operation could not be completed.",
    },
    { status: e instanceof HttpError ? e.status : 400 },
  );
}
export async function GET() {
  try {
    return Response.json(await dashboard(await user()), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (e) {
    return failure(e);
  }
}
export async function POST(request: Request) {
  try {
    checkOrigin(request);
    if (Number(request.headers.get("content-length")) > 1000000)
      throw new HttpError(413, "Content is too large.");
    const u = await user();
    const a = actionSchema.parse(await request.json());
    if (a.op === "updateText")
      return Response.json(await publishText(u, a.data));
    if (BRAND_PREVIEW_MODE && u.role !== "administrator") {
      if (!a.id || !activeDocument(a.id) || !["save", "publish"].includes(a.op))
        throw new HttpError(
          403,
          "This workspace permits brand text and typography editing only.",
        );
      if (a.op === "save") {
        const before = await getDraft(a.id, a.locale);
        if (
          !before ||
          !milanoTextEditOnly(before.content, contentSchema.parse(a.content))
        )
          throw new HttpError(
            403,
            "Images, links and layout are managed by the website design.",
          );
      }
    }
    if (a.op === "create")
      return Response.json({ document: await createDocument(u, a.data) });
    if (a.op === "user") {
      await upsertUser(u, a.data);
      return Response.json({ ok: true });
    }
    if (!a.id || !a.version)
      throw new HttpError(400, "A content ID and version are required.");
    if (a.op === "save")
      return Response.json({
        draft: await saveDraft(
          u,
          a.id,
          a.locale,
          a.content,
          a.version,
          a.status,
        ),
      });
    if (a.op === "publish")
      return Response.json({
        draft: await publish(u, a.id, a.locale, a.version),
      });
    if (a.op === "archive")
      return Response.json({
        draft: await archive(u, a.id, a.locale, a.version),
      });
    if (a.op === "restore" && a.revision)
      return Response.json({
        draft: await restore(u, a.id, a.locale, a.revision, a.version),
      });
    throw new HttpError(400, "Invalid action.");
  } catch (e) {
    return failure(e);
  }
}
