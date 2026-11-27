import { NextResponse, type NextRequest } from "next/server";
import {
  ACCESS_COOKIE,
  sharedAccessEnabled,
  validAccessSession,
} from "./lib/site-access/session";

export function proxy(request: NextRequest) {
  if (!sharedAccessEnabled()) return NextResponse.next();
  const path = request.nextUrl.pathname;
  // Only the gate and its bootstrap code are public. Artwork, fonts and APIs stay protected.
  if (
    path === "/access" ||
    path === "/api/site-access" ||
    path.startsWith("/_next/static/")
  )
    return NextResponse.next();
  let response: NextResponse;
  if (validAccessSession(request.cookies.get(ACCESS_COOKIE)?.value)) {
    response = NextResponse.next();
  } else if (
    path.startsWith("/api/") ||
    path.startsWith("/media/") ||
    path.startsWith("/assets/") ||
    path.startsWith("/fonts/") ||
    path.startsWith("/_next/image")
  ) {
    response = NextResponse.json(
      { error: "Enter the website access code to continue." },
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
