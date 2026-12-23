import { cookies } from "next/headers";
import { z } from "zod";
import { checkOrigin, HttpError } from "@/lib/cms/auth";
import { signIn, endSession, activate, cookieName } from "@/lib/cms/accounts";
import { requestUser } from "@/lib/cms/request-user";
export const runtime = "nodejs";
export async function GET() {
  const user = await requestUser();
  return user
    ? Response.json({ user })
    : Response.json({ error: "Sign in required." }, { status: 401 });
}
export async function POST(request: Request) {
  try {
    checkOrigin(request);
    const client =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (Number(request.headers.get("content-length")) > 4096)
      throw new HttpError(413, "Request is too large.");
    const body = await request.json();
    if (body?.token) {
      await activate(body, client);
      return Response.json({ ok: true });
    }
    const { token, superAdmin } = await signIn(body, client);
    (await cookies()).set(cookieName, token, {
      httpOnly: true,
      secure:
        !!process.env.VERCEL || new URL(request.url).protocol === "https:",
      sameSite: "strict",
      path: "/",
      maxAge: 28800,
    });
    return Response.json({ superAdmin });
  } catch (e) {
    return Response.json(
      {
        error:
          e instanceof HttpError
            ? e.message
            : e instanceof z.ZodError
              ? "Enter valid account details."
              : "Sign-in unavailable.",
      },
      { status: e instanceof HttpError ? e.status : 400 },
    );
  }
}
export async function DELETE(request: Request) {
  try {
    checkOrigin(request);
    const jar = await cookies();
    await endSession(jar.get(cookieName)?.value || "");
    jar.delete(cookieName);
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "Sign-out failed." }, { status: 403 });
  }
}
