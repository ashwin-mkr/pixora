"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Calendar, Clock, PenLine } from "lucide-react";
import type { BlogPostMeta } from "@/lib/blog";
import { useApp } from "@/components/Providers";

export function BlogListClient({ posts }: { posts: BlogPostMeta[] }) {
  const { lang } = useApp();

  return (
    <div className="max-w-5xl mx-auto">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
          <span className="bg-gradient-to-r from-indigo-600 to-emerald-600 bg-clip-text text-transparent">
            {lang === "ta" ? "ரீசைசோரா வலைப்பதிவு" : "Resizeora Blog"}
          </span>
        </h1>
        <p className="mt-3 text-base sm:text-lg text-slate-600 dark:text-slate-400">
          {lang === "ta"
            ? "TNPSC/SSC தேர்வு வழிகாட்டிகள், போட்டோ, PDF மற்றும் QR கோட் குறிப்புகள்."
            : "Practical guides for TNPSC/SSC exam uploads, image editing, private PDF tools, and custom QR codes."}
        </p>
        <div className="mt-5">
          <Link
            href="/blog/write"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-xl font-semibold text-sm text-white bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] transition-all shadow-sm"
          >
            <PenLine className="w-4 h-4" />
            <span>{lang === "ta" ? "+ புதிய பதிவு எழுது" : "Write New Post"}</span>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {posts.map((post) => (
          <Link
            key={post.slug}
            href={`/blog/${post.slug}`}
            className="group flex flex-col justify-between p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-500 dark:hover:border-indigo-500 shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 ease-out"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs mb-3">
                <span className="px-2.5 py-1 rounded-full font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                  {post.category}
                </span>
                <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                  <Calendar className="w-3.5 h-3.5" />
                  {post.date}
                </span>
                <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                  <Clock className="w-3.5 h-3.5" />
                  {post.readTime}
                </span>
              </div>

              <h2 className="text-lg sm:text-xl font-bold leading-snug group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                {lang === "ta" && post.titleTa ? post.titleTa : post.title}
              </h2>
              <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {lang === "ta" && post.excerptTa ? post.excerptTa : post.excerpt}
              </p>
            </div>

            <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 dark:text-indigo-400">
              <span>{lang === "ta" ? "மேலும் படிக்க" : "Read More"}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
