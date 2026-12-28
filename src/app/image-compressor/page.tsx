import type { Metadata } from "next";
import { ImageCompressorTool } from "@/components/tools/ImageCompressorTool";

export const metadata: Metadata = {
  title: "Image Compressor — Compress JPG, PNG & WebP to 20KB/50KB",
  description:
    "Free online image compressor with TNPSC/SSC Photo (20KB–50KB) and Signature (10KB–20KB) presets. 100% private client-side compression.",
  openGraph: {
    title: "Image Compressor | Resizeora",
    description: "Shrink photos to exact KB size for exams without uploading to any server.",
  },
};

export default function ImageCompressorPage() {
  return <ImageCompressorTool />;
}
