import { requestUser } from "@/lib/cms/request-user";
import { redirect } from "next/navigation";
import { PreviewMount } from "@/components/cms/PreviewMount";
export const metadata = { robots: { index: false, follow: false } };
export default async function PreviewShell() {
  if (!(await requestUser())) redirect("/admin");
  return <PreviewMount />;
}
