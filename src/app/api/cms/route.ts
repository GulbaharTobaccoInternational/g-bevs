import {
  historyEntry,
  decide,
  editWorkspace,
  management,
  overview,
  rollback,
  seen,
  comparison,
} from "@/lib/cms/visual-service";
import { requestUser } from "@/lib/cms/request-user";
import { z } from "zod";
import { checkOrigin, HttpError } from "@/lib/cms/auth";
import { manage } from "@/lib/cms/accounts";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
async function actor() {
  const user = await requestUser();
  if (!user) throw new HttpError(401, "Sign in required.");
  return user;
}
function failure(e: unknown) {
  if (e instanceof HttpError)
    return Response.json({ error: e.message }, { status: e.status });
  if (e instanceof z.ZodError || e instanceof SyntaxError)
    return Response.json(
      { error: "Check the submitted fields." },
      { status: 400 },
    );
  if ((e as { code?: string }).code === "23505")
    return Response.json(
      { error: "This item already exists." },
      { status: 409 },
    );
  return Response.json(
    { error: "Could not complete this operation." },
    { status: 500 },
  );
}
export async function GET(request: Request) {
  try {
    const user = await actor(),
      q = new URL(request.url).searchParams;
    if (q.has("revision"))
      return Response.json(
        await historyEntry(user, z.string().min(1).parse(q.get("revision"))),
      );
    if (q.has("management")) return Response.json(await management(user));
    if (q.has("compare"))
      return Response.json(
        await comparison(user, z.uuid().parse(q.get("compare"))),
      );
    return Response.json(await overview(user));
  } catch (e) {
    return failure(e);
  }
}
function notify() {
  if (process.env.VERCEL_ENV === "preview") return;
  const key = process.env.RESEND_API_KEY,
    from = process.env.APPROVAL_FROM;
  const to = z
    .array(z.email())
    .min(1)
    .safeParse(
      process.env.APPROVAL_RECIPIENTS?.split(",").map((s) => s.trim()),
    );
  if (!process.env.SITE_URL || !key || !from || !to.success) return;
  after(async () => {
    try {
      const result = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + key,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: to.data,
          subject: "G-Bevs · New content for review",
          text:
            "A new submission is ready for GTI review. Sign in at " +
            process.env.SITE_URL +
            "/superadmin",
        }),
        signal: AbortSignal.timeout(6000),
      });
      if (!result.ok) console.warn("Approval email failed", result.status);
    } catch {
      console.warn("Approval email unavailable");
    }
  });
}
export async function POST(request: Request) {
  try {
    const user = await actor();
    checkOrigin(request);
    if (Number(request.headers.get("content-length")) > 32000)
      throw new HttpError(413, "Request too large.");
    const a = await request.json();
    if (["saveChange", "discard", "revise", "submit"].includes(a?.op)) {
      const result = await editWorkspace(user, a);
      if (result.requestId) notify();
      return Response.json(result);
    }
    if (a?.op === "seen") {
      await seen(user, z.uuid().parse(a.id));
      return Response.json({ ok: true });
    }
    if (["invite", "reissue", "revoke", "suspend", "resume"].includes(a?.op))
      return Response.json(await manage(user, a.op, a.data));
    if (a?.op === "decide" || a?.op === "rollback") {
      const result =
        a.op === "decide"
          ? await decide(user, a.data)
          : await rollback(
              user,
              z.string().min(1).parse(a.id),
              z.string().min(1).parse(a.expected),
            );
      if (result.published.length) revalidatePath("/", "layout");
      return Response.json(result);
    }
    throw new HttpError(403, "This action is not permitted.");
  } catch (e) {
    return failure(e);
  }
}
