import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { Header } from "@/components/Header";
import { TrustBadge } from "@/components/TrustBadge";
import { Footer } from "@/components/Footer";
import { AdPlaceholder } from "@/components/AdPlaceholder";

export const viewport: Viewport = {
  themeColor: "#070b14",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://resizeora-in.vercel.app"),
  title: {
    default: "Resizeora — Fast, Private & Free Online Image & PDF Tools",
    template: "%s | Resizeora",
  },
  description:
    "Compress images for TNPSC/SSC, resize photos, merge PDFs, convert JPG to PDF, and remove backgrounds with free AI — 100% client-side privacy. No login needed.",
  appleWebApp: {
    capable: true,
    title: "Resizeora",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: "/icon-192.png",
    apple: "/icon-192.png",
  },
  openGraph: {
    title: "Resizeora — Free, Private Online Image & PDF Tools",
    description:
      "100% client-side image and PDF tools. Your files stay on your device and are never uploaded to any server.",
    type: "website",
    siteName: "Resizeora",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen flex flex-col overflow-x-hidden">
        <Providers>
          <Header />
          <TrustBadge />
          <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-6 sm:py-10 overflow-x-hidden">
            <AdPlaceholder slot="header" />
            {children}
          </main>
          <Footer />
        </Providers>
        <Analytics />
      </body>
    </html>
  );
}
