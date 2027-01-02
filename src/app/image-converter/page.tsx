import type { Metadata } from "next";
import { ImageConverterTool } from "@/components/tools/ImageConverterTool";

const title = "Image Format Converter — JPG, PNG, WebP & BMP Free";
const description =
  "Convert JPG, PNG, WebP, BMP, and iPhone HEIC images instantly in your browser. Zero uploads, live preview, and white-fill transparency for JPG.";
const url = "https://resizeora-in.vercel.app/image-converter";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: {
    title: `${title} | Resizeora`,
    description,
    url,
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Resizeora Image Format Converter" }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${title} | Resizeora`,
    description,
    images: ["/og-image.png"],
  },
};

export default function ImageConverterPage() {
  return <ImageConverterTool />;
}
