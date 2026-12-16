import { NextResponse, type NextRequest } from "next/server";
import {
  ACCESS_COOKIE,
  sharedAccessEnabled,
  validAccessSession,
} from "./lib/site-access/session";

export function proxy(request: NextRequest) {
  if (!sharedAccessEnabled()) return NextResponse.next();
  const path = request.nextUrl.pathname;
  const api = path.startsWith("/api/") && path !== "/api/site-access";
  const admin = path === "/admin" || path.startsWith("/admin/");
  const preview =
    path !== "/access" && request.nextUrl.searchParams.get("preview") === "1";
  if (!api && !admin && !preview) return NextResponse.next();
  let response: NextResponse;
  if (validAccessSession(request.cookies.get(ACCESS_COOKIE)?.value)) {
    response = NextResponse.next();
  } else if (api) {
    response = NextResponse.json(
      { error: "Please sign in to the editor." },
      { status: 401 },
    );
  } else {
    const url = new URL("/access", request.url);
    url.searchParams.set("next", path + request.nextUrl.search);
    response = NextResponse.redirect(url);
  }
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  return response;
}
