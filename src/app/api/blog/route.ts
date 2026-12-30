import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";

const BLOG_DIR = path.join(process.cwd(), "src", "content", "blog");

function sanitizeSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function escapeYaml(val: string): string {
  return val.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\r?\n/g, " ");
}

export async function POST(req: Request) {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json(
      { error: "Blog publishing API is disabled in production." },
      { status: 403 }
    );
  }
  try {
    const body = await req.json();
    const title = String(body.title || "").trim();
    const titleTa = String(body.titleTa || "").trim();
    const excerpt = String(body.excerpt || "").trim();
    const excerptTa = String(body.excerptTa || "").trim();
    const category = String(body.category || "Guides").trim();
    const date = String(body.date || new Date().toISOString().slice(0, 10)).trim();
    const readTime = String(body.readTime || "3 min read").trim();
    const relatedTool = String(body.relatedTool || "/").trim();
    const relatedToolLabel = String(body.relatedToolLabel || "Open Tool").trim();
    const content = String(body.content || "").trim();
    const slug = sanitizeSlug(String(body.slug || title));

    if (!title || !content || !slug) {
      return NextResponse.json(
        { error: "Title, slug, and content are required." },
        { status: 400 }
      );
    }

    if (slug.startsWith("_")) {
      return NextResponse.json(
        { error: "Slug cannot start with an underscore." },
        { status: 400 }
      );
    }

    const lines = [
      "---",
      `title: "${escapeYaml(title)}"`,
      ...(titleTa ? [`titleTa: "${escapeYaml(titleTa)}"`] : []),
      `excerpt: "${escapeYaml(excerpt || title)}"`,
      ...(excerptTa ? [`excerptTa: "${escapeYaml(excerptTa)}"`] : []),
      `category: "${escapeYaml(category)}"`,
      `date: "${escapeYaml(date)}"`,
      `readTime: "${escapeYaml(readTime)}"`,
      `relatedTool: "${escapeYaml(relatedTool)}"`,
      `relatedToolLabel: "${escapeYaml(relatedToolLabel)}"`,
      "---",
      "",
      content,
      "",
    ];

    const markdown = lines.join("\n");

    if (!fs.existsSync(BLOG_DIR)) {
      fs.mkdirSync(BLOG_DIR, { recursive: true });
    }

    const filePath = path.join(BLOG_DIR, `${slug}.md`);
    fs.writeFileSync(filePath, markdown, "utf8");

    return NextResponse.json({
      ok: true,
      slug,
      path: `src/content/blog/${slug}.md`,
      url: `/blog/${slug}`,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Could not write file on this host.";
    return NextResponse.json(
      {
        error: `Direct save works only on local dev server (${message}). Please click 'Download .md' instead.`,
      },
      { status: 500 }
    );
  }
}
