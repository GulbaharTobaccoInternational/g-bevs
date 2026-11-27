import { requestUser } from "@/lib/cms/request-user";
import { ACCESS_COOKIE, sharedAccessEnabled } from "@/lib/site-access/session";
import { cookies } from "next/headers";
import { z } from "zod";
import { checkOrigin, hashToken, HttpError, login } from "@/lib/cms/auth";
import { database } from "@/lib/cms/db";
export const runtime = "nodejs";
export async function GET() {
  return Response.json(
    { user: await requestUser() },
    { headers: { "Cache-Control": "no-store" } },
  );
}
export async function POST(request: Request) {
  try {
    checkOrigin(request);
    if (sharedAccessEnabled())
      throw new HttpError(403, "Use the website access code.");
    const value = z
      .object({
        email: z.email().max(254),
        password: z.string().min(1).max(256),
      })
      .parse(await request.json());
    const result = await login(value.email, value.password);
    (await cookies()).set("g-bevs-session", result.token, {
      httpOnly: true,
      secure: new URL(request.url).protocol === "https:",
      sameSite: "strict",
      path: "/",
      maxAge: 8 * 60 * 60,
    });
    return Response.json({ user: result.user });
  } catch (e) {
    return Response.json(
      {
        error:
          e instanceof HttpError
            ? e.message
            : e instanceof z.ZodError
              ? "Enter a valid email and password."
              : "Unable to sign in.",
      },
      { status: e instanceof HttpError ? e.status : 400 },
    );
  }
}
export async function DELETE(request: Request) {
  try {
    checkOrigin(request);
    const jar = await cookies();
    const token = jar.get("g-bevs-session")?.value;
    if (token)
      await (
        await database()
      ).query("DELETE FROM sessions WHERE token_hash=$1", [hashToken(token)]);
    jar.delete("g-bevs-session");
    if (sharedAccessEnabled()) jar.delete(ACCESS_COOKIE);
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "Unable to sign out." }, { status: 403 });
  }
}
