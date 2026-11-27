import { loadPage, pageMetadata } from "@/lib/cms/public";
import { PublicRenderer } from "@/components/site/PublicRenderer";
import { redirect } from "next/navigation";
import { MILANO_ONLY_MODE } from "@/lib/site-mode";
export const dynamic = "force-dynamic";
export async function generateMetadata() {
  return pageMetadata(MILANO_ONLY_MODE ? "milano" : "home", "en");
}
export default async function Page() {
  if (MILANO_ONLY_MODE) redirect("/en/milano");
  return <PublicRenderer data={await loadPage("home", "en")} />;
}
