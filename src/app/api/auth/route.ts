import { cookies } from "next/headers";
import { z } from "zod";
import { checkOrigin, HttpError } from "@/lib/cms/auth";
import { signIn, endSession, teamSession } from "@/lib/cms/accounts";
import { requestArea, requestUser } from "@/lib/cms/request-user";
export const runtime = "nodejs";
export async function GET(request: Request) {
  let user;
  try {
    user = await requestUser(requestArea(request));
  } catch (error) {
    if (!(error instanceof HttpError)) throw error;
    return Response.json({ error: error.message }, { status: error.status });
  }
  return user
    ? Response.json({ role: user.role })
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
    const jar = await cookies();
    const { token, name, replaced } = await signIn(body, client, jar);
    if (replaced && replaced !== name) jar.delete(replaced);
    jar.set(name, token, {
      httpOnly: true,
      secure:
        !!process.env.VERCEL || new URL(request.url).protocol === "https:",
      sameSite: "strict",
      path: "/",
      maxAge: 28800,
    });
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json(
      {
        error:
          e instanceof HttpError
            ? e.message
            : e instanceof z.ZodError
              ? "Enter your password."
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
    const session = await teamSession(jar, requestArea(request));
    if (session) {
      await endSession(session.token);
      jar.delete(session.name);
    }
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "Sign-out failed." }, { status: 403 });
  }
}
