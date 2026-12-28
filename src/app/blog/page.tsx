import type { Metadata } from "next";
import { BlogListClient } from "@/components/BlogListClient";
import { SITE_URL } from "@/data/blogPosts";

export const metadata: Metadata = {
  title: "Blog — Free Image, PDF, Exam & QR Code Guides",
  description:
    "Step-by-step guides for TNPSC/SSC photo compression, passport photo backgrounds, WebP to JPG conversion, private PDF merging, and custom QR codes.",
  alternates: {
    canonical: `${SITE_URL}/blog`,
  },
  openGraph: {
    title: "Blog | Resizeora",
    description: "Practical, privacy-first guides for students, creators, and small businesses.",
    url: `${SITE_URL}/blog`,
    type: "website",
  },
};

export default function BlogPage() {
  return <BlogListClient />;
}
