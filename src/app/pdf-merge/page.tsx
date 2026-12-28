import type { Metadata } from "next";
import { PdfMergeTool } from "@/components/tools/PdfMergeTool";

export const metadata: Metadata = {
  title: "PDF Merge — Combine Multiple PDFs Free & Private",
  description:
    "Merge multiple PDF files into one document directly in your browser. Mobile-friendly reorder buttons and zero server uploads.",
  openGraph: {
    title: "PDF Merge | Resizeora",
    description: "Combine PDFs 100% privately inside your browser.",
  },
};

export default function PdfMergePage() {
  return <PdfMergeTool />;
}
