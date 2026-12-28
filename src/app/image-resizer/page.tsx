import type { Metadata } from "next";
import { ImageResizerTool } from "@/components/tools/ImageResizerTool";

export const metadata: Metadata = {
  title: "Image Resizer — Passport, TNPSC, YouTube & Instagram Sizes",
  description:
    "Resize images to exact pixels or use one-click presets for Passport Photo (413×531), TNPSC/SSC, Signature, Instagram, and YouTube thumbnails.",
  openGraph: {
    title: "Image Resizer | Resizeora",
    description: "Free, fast & private browser-based image resizer with live preview.",
  },
};

export default function ImageResizerPage() {
  return <ImageResizerTool />;
}
