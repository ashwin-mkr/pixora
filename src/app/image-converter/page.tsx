import type { Metadata } from "next";
import { ImageConverterTool } from "@/components/tools/ImageConverterTool";

export const metadata: Metadata = {
  title: "Image Format Converter — JPG, PNG, WebP & BMP Free",
  description:
    "Convert JPG, PNG, WebP, and BMP images instantly in your browser. Zero uploads, live preview, and white-fill transparency for JPG.",
  openGraph: {
    title: "Image Format Converter | Resizeora",
    description: "Fast, 100% private browser-based image format converter.",
  },
};

export default function ImageConverterPage() {
  return <ImageConverterTool />;
}
