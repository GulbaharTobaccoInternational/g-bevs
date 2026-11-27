import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./site.css";
import "./reference.css";
import "./november.css";
import "./sippy-refinements.css";
import "./premium-sippy.css";
import "./faithful-sippy.css";
import "./brand-reference.css";
import "./website-shell.css";
import "./brand-footer.css";
import "./admin.css";
import "./milano.css";
import "./milano-studio.css";
export const metadata: Metadata = {
  title: "Sippy Juices",
  description: "The interactive website of sippy juices collection",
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
