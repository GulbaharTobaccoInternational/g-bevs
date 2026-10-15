import { cookies } from "next/headers";
import { checkOrigin, getUser, HttpError } from "@/lib/cms/auth";
import {
  deleteUpload,
  limitedForm,
  mediaUsage,
  storeUpload,
} from "@/lib/cms/uploads";
export const runtime = "nodejs";
async function user() {
  const u = await getUser((await cookies()).get("g-bevs-session")?.value);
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
    const u = await user();
    const f = await limitedForm(request);
    const file = f.get("file");
    if (!(file instanceof File)) throw new HttpError(400, "Select a file.");
    return Response.json(
      await storeUpload(u, file, f.get("licensed") === "true"),
    );
  } catch (e) {
    return failure(e);
  }
}
export async function GET(request: Request) {
  try {
    await user();
    return Response.json({
      usage: await mediaUsage(
        new URL(request.url).searchParams.get("src") || "",
      ),
    });
  } catch (e) {
    return failure(e);
  }
}
export async function DELETE(request: Request) {
  try {
    checkOrigin(request);
    await deleteUpload(await user(), String((await request.json()).id));
    return Response.json({ ok: true });
  } catch (e) {
    return failure(e);
  }
}
