import type { Metadata } from "next";
import { ImageMergeTool } from "@/components/tools/ImageMergeTool";

export const metadata: Metadata = {
  title: "Image Merge Online Free — Combine Two Photos Side by Side",
  description:
    "Merge images online free in your browser. Combine two photos side by side, top to bottom, or in a 2×2 grid — ideal for Aadhaar front and back merge. Zero server uploads.",
  alternates: {
    canonical: "https://resizeora-in.vercel.app/image-merge",
  },
  openGraph: {
    title: "Image Merge Online Free | Resizeora",
    description:
      "Combine photos side by side, vertically, or in a 2×2 grid. 100% private client-side processing — ideal for Aadhaar front & back.",
    url: "https://resizeora-in.vercel.app/image-merge",
    type: "website",
  },
};

export default function ImageMergePage() {
  return <ImageMergeTool />;
}
