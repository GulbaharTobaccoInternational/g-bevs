// Old bookmarks and cached clients can never exchange the shared PIN for a session.
export function POST() {
  return Response.json(
    { error: "Use your individual account." },
    { status: 410 },
  );
}
