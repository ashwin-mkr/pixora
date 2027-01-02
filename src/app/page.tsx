"use client";

import React from "react";
import Link from "next/link";
import {
  Minimize2,
  Maximize2,
  Files,
  Image as ImageIcon,
  Sparkles,
  RefreshCw,
  QrCode,
  FileBadge2,
  LayoutGrid,
  ArrowRight,
} from "lucide-react";
import { useApp } from "@/components/Providers";

export default function HomePage() {
  const { t } = useApp();

  const toolCards = [
    {
      href: "/exam-photo-pack",
      title: t.tools.examPack.title,
      desc: t.tools.examPack.shortDesc,
      badge: t.tools.examPack.badge,
      icon: FileBadge2,
    },
    {
      href: "/image-merge",
      title: t.tools.imageMerge.title,
      desc: t.tools.imageMerge.shortDesc,
      badge: t.tools.imageMerge.badge,
      icon: LayoutGrid,
    },
    {
      href: "/image-compressor",
      title: t.tools.compressor.title,
      desc: t.tools.compressor.shortDesc,
      badge: t.tools.compressor.badge,
      icon: Minimize2,
    },
    {
      href: "/image-resizer",
      title: t.tools.resizer.title,
      desc: t.tools.resizer.shortDesc,
      badge: t.tools.resizer.badge,
      icon: Maximize2,
    },
    {
      href: "/image-converter",
      title: t.tools.converter.title,
      desc: t.tools.converter.shortDesc,
      badge: t.tools.converter.badge,
      icon: RefreshCw,
    },
    {
      href: "/pdf-merge",
      title: t.tools.pdfMerge.title,
      desc: t.tools.pdfMerge.shortDesc,
      badge: t.tools.pdfMerge.badge,
      icon: Files,
    },
    {
      href: "/jpg-to-pdf",
      title: t.tools.jpgToPdf.title,
      desc: t.tools.jpgToPdf.shortDesc,
      badge: t.tools.jpgToPdf.badge,
      icon: ImageIcon,
    },
    {
      href: "/bg-remover",
      title: t.tools.bgRemover.title,
      desc: t.tools.bgRemover.shortDesc,
      badge: t.tools.bgRemover.badge,
      icon: Sparkles,
    },
    {
      href: "/qr-generator",
      title: t.tools.qrGenerator.title,
      desc: t.tools.qrGenerator.shortDesc,
      badge: t.tools.qrGenerator.badge,
      icon: QrCode,
    },
  ];

  return (
    <div className="space-y-12 sm:space-y-16">
      {/* Astryx Neutral Classic Centered Hero */}
      <section className="text-center max-w-3xl mx-auto pt-4 sm:pt-10 pb-2">
        <p className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium tracking-wide bg-neutral-100 dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-800 mb-5">
          {t.tagline}
        </p>

        <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-bold tracking-tight leading-[1.1] text-neutral-950 dark:text-white">
          {t.heroTitle}
        </h1>

        <p className="mt-5 text-base sm:text-lg text-neutral-600 dark:text-neutral-400 leading-relaxed max-w-2xl mx-auto">
          {t.heroSubtitle}
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/exam-photo-pack"
            className="w-full sm:w-auto min-h-[48px] px-6 rounded-xl font-semibold text-sm text-white bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2 shadow-sm"
          >
            <span>{t.tools.examPack.title}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/image-merge"
            className="w-full sm:w-auto min-h-[48px] px-6 rounded-xl font-semibold text-sm text-white bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200 active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2 shadow-sm"
          >
            <span>{t.tools.imageMerge.title}</span>
          </Link>
        </div>
      </section>

      {/* Balanced Uniform Tool Card Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {toolCards.map((tool) => {
          const Icon = tool.icon;
          const isExamPack = tool.href === "/exam-photo-pack";
          return (
            <Link
              key={tool.href}
              href={tool.href}
              className={`group flex flex-col justify-between p-5 rounded-2xl border bg-white dark:bg-[#141414] shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 ease-out ${
                isExamPack
                  ? "border-emerald-300/80 dark:border-emerald-800/80 hover:border-emerald-500"
                  : "border-neutral-200 dark:border-neutral-800 hover:border-neutral-400 dark:hover:border-neutral-600"
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div
                    className={`w-10 h-10 rounded-xl border flex items-center justify-center ${
                      isExamPack
                        ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border-emerald-200/80 dark:border-emerald-900/60"
                        : "bg-neutral-100 dark:bg-neutral-900 text-neutral-800 dark:text-neutral-200 border-neutral-200 dark:border-neutral-800"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
                      isExamPack
                        ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-800/80"
                        : "bg-neutral-100 dark:bg-neutral-900 text-neutral-600 dark:text-neutral-400 border-neutral-200 dark:border-neutral-800"
                    }`}
                  >
                    {tool.badge}
                  </span>
                </div>

                <h2
                  className={`text-[15px] font-semibold text-neutral-950 dark:text-neutral-50 transition-colors ${
                    isExamPack ? "group-hover:text-emerald-600 dark:group-hover:text-emerald-400" : ""
                  }`}
                >
                  {tool.title}
                </h2>
                <p className="mt-1.5 text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed line-clamp-2">
                  {tool.desc}
                </p>
              </div>

              <div
                className={`mt-4 inline-flex items-center gap-1 text-xs font-semibold ${
                  isExamPack
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-neutral-700 dark:text-neutral-300"
                }`}
              >
                <span>{t.common.openTool}</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </Link>
          );
        })}
      </section>
    </div>
  );
}
