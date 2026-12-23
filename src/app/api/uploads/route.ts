import { requireGTI } from "@/lib/cms/accounts";
import { requestUser } from "@/lib/cms/request-user";
import { checkOrigin, HttpError } from "@/lib/cms/auth";
import { mediaUsage } from "@/lib/cms/uploads";
export const runtime = "nodejs";
async function user() {
  const u = await requestUser();
  if (!u) throw new HttpError(401, "Please sign in.");
  return u;
}
function failure(e: unknown) {
  return Response.json(
    {
      error:
        e instanceof HttpError ? e.message : "Upload could not be processed.",
    },
    { status: e instanceof HttpError ? e.status : 400 },
  );
}
export async function POST(request: Request) {
  try {
    checkOrigin(request);
    await user();
    throw new HttpError(403, "Media is managed by the website design.");
  } catch (e) {
    return failure(e);
  }
}
export const DELETE = POST;
export async function GET(request: Request) {
  try {
    requireGTI(await user());
    return Response.json({
      usage: await mediaUsage(
        new URL(request.url).searchParams.get("src") || "",
      ),
    });
  } catch (e) {
    return failure(e);
  }
}
