import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./site.css";
import "./reference.css";
import "./november.css";
import "./sippy-refinements.css";
import "./premium-sippy.css";
import "./faithful-sippy.css";
import "./sippy-banners.css";
import "../components/site/droplet-motion.css";
import "./brand-reference.css";
import "./website-shell.css";
import "./brand-footer.css";
import "./admin.css";
import "./milano.css";
import "./milano-studio.css";
import "./chillup.css";
import "./can-hover.css";
import "./visual-editor.css";
export const metadata: Metadata = {
  title: "G-Bevs",
  description: "The G-Bevs drinks collection.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1 };
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
