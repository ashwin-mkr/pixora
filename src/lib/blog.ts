import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { remark } from "remark";
import html from "remark-html";

export const SITE_URL = "https://resizeora-in.vercel.app";

const BLOG_DIR = path.join(process.cwd(), "src", "content", "blog");

export interface BlogPostMeta {
  slug: string;
  title: string;
  titleTa?: string;
  excerpt: string;
  excerptTa?: string;
  category: string;
  date: string;
  readTime: string;
  relatedTool: string;
  relatedToolLabel: string;
}

export interface BlogPostWithHtml extends BlogPostMeta {
  contentHtml: string;
}

function getMarkdownSlugs(): string[] {
  if (!fs.existsSync(BLOG_DIR)) return [];
  return fs
    .readdirSync(BLOG_DIR)
    .filter((file) => file.endsWith(".md") && !file.startsWith("_"))
    .map((file) => file.replace(/\.md$/, ""));
}

export function getAllSlugs(): string[] {
  return getMarkdownSlugs();
}

export function getAllPosts(): BlogPostMeta[] {
  const slugs = getMarkdownSlugs();
  const posts = slugs.map((slug) => {
    const fullPath = path.join(BLOG_DIR, `${slug}.md`);
    const fileContents = fs.readFileSync(fullPath, "utf8");
    const { data } = matter(fileContents);

    return {
      slug,
      title: String(data.title || slug),
      titleTa: data.titleTa ? String(data.titleTa) : undefined,
      excerpt: String(data.excerpt || ""),
      excerptTa: data.excerptTa ? String(data.excerptTa) : undefined,
      category: String(data.category || "Guides"),
      date: String(data.date || "2026-01-01"),
      readTime: String(data.readTime || "3 min read"),
      relatedTool: String(data.relatedTool || "/"),
      relatedToolLabel: String(data.relatedToolLabel || "Open Tool"),
    };
  });

  // Sort newest date first
  return posts.sort((a, b) => (a.date < b.date ? 1 : -1));
}

export async function getPostBySlug(slug: string): Promise<BlogPostWithHtml | null> {
  if (slug.startsWith("_")) return null;
  const fullPath = path.join(BLOG_DIR, `${slug}.md`);
  if (!fs.existsSync(fullPath)) return null;

  const fileContents = fs.readFileSync(fullPath, "utf8");
  const { data, content } = matter(fileContents);
  const processed = await remark().use(html).process(content);

  return {
    slug,
    title: String(data.title || slug),
    titleTa: data.titleTa ? String(data.titleTa) : undefined,
    excerpt: String(data.excerpt || ""),
    excerptTa: data.excerptTa ? String(data.excerptTa) : undefined,
    category: String(data.category || "Guides"),
    date: String(data.date || "2026-01-01"),
    readTime: String(data.readTime || "3 min read"),
    relatedTool: String(data.relatedTool || "/"),
    relatedToolLabel: String(data.relatedToolLabel || "Open Tool"),
    contentHtml: processed.toString(),
  };
}
