// Old bookmarks and cached clients can never exchange the shared PIN for a session.
export function POST() {
  return Response.json(
    { error: "Open the editor or GTI approval centre to sign in." },
    { status: 410 },
  );
}
