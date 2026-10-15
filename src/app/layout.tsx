import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./site.css";
import "./admin.css";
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
