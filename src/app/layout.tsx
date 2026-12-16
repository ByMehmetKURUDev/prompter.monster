import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ConsentManager } from "@/components/site/ConsentManager";
import { SiteBeacon } from "@/components/site/SiteBeacon";
import { SiteNotice } from "@/components/site/SiteNotice";
import { ogImages, twitterImages } from "@/lib/i18n";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://prompter.monster";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: "Prompter.Monster — Fikirden master build prompt'a",
    template: "%s · Prompter.Monster",
  },
  description:
    "Proje fikrini 18 uzman canavar persona ile Claude Code, Cursor, v0, Lovable ve Bolt için kopyala-yapıştır çalışan master build prompt'lara dönüştür.",
  keywords: ["prompt generator", "vibe coding", "build prompt", "Claude Code", "Cursor", "v0", "Lovable", "Bolt", "SaaS spec"],
  applicationName: "Prompter.Monster",
  // No og:url here: a page without its own openGraph would otherwise advertise the home page URL in previews.
  // Pages set it via socialFor().
  openGraph: {
    type: "website",
    siteName: "Prompter.Monster",
    locale: "tr_TR",
    title: "Prompter.Monster — Fikirden master build prompt'a",
    description: "18 uzman canavar, 8 adıma kadar Mega Chain, 5 çıktı formatı. Fikrini AI kodlama araçlarına hazır prompt'a çevir.",
    images: ogImages("tr"),
  },
  twitter: { card: "summary_large_image", title: "Prompter.Monster", description: "Fikirden master build prompt'a.", images: twitterImages("tr") },
  robots: { index: true, follow: true },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "48x48" },
    ],
    apple: { url: "/apple-touch-icon.png", sizes: "180x180" },
  },
};

export const viewport: Viewport = {
  themeColor: "#0A0A0B",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // /en pages switch this to lang="en" (Worker rewrite + inline script in app/en/layout.tsx), so the attribute
    // differs from the server render on purpose; suppressHydrationWarning covers this element's attributes only.
    <html lang="tr" suppressHydrationWarning>
      <body className="min-h-screen bg-ink-950 text-zinc-100 antialiased">
        <SiteNotice />
        {children}
        <ConsentManager />
        <SiteBeacon />
      </body>
    </html>
  );
}
