import { NextResponse, type NextRequest } from "next/server";
// Authorization is enforced against the database on each private page and API.
export function proxy(request: NextRequest) {
  const response = NextResponse.next();
  if (
    /^\/(admin|superadmin|api|access)(\/|$)/.test(request.nextUrl.pathname) ||
    request.nextUrl.searchParams.has("preview")
  ) {
    response.headers.set("Cache-Control", "private, no-store");
    response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  }
  return response;
}
