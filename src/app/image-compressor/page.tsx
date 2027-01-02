import type { Metadata } from "next";
import { ImageCompressorTool } from "@/components/tools/ImageCompressorTool";

const title = "Image Compressor — Compress JPG, PNG & WebP to 20KB/50KB";
const description =
  "Free online image compressor with TNPSC/SSC Photo (20KB–50KB) and Signature (10KB–20KB) presets. 100% private client-side compression.";
const url = "https://resizeora-in.vercel.app/image-compressor";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: {
    title: `${title} | Resizeora`,
    description,
    url,
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Resizeora Image Compressor" }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${title} | Resizeora`,
    description,
    images: ["/og-image.png"],
  },
};

export default function ImageCompressorPage() {
  return <ImageCompressorTool />;
}
