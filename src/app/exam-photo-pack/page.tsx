import type { Metadata } from "next";
import { ExamPhotoPackTool } from "@/components/tools/ExamPhotoPackTool";

const title = "Exam Photo Pack Maker - TNPSC SSC RRB Bank Photo & Signature Size | Resizeora";
const description =
  "Free Exam Photo Pack Maker with no login needed. Resize & compress TNPSC, SSC, RRB, and Bank (IBPS/SBI) photo and signature into exact KB limits — files stay 100% on your device.";
const url = "https://resizeora-in.vercel.app/exam-photo-pack";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: url },
  openGraph: {
    title,
    description,
    url,
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Resizeora Exam Photo Pack Maker" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og-image.png"],
  },
};

export default function ExamPhotoPackPage() {
  return <ExamPhotoPackTool />;
}
