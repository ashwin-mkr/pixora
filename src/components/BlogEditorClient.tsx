"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Download, Save, Eye, PenLine, ArrowLeft, CheckCircle2, AlertCircle } from "lucide-react";
import { useApp } from "@/components/Providers";

const TOOL_OPTIONS = [
  { href: "/image-compressor", label: "Open Image Compressor" },
  { href: "/image-resizer", label: "Open Image Resizer" },
  { href: "/image-converter", label: "Open Image Format Converter" },
  { href: "/pdf-merge", label: "Open PDF Merge Tool" },
  { href: "/jpg-to-pdf", label: "Open JPG to PDF Tool" },
  { href: "/bg-remover", label: "Open AI Background Remover" },
  { href: "/qr-generator", label: "Open QR Code Generator" },
];

const CATEGORIES = ["Exam Tips", "Image Tools", "PDF Tools", "QR Guides"];

function toSlug(val: string) {
  return val
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function escapeYaml(val: string) {
  return val.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\r?\n/g, " ");
}

export function BlogEditorClient() {
  const { showToast } = useApp();
  const [title, setTitle] = useState("");
  const [titleTa, setTitleTa] = useState("");
  const [customSlug, setCustomSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [excerptTa, setExcerptTa] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [relatedTool, setRelatedTool] = useState(TOOL_OPTIONS[0].href);
  const [content, setContent] = useState(
    "## Introduction\n\nWrite your article here...\n\n- Step 1: Open Resizeora\n- Step 2: Upload your file\n- Step 3: Download the result\n\n> **Pro Tip:** Keep paragraphs short and easy to read on mobile!"
  );

  const [showPreview, setShowPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ type: "ok" | "err"; msg: string; url?: string } | null>(
    null
  );

  const slug = customSlug.trim() ? toSlug(customSlug) : toSlug(title);
  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
  const readTime = `${Math.max(1, Math.ceil(wordCount / 180))} min read`;
  const relatedToolLabel =
    TOOL_OPTIONS.find((o) => o.href === relatedTool)?.label || "Open Tool";

  const buildMarkdown = () =>
    [
      "---",
      `title: "${escapeYaml(title.trim() || "Untitled Post")}"`,
      ...(titleTa.trim() ? [`titleTa: "${escapeYaml(titleTa.trim())}"`] : []),
      `excerpt: "${escapeYaml(excerpt.trim() || title.trim())}"`,
      ...(excerptTa.trim() ? [`excerptTa: "${escapeYaml(excerptTa.trim())}"`] : []),
      `category: "${escapeYaml(category)}"`,
      `date: "${today}"`,
      `readTime: "${readTime}"`,
      `relatedTool: "${relatedTool}"`,
      `relatedToolLabel: "${escapeYaml(relatedToolLabel)}"`,
      "---",
      "",
      content.trim(),
      "",
    ].join("\n");

  const insertSnippet = (snippet: string) => {
    setContent((prev) => `${prev}${prev.endsWith("\n") || !prev ? "" : "\n\n"}${snippet}`);
  };

  const handleSaveLocal = async () => {
    setStatus(null);
    if (!title.trim() || !slug || !content.trim()) {
      setStatus({ type: "err", msg: "Please enter a title and article content first." });
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/blog", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          titleTa,
          slug,
          excerpt,
          excerptTa,
          category,
          date: today,
          readTime,
          relatedTool,
          relatedToolLabel,
          content,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ type: "err", msg: data.error || "Failed to save post." });
        showToast(data.error || "Failed to save post.", "error");
        return;
      }
      setStatus({
        type: "ok",
        msg: `Saved to ${data.path}!`,
        url: data.url,
      });
      showToast("✅ Blog post saved locally!");
    } catch {
      setStatus({
        type: "err",
        msg: "Direct save failed. Click 'Download .md' to save the file manually.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadMd = () => {
    if (!title.trim()) {
      setStatus({ type: "err", msg: "Please enter a title before downloading." });
      return;
    }
    const md = buildMarkdown();
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${slug || "new-post"}.md`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("✅ .md file downloaded!");
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Blog</span>
          </Link>
          <h1 className="text-2xl sm:text-4xl font-extrabold">Write a New Blog Post</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Write in plain text/Markdown, then save directly to{" "}
            <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-xs">
              src/content/blog/{slug || "your-post"}.md
            </code>{" "}
            or download the <code>.md</code> file.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowPreview((p) => !p)}
          className="min-h-[42px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-semibold text-sm inline-flex items-center gap-2 hover:border-indigo-500 transition-colors"
        >
          {showPreview ? <PenLine className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          <span>{showPreview ? "Back to Editor" : "Preview"}</span>
        </button>
      </div>

      {status && (
        <div
          role="alert"
          className={`mb-6 p-4 rounded-xl border text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            status.type === "ok"
              ? "bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-200"
              : "bg-red-50 dark:bg-red-950/50 border-red-200 dark:border-red-900 text-red-700 dark:text-red-300"
          }`}
        >
          <span className="inline-flex items-center gap-2 font-medium">
            {status.type === "ok" ? (
              <CheckCircle2 className="w-5 h-5 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 shrink-0" />
            )}
            {status.msg}
          </span>
          {status.url && (
            <Link
              href={status.url}
              className="px-4 py-2 rounded-lg bg-emerald-600 text-white font-semibold text-xs hover:bg-emerald-700 text-center"
            >
              View Post →
            </Link>
          )}
        </div>
      )}

      {showPreview ? (
        <div className="p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-semibold">
              {category}
            </span>
            <span className="text-slate-500">{today}</span>
            <span className="text-slate-500">{readTime}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold">{title || "Untitled Post"}</h2>
          {excerpt && <p className="text-slate-600 dark:text-slate-400">{excerpt}</p>}
          <hr className="border-slate-200 dark:border-slate-800" />
          <pre className="whitespace-pre-wrap font-sans text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
            {content}
          </pre>
        </div>
      ) : (
        <div className="p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1.5">Title (English) *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. How to Resize Photo for Passport Free"
                className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1.5">Title (தமிழ் - optional)</label>
              <input
                type="text"
                value={titleTa}
                onChange={(e) => setTitleTa(e.target.value)}
                placeholder="தமிழ் தலைப்பு"
                className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1.5">URL Slug</label>
              <input
                type="text"
                value={customSlug}
                onChange={(e) => setCustomSlug(e.target.value)}
                placeholder={slug || "auto-generated"}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1.5">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1.5">Related Tool</label>
              <select
                value={relatedTool}
                onChange={(e) => setRelatedTool(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              >
                {TOOL_OPTIONS.map((opt) => (
                  <option key={opt.href} value={opt.href}>
                    {opt.label.replace("Open ", "")}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1.5">Short Excerpt (English)</label>
              <input
                type="text"
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="1–2 line summary for Blog card & Google"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1.5">Excerpt (தமிழ் - optional)</label>
              <input
                type="text"
                value={excerptTa}
                onChange={(e) => setExcerptTa(e.target.value)}
                placeholder="தமிழ் சுருக்கம்"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              />
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <label className="text-sm font-semibold">
                Article Content (Markdown) •{" "}
                <span className="text-slate-500 font-normal">
                  {wordCount} words • {readTime}
                </span>
              </label>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => insertSnippet("## New Heading\n\n")}
                  className="px-2.5 py-1 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:border-indigo-500"
                >
                  + Heading
                </button>
                <button
                  type="button"
                  onClick={() => insertSnippet("- Point 1\n- Point 2\n- Point 3")}
                  className="px-2.5 py-1 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:border-indigo-500"
                >
                  + List
                </button>
                <button
                  type="button"
                  onClick={() => insertSnippet("> **Pro Tip:** Write a helpful tip here.")}
                  className="px-2.5 py-1 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:border-indigo-500"
                >
                  + Tip Box
                </button>
              </div>
            </div>
            <textarea
              rows={12}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono leading-relaxed"
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSaveLocal()}
              className="w-full sm:flex-1 min-h-[48px] px-6 rounded-xl font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] disabled:opacity-50 transition-all inline-flex items-center justify-center gap-2 shadow-sm"
            >
              <Save className="w-5 h-5" />
              <span>{saving ? "Saving..." : "Save Post to Blog"}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadMd}
              className="w-full sm:w-auto min-h-[48px] px-6 rounded-xl font-semibold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2 shadow-sm"
            >
              <Download className="w-5 h-5" />
              <span>Download .md</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
