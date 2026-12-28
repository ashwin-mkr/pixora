import type { Metadata } from "next";
import { BgRemoverTool } from "@/components/tools/BgRemoverTool";

export const metadata: Metadata = {
  title: "AI Background Remover — Free Browser AI, Passport Blue & Transparent PNG",
  description:
    "Remove photo backgrounds free with browser-based AI. Replace with Transparent PNG, White, or Passport Blue (#2563eb). Zero server uploads.",
  openGraph: {
    title: "AI Background Remover | Resizeora",
    description: "Free, private AI background removal directly in your browser.",
  },
};

export default function BgRemoverPage() {
  return <BgRemoverTool />;
}
