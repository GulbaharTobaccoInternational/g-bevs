import type { MetadataRoute } from "next";
import { listDocuments, getPublished } from "@/lib/cms/service";
import { locales, publicPath } from "@/lib/cms/model";
import { BRAND_PREVIEW_MODE, activeDocument } from "@/lib/site-mode";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const out: MetadataRoute.Sitemap = [];
  for (const d of await listDocuments()) {
    if (BRAND_PREVIEW_MODE && d.id !== "home" && !activeDocument(d.id))
      continue;
    if (!["page", "product"].includes(d.kind)) continue;
    for (const l of locales) {
      const p = await getPublished(d.id, l);
      if (p?.content.visible)
        out.push({
          url: `${process.env.SITE_URL || "http://127.0.0.1:3000"}${publicPath(d, l)}`,
          lastModified: new Date(p.created_at),
        });
    }
  }
  return out;
}
