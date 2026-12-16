import { requestUser } from "@/lib/cms/request-user";
import { redirect } from "next/navigation";
import { sharedAccessEnabled } from "@/lib/site-access/session";
import { database } from "@/lib/cms/db";
import { ensureSeed } from "@/lib/cms/seed";
import { Login } from "@/components/cms/Login";
import { VisualEditor } from "@/components/cms/VisualEditor";
import { visualSnapshot } from "@/lib/cms/visual-service";
import "./login.css";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "G-Bevs — Edit website",
  robots: { index: false, follow: false },
};
export default async function Admin({
  searchParams,
}: {
  searchParams: Promise<{ path?: string }>;
}) {
  await ensureSeed();
  const user = await requestUser();
  if (!user) {
    if (sharedAccessEnabled()) redirect("/access?next=/admin");
    const count = (
      await (await database()).query("SELECT id FROM users LIMIT 1")
    ).rows.length;
    return <Login needsSetup={!count} />;
  }
  const { path } = await searchParams;
  return (
    <VisualEditor initial={await visualSnapshot(user)} initialPath={path} />
  );
}
