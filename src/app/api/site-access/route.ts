import { cookies } from "next/headers";
import { checkOrigin, HttpError } from "@/lib/cms/auth";
import { unlockPreview } from "@/lib/site-access/login";
import {
  ACCESS_COOKIE,
  ACCESS_SECONDS,
  safeReturnPath,
  sharedAccessEnabled,
} from "@/lib/site-access/session";

export const runtime = "nodejs";
export async function POST(request: Request) {
  try {
    if (!sharedAccessEnabled())
      throw new HttpError(404, "Shared preview access is disabled.");
    checkOrigin(request);
    const reader = request.body?.getReader();
    if (!reader) throw new HttpError(400, "Enter your access code.");
    const chunks: Uint8Array[] = [];
    let size = 0;
    for (;;) {
      const chunk = await reader.read();
      if (chunk.done) break;
      size += chunk.value.length;
      if (size > 1024) {
        await reader.cancel();
        throw new HttpError(413, "Request is too large.");
      }
      chunks.push(chunk.value);
    }
    const input = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if (typeof input.pin !== "string" || !/^\d{1,12}$/.test(input.pin))
      throw new HttpError(400, "Enter your access code.");
    // Vercel overwrites x-forwarded-for with the connecting client IP.
    const client =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const token = await unlockPreview(input.pin, client);
    (await cookies()).set(ACCESS_COOKIE, token, {
      httpOnly: true,
      secure:
        !!process.env.VERCEL || new URL(request.url).protocol === "https:",
      sameSite: "lax",
      path: "/",
      maxAge: ACCESS_SECONDS,
    });
    return Response.json(
      { next: safeReturnPath(input.next) },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    const status =
      error instanceof HttpError
        ? error.status
        : error instanceof SyntaxError
          ? 400
          : 503;
    return Response.json(
      {
        error:
          error instanceof HttpError
            ? error.message
            : "Access is temporarily unavailable. Please try again.",
      },
      {
        status,
        headers: {
          "Cache-Control": "no-store",
          ...(status === 429 ? { "Retry-After": "900" } : {}),
        },
      },
    );
  }
}
