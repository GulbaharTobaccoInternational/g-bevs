import { cookies } from "next/headers";
import { getUser } from "@/lib/cms/auth";
import { database } from "@/lib/cms/db";
import { ensureSeed } from "@/lib/cms/seed";
import { dashboard } from "@/lib/cms/service";
import { Login } from "@/components/cms/Login";
import { Studio, type Snapshot } from "@/components/cms/Studio";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "G-Bevs Content Studio",
  robots: { index: false, follow: false },
};
export default async function Admin() {
  await ensureSeed();
  const user = await getUser((await cookies()).get("g-bevs-session")?.value);
  if (!user) {
    const count = (
      await (await database()).query("SELECT id FROM users LIMIT 1")
    ).rows.length;
    return <Login needsSetup={!count} />;
  }
  const initial = JSON.parse(JSON.stringify(await dashboard(user))) as Snapshot;
  return <Studio initial={initial} />;
}
