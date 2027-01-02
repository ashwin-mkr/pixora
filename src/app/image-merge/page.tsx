import type { Metadata } from "next";
import { ImageMergeTool } from "@/components/tools/ImageMergeTool";

const title = "Image Merge Online Free — Combine Two Photos Side by Side";
const description =
  "Merge images online free in your browser. Combine two photos side by side, top to bottom, or in a 2×2 grid — ideal for Aadhaar front and back merge. Zero server uploads.";
const url = "https://resizeora-in.vercel.app/image-merge";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: {
    title: `${title} | Resizeora`,
    description,
    url,
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Resizeora Image Merge" }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${title} | Resizeora`,
    description,
    images: ["/og-image.png"],
  },
};

export default function ImageMergePage() {
  return <ImageMergeTool />;
}
