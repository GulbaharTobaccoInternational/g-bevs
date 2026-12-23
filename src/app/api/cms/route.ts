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
import { requestArea, requestUser } from "@/lib/cms/request-user";
import { z } from "zod";
import { checkOrigin, HttpError } from "@/lib/cms/auth";
import { deliverPending } from "@/lib/cms/mail";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
async function actor(request: Request) {
  const user = await requestUser(requestArea(request));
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
    const user = await actor(request),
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
    notify();
    return Response.json(await overview(user));
  } catch (e) {
    return failure(e);
  }
}
function notify() {
  after(async () => {
    try {
      await deliverPending();
    } catch {
      console.warn("Approval mail queue unavailable");
    }
  });
}
export async function POST(request: Request) {
  try {
    const user = await actor(request);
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
    if (a?.op === "decide" || a?.op === "rollback") {
      const result =
        a.op === "decide"
          ? await decide(user, a.data)
          : await rollback(
              user,
              z.string().min(1).parse(a.id),
              z.string().min(1).parse(a.expected),
            );
      if (a.op === "decide") notify();
      if (result.published.length) revalidatePath("/", "layout");
      return Response.json(result);
    }
    throw new HttpError(403, "This action is not permitted.");
  } catch (e) {
    return failure(e);
  }
}
