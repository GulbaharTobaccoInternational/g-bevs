import { notFound } from "next/navigation";
import { locales, type Locale } from "@/lib/cms/model";
import { loadPage, pageMetadata } from "@/lib/cms/public";
import { PublicRenderer } from "@/components/site/PublicRenderer";
export const dynamic = "force-dynamic";
type Props = {
  params: Promise<{ locale: string; slug?: string[] }>;
  searchParams: Promise<{ preview?: string }>;
};
async function input(p: Props) {
  const { locale, slug } = await p.params;
  if (!locales.includes(locale as Locale)) notFound();
  return {
    slug: slug?.join("/") || "home",
    locale: locale as Locale,
    preview: (await p.searchParams).preview === "1",
  };
}
export async function generateMetadata(p: Props) {
  const x = await input(p);
  return pageMetadata(x.slug, x.locale, x.preview);
}
export default async function Page(p: Props) {
  const x = await input(p);
  return <PublicRenderer data={await loadPage(x.slug, x.locale, x.preview)} />;
}
