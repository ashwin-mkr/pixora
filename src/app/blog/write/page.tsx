import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogEditorClient } from "@/components/BlogEditorClient";

export const metadata: Metadata = {
  title: "Write New Blog Post",
  description: "Local development blog editor for Resizeora.",
  robots: { index: false, follow: false },
};

export default function BlogWritePage() {
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }
  return <BlogEditorClient />;
}
