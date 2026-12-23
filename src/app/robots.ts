import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/superadmin", "/api/", "/*?preview=1"],
    },
    sitemap: `${process.env.SITE_URL || "http://127.0.0.1:3000"}/sitemap.xml`,
  };
}
