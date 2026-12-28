import type { Metadata } from "next";
import { JpgToPdfTool } from "@/components/tools/JpgToPdfTool";

export const metadata: Metadata = {
  title: "JPG to PDF — Convert Multiple Photos to One PDF Free",
  description:
    "Convert multiple JPG and PNG photos into a single clean PDF inside your browser. No upload, no watermark, mobile-friendly.",
  openGraph: {
    title: "JPG to PDF | Resizeora",
    description: "Turn photos into a clean PDF 100% privately in your browser.",
  },
};

export default function JpgToPdfPage() {
  return <JpgToPdfTool />;
}
