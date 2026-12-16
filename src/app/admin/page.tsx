import { requestUser } from "@/lib/cms/request-user";
import { redirect } from "next/navigation";
import { sharedAccessEnabled } from "@/lib/site-access/session";
import { database } from "@/lib/cms/db";
import { ensureSeed } from "@/lib/cms/seed";
import { dashboard } from "@/lib/cms/service";
import { Login } from "@/components/cms/Login";
import { Studio, type Snapshot } from "@/components/cms/Studio";
import { VisualEditor } from "@/components/cms/VisualEditor";
import { visualSnapshot } from "@/lib/cms/visual-service";
import { BRAND_PREVIEW_MODE } from "@/lib/site-mode";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "G-Bevs Content Studio",
  robots: { index: false, follow: false },
};
export default async function Admin() {
  await ensureSeed();
  const user = await requestUser();
  if (!user) {
    if (sharedAccessEnabled()) redirect("/access?next=/admin");
    const count = (
      await (await database()).query("SELECT id FROM users LIMIT 1")
    ).rows.length;
    return <Login needsSetup={!count} />;
  }
  if (BRAND_PREVIEW_MODE)
    return <VisualEditor initial={await visualSnapshot(user)} />;
  const initial = JSON.parse(JSON.stringify(await dashboard(user))) as Snapshot;
  return <Studio initial={initial} />;
}
