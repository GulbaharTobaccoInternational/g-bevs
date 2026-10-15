import { loadPage, pageMetadata } from "@/lib/cms/public";
import { PublicRenderer } from "@/components/site/PublicRenderer";
export const dynamic = "force-dynamic";
export async function generateMetadata() {
  return pageMetadata("sippy-home-english", "en");
}
export default async function Page() {
  return <PublicRenderer data={await loadPage("sippy-home-english", "en")} />;
}
