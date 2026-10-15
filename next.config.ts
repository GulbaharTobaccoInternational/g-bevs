import type { NextConfig } from "next";
const config: NextConfig = {
  devIndicators: false,
  outputFileTracingExcludes: {
    "/*": [
      "./.data/**/*",
      "./docs/**/*",
      "./source-assets/**/*",
      "./tests/**/*",
      "./.env*",
    ],
  },
  outputFileTracingIncludes: { "/*": ["./db/*.sql"] },
  turbopack: { root: process.cwd() },
  serverExternalPackages: ["@electric-sql/pglite", "pg", "fontkit", "sharp"],
  async redirects() {
    return [
      ...["milano", "chillup"].map((s) => ({
        source: `/${s}`,
        destination: `/en/${s}`,
        permanent: false,
      })),
      ...Object.entries({
        "spiiy-mango": "mango-nectar",
        "spiiy-guava": "guava-nectar",
        "sippy-apple": "apple-drink",
        "sippy-trop": "tropical-drink",
      }).map(([a, b]) => ({
        source: `/${a}`,
        destination: `/en/products/${b}`,
        permanent: false,
      })),
      ...["sippy-home", "milano", "chillup"].flatMap((s) =>
        [
          ["dari", "fa-AF"],
          ["pashto", "ps-AF"],
          ["pasto", "ps-AF"],
        ].map(([n, l]) => ({
          source: `/${s}-${n}`,
          destination: `/${l}/${s === "sippy-home" ? "sippy-home-english" : s}`,
          permanent: false,
        })),
      ),
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Content-Security-Policy",
            value: "frame-ancestors 'self'; object-src 'none'; base-uri 'self'",
          },
        ],
      },
      {
        source: "/api/:path*",
        headers: [{ key: "Cache-Control", value: "no-store" }],
      },
    ];
  },
};
export default config;
