import { requestUser } from "@/lib/cms/request-user";
import { HttpError } from "@/lib/cms/auth";
import { readUpload } from "@/lib/cms/uploads";
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ name: string }> },
) {
  try {
    const user = await requestUser();
    const m = await readUpload(
      (await params).name,
      user?.role === "administrator" ? user : null,
    );
    return new Response(new Uint8Array(m.data), {
      headers: {
        "Content-Type": m.mime,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, max-age=300",
        "Content-Security-Policy": "default-src 'none'",
      },
    });
  } catch (e) {
    return new Response("Not found", {
      status: e instanceof HttpError ? e.status : 404,
    });
  }
}
