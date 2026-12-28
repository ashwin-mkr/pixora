import type { Metadata } from "next";
import { QrGeneratorTool } from "@/components/tools/QrGeneratorTool";

export const metadata: Metadata = {
  title: "QR Code Generator — Gradient, Dots, Logo & SVG Free",
  description:
    "Create custom QR codes for URL, Text, WhatsApp, and Wi-Fi with gradients, dot styles, corner eyes, and center logo. Download 1024px PNG or vector SVG.",
  openGraph: {
    title: "QR Code Generator | Resizeora",
    description: "Free, 100% private QR code generator with PNG & SVG export.",
  },
};

export default function QrGeneratorPage() {
  return <QrGeneratorTool />;
}
