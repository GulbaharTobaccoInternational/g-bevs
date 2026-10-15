import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/cms/auth";
import { PreviewMount } from "@/components/cms/PreviewMount";
export const metadata = { robots: { index: false, follow: false } };
export default async function PreviewShell() {
  if (!(await getUser((await cookies()).get("g-bevs-session")?.value)))
    redirect("/admin");
  return <PreviewMount />;
}
