"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Calendar, Clock, Share2, Lightbulb, ChevronRight } from "lucide-react";
import type { BlogPost } from "@/data/blogPosts";
import { useApp } from "@/components/Providers";
import { FaqAccordion } from "@/components/FaqAccordion";

export function BlogPostClient({ post }: { post: BlogPost }) {
  const { lang, t } = useApp();

  const handleWhatsappShare = () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    const text = encodeURIComponent(`${post.title} — ${url}`);
    window.open(`https://wa.me/?text=${text}`, "_blank", "noopener,noreferrer");
  };

  return (
    <article className="max-w-3xl mx-auto">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-6">
        <Link href="/" className="hover:text-indigo-600 dark:hover:text-indigo-400">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href="/blog" className="hover:text-indigo-600 dark:hover:text-indigo-400">
          Blog
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-slate-800 dark:text-slate-200 font-medium truncate max-w-[220px] sm:max-w-sm">
          {post.title}
        </span>
      </nav>

      {/* Header */}
      <header className="mb-8">
        <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm mb-4">
          <span className="px-3 py-1 rounded-full font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
            {post.category}
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
            <Calendar className="w-4 h-4" />
            {post.date}
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
            <Clock className="w-4 h-4" />
            {post.readTime}
          </span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
          {lang === "ta" && post.titleTa ? post.titleTa : post.title}
        </h1>
        <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
          {lang === "ta" && post.excerptTa ? post.excerptTa : post.excerpt}
        </p>
      </header>

      {/* Table of Contents */}
      {post.sections.length > 1 && (
        <div className="mb-8 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
            In this guide
          </p>
          <ul className="space-y-1.5 text-sm font-medium text-indigo-600 dark:text-indigo-400">
            {post.sections.map((sec, idx) => (
              <li key={sec.heading}>
                <a href={`#sec-${idx}`} className="hover:underline">
                  {idx + 1}. {sec.heading}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Article Body */}
      <div className="space-y-8 text-slate-700 dark:text-slate-300 leading-relaxed">
        {post.sections.map((sec, idx) => (
          <section key={sec.heading} id={`sec-${idx}`} className="space-y-3 scroll-mt-24">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {sec.heading}
            </h2>
            {sec.paragraphs?.map((p) => (
              <p key={p} className="text-sm sm:text-base">
                {p}
              </p>
            ))}
            {sec.bullets && (
              <ul className="list-disc pl-6 space-y-2 text-sm sm:text-base">
                {sec.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            )}
            {sec.tip && (
              <div className="flex items-start gap-3 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-200 text-sm">
                <Lightbulb className="w-5 h-5 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
                <span>
                  <strong>Pro Tip:</strong> {sec.tip}
                </span>
              </div>
            )}
          </section>
        ))}
      </div>

      {/* Related Tool CTA Box */}
      <div className="mt-10 p-6 rounded-2xl bg-gradient-to-r from-indigo-600 to-emerald-600 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-white/80">
            Free • 100% Private
          </p>
          <p className="text-lg font-bold mt-0.5">
            {lang === "ta" && post.relatedToolLabelTa ? post.relatedToolLabelTa : post.relatedToolLabel}
          </p>
        </div>
        <Link
          href={post.relatedTool}
          className="min-h-[48px] px-5 rounded-xl bg-white text-indigo-700 font-bold text-sm hover:bg-slate-100 active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2 shrink-0"
        >
          <span>{t.common.openTool}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Share & Back */}
      <div className="mt-6 flex flex-col sm:flex-row gap-3">
        <button
          type="button"
          onClick={handleWhatsappShare}
          className="w-full sm:w-auto min-h-[48px] px-5 rounded-xl font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2"
        >
          <Share2 className="w-5 h-5" />
          <span>{t.common.shareWhatsapp}</span>
        </button>
        <Link
          href="/blog"
          className="w-full sm:w-auto min-h-[48px] px-5 rounded-xl font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-[0.98] transition-all inline-flex items-center justify-center"
        >
          ← Back to Blog
        </Link>
      </div>

      {post.faqs && post.faqs.length > 0 && <FaqAccordion items={post.faqs} />}
    </article>
  );
}
