import type { Metadata } from "next";
import { BlogListClient } from "@/components/BlogListClient";
import { getAllPosts, SITE_URL } from "@/lib/blog";

const title = "Blog — Free Image, PDF, Exam & QR Code Guides";
const description =
  "Step-by-step guides for TNPSC/SSC photo compression, passport photo backgrounds, WebP to JPG conversion, private PDF merging, and custom QR codes.";
const url = `${SITE_URL}/blog`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: {
    title: `${title} | Resizeora`,
    description,
    url,
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Resizeora Blog" }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${title} | Resizeora`,
    description,
    images: ["/og-image.png"],
  },
};

export default function BlogPage() {
  const posts = getAllPosts();
  return <BlogListClient posts={posts} />;
}
