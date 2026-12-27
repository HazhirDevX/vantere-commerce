import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { site } from "@/config/site";
import "./globals.css";
const display = localFont({
  src: "../fonts/bodoni-moda.woff2",
  variable: "--display",
  adjustFontFallback: "Times New Roman",
});
const body = localFont({ src: "../fonts/manrope.woff2", variable: "--body" });
const title = site.name + " — " + site.slogan;
const description =
  "Discover VANTÈRE, a luxury fragrance concept exploring the relationship between scent, memory and identity. Coming soon.";
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title,
  description,
  openGraph: {
    title,
    description,
    url: site.url,
    siteName: site.name,
    type: "website",
    images: [
      {
        url: "/brand/signature.webp",
        width: 1254,
        height: 1254,
        alt: "VANTÈRE eau de parfum in amber light",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/brand/signature.webp"],
  },
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0a0a0a",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={display.variable + " " + body.variable}>
      <body>{children}</body>
    </html>
  );
}
