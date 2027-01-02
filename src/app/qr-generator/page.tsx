import type { Metadata } from "next";
import { QrGeneratorTool } from "@/components/tools/QrGeneratorTool";

const title = "QR Code Generator — Gradient, Dots, Logo & SVG Free";
const description =
  "Create custom QR codes for URL, Text, WhatsApp, and Wi-Fi with gradients, dot styles, corner eyes, and center logo. Download 1024px PNG, 512px PNG, or vector SVG.";
const url = "https://resizeora-in.vercel.app/qr-generator";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: {
    title: `${title} | Resizeora`,
    description,
    url,
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Resizeora QR Code Generator" }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${title} | Resizeora`,
    description,
    images: ["/og-image.png"],
  },
};

export default function QrGeneratorPage() {
  return <QrGeneratorTool />;
}
