import type { Metadata } from "next";
import { JpgToPdfTool } from "@/components/tools/JpgToPdfTool";

const title = "JPG to PDF — Convert Multiple Photos to One PDF Free";
const description =
  "Convert multiple JPG, PNG, and HEIC photos into a single clean PDF inside your browser. No upload, no watermark, mobile-friendly.";
const url = "https://resizeora-in.vercel.app/jpg-to-pdf";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: {
    title: `${title} | Resizeora`,
    description,
    url,
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Resizeora JPG to PDF" }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${title} | Resizeora`,
    description,
    images: ["/og-image.png"],
  },
};

export default function JpgToPdfPage() {
  return <JpgToPdfTool />;
}
