import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  ACCESS_COOKIE,
  safeReturnPath,
  sharedAccessEnabled,
  validAccessSession,
} from "@/lib/site-access/session";
import { AccessForm } from "./AccessForm";
import "./access.css";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "G-Bevs — Internal Preview",
  robots: { index: false, follow: false },
};
export default async function Access({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const next = safeReturnPath((await searchParams).next);
  if (
    !sharedAccessEnabled() ||
    validAccessSession((await cookies()).get(ACCESS_COOKIE)?.value)
  )
    redirect(next);
  return (
    <main className="preview-access">
      <section className="preview-access-card">
        <div className="preview-access-mark" aria-hidden="true">
          G
        </div>
        <p className="preview-access-eyebrow">PRIVATE PRESENTATION</p>
        <h1>G-Bevs — Internal Preview</h1>
        <p>Enter your access code to continue.</p>
        <AccessForm next={next} />
      </section>
    </main>
  );
}
