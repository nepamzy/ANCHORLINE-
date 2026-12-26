import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { siteUrl } from "@/lib/site-url";
import { ServiceWorkerRegister } from "@/components/pwa/ServiceWorkerRegister";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});

const description =
  "Independent construction oversight, quantity surveying, and project management for diaspora and private clients building in Nigeria.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Anchorline Project Partners",
    template: "%s | Anchorline Project Partners",
  },
  description,
  openGraph: {
    type: "website",
    siteName: "Anchorline Project Partners",
    title: "Anchorline Project Partners",
    description,
    locale: "en_NG",
    images: [{ url: "/assets/brand/og-image.png", width: 1200, height: 630, alt: "Anchorline Project Partners" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Anchorline Project Partners",
    description,
    images: ["/assets/brand/og-image.png"],
  },
  verification: {
    google: "TF4Q7HN9pdCp4w33SiigJ82IuqF123S5Q4_LCd21mm4",
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Anchorline",
  },
};

export const viewport = {
  themeColor: "#0b2954",
};

// Root layout is intentionally chrome-free: the public site's
// Header/Footer live in (site)/layout.tsx so the dashboard and login
// pages (siblings of the (site) route group) get their own clean
// shell instead of the customer-facing nav.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${archivo.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-paper text-ink font-sans">
        {children}
        <Analytics />
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
