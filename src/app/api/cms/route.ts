import { publishText, visualSnapshot } from "@/lib/cms/visual-service";
import { requestUser } from "@/lib/cms/request-user";
import { z } from "zod";
import { checkOrigin, HttpError } from "@/lib/cms/auth";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const actionSchema = z
  .object({ op: z.literal("updateText"), data: z.unknown() })
  .strict();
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
    return Response.json(await visualSnapshot(await user()), {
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
    const action = actionSchema.safeParse(await request.json());
    if (!action.success)
      throw new HttpError(403, "Only individual text updates are permitted.");
    return Response.json(await publishText(u, action.data.data));
  } catch (e) {
    return failure(e);
  }
}
