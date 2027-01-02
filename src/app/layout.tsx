import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Inter, Noto_Sans_Tamil } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { Header } from "@/components/Header";
import { TrustBadge } from "@/components/TrustBadge";
import { Footer } from "@/components/Footer";
import { AdPlaceholder } from "@/components/AdPlaceholder";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const notoSansTamil = Noto_Sans_Tamil({
  subsets: ["tamil"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-tamil",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#0b0f19",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://resizeora-in.vercel.app"),
  title: {
    default: "Resizeora — Fast, Private & Free Online Image & PDF Tools",
    template: "%s | Resizeora",
  },
  description:
    "Compress images for TNPSC/SSC, resize photos, merge PDFs, convert JPG to PDF, create Exam Photo Packs, and remove backgrounds with free AI — 100% client-side privacy. No login needed.",
  appleWebApp: {
    capable: true,
    title: "Resizeora",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: "/icon-192.png",
    apple: "/icon-192.png",
  },
  alternates: {
    canonical: "https://resizeora-in.vercel.app",
  },
  openGraph: {
    title: "Resizeora — Free, Private Online Image & PDF Tools",
    description:
      "100% client-side image and PDF tools. Your files stay on your device and are never uploaded to any server.",
    type: "website",
    siteName: "Resizeora",
    url: "https://resizeora-in.vercel.app",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Resizeora" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Resizeora — Free, Private Online Image & PDF Tools",
    description:
      "100% client-side image, PDF & QR tools. Your files stay on your device.",
    images: ["/og-image.png"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${notoSansTamil.variable}`}
      suppressHydrationWarning
    >
      <head>
        <Script
          id="ga4-script"
          src="https://www.googletagmanager.com/gtag/js?id=G-D2HJ9H3EXN"
          strategy="afterInteractive"
        />
        <Script id="ga4-init" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', 'G-D2HJ9H3EXN');`}
        </Script>
      </head>
      <body className="min-h-screen flex flex-col overflow-x-hidden">
        <Providers>
          <Header />
          <TrustBadge />
          <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 overflow-x-hidden">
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
