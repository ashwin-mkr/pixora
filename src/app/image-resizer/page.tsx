import type { Metadata } from "next";
import { ImageResizerTool } from "@/components/tools/ImageResizerTool";

const title = "Image Resizer — Passport, TNPSC, YouTube & Instagram Sizes";
const description =
  "Resize images to exact pixels or use one-click presets for Passport Photo (413×531), TNPSC (130×170 & 230×75), Instagram, and YouTube thumbnails.";
const url = "https://resizeora-in.vercel.app/image-resizer";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: {
    title: `${title} | Resizeora`,
    description,
    url,
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Resizeora Image Resizer" }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${title} | Resizeora`,
    description,
    images: ["/og-image.png"],
  },
};

export default function ImageResizerPage() {
  return <ImageResizerTool />;
}
