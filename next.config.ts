import type { NextConfig } from "next";
const config: NextConfig = {
  devIndicators: false,
  output: "standalone",
  turbopack: { root: process.cwd() },
};
export default config;
