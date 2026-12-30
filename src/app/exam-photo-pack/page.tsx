import type { Metadata } from "next";
import { ExamPhotoPackTool } from "@/components/tools/ExamPhotoPackTool";

export const metadata: Metadata = {
  title: {
    absolute: "Exam Photo Pack Maker - TNPSC SSC RRB Bank Photo & Signature Size | Resizeora",
  },
  description:
    "Free Exam Photo Pack Maker with no login needed. Resize & compress TNPSC, SSC, RRB, and Bank (IBPS/SBI) photo and signature into exact KB limits — files stay 100% on your device.",
  openGraph: {
    title: "Exam Photo Pack Maker - TNPSC SSC RRB Bank Photo & Signature Size | Resizeora",
    description:
      "Create TNPSC, SSC, RRB & Bank photo and signature ZIP packs locally in your browser. Free, no login, zero server uploads.",
  },
};

export default function ExamPhotoPackPage() {
  return <ExamPhotoPackTool />;
}
