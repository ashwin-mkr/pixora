import type { Metadata } from "next";
import { PdfMergeTool } from "@/components/tools/PdfMergeTool";

const title = "PDF Merge — Combine Multiple PDFs Free & Private";
const description =
  "Merge multiple PDF files into one document directly in your browser. Mobile-friendly reorder buttons and zero server uploads.";
const url = "https://resizeora-in.vercel.app/pdf-merge";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: {
    title: `${title} | Resizeora`,
    description,
    url,
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Resizeora PDF Merge" }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${title} | Resizeora`,
    description,
    images: ["/og-image.png"],
  },
};

export default function PdfMergePage() {
  return <PdfMergeTool />;
}
