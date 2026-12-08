import { loadPage, pageMetadata } from "@/lib/cms/public";
import { PublicRenderer } from "@/components/site/PublicRenderer";
import { redirect } from "next/navigation";
import { BRAND_PREVIEW_MODE } from "@/lib/site-mode";
export const dynamic = "force-dynamic";
export async function generateMetadata() {
  return pageMetadata(BRAND_PREVIEW_MODE ? "milano" : "home", "en");
}
export default async function Page() {
  if (BRAND_PREVIEW_MODE) redirect("/en/milano");
  return <PublicRenderer data={await loadPage("home", "en")} />;
}
