import type { Metadata } from "next";
import { BlogEditorClient } from "@/components/BlogEditorClient";

export const metadata: Metadata = {
  title: "Write New Blog Post",
  description: "Create and publish a new Markdown blog post for Resizeora.",
  robots: { index: false, follow: false },
};

export default function BlogWritePage() {
  return <BlogEditorClient />;
}
