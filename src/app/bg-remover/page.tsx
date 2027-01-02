import type { Metadata } from "next";
import { BgRemoverTool } from "@/components/tools/BgRemoverTool";

const title = "AI Background Remover — Free Browser AI, Passport Blue & Transparent PNG";
const description =
  "Remove photo backgrounds free with browser-based AI. Replace with Transparent PNG, White, or Passport Blue (#2563eb). Zero server uploads.";
const url = "https://resizeora-in.vercel.app/bg-remover";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: {
    title: `${title} | Resizeora`,
    description,
    url,
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Resizeora AI Background Remover" }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${title} | Resizeora`,
    description,
    images: ["/og-image.png"],
  },
};

export default function BgRemoverPage() {
  return <BgRemoverTool />;
}
