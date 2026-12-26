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
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { useApp } from "@/components/Providers";

export default function HomePage() {
  const { t } = useApp();

  const toolCards = [
    {
      href: "/image-compressor",
      title: t.tools.compressor.title,
      desc: t.tools.compressor.shortDesc,
      badge: t.tools.compressor.badge,
      icon: Minimize2,
      color: "from-indigo-600 to-indigo-500",
    },
    {
      href: "/image-resizer",
      title: t.tools.resizer.title,
      desc: t.tools.resizer.shortDesc,
      badge: t.tools.resizer.badge,
      icon: Maximize2,
      color: "from-blue-600 to-cyan-500",
    },
    {
      href: "/pdf-merge",
      title: t.tools.pdfMerge.title,
      desc: t.tools.pdfMerge.shortDesc,
      badge: t.tools.pdfMerge.badge,
      icon: Files,
      color: "from-emerald-600 to-teal-500",
    },
    {
      href: "/jpg-to-pdf",
      title: t.tools.jpgToPdf.title,
      desc: t.tools.jpgToPdf.shortDesc,
      badge: t.tools.jpgToPdf.badge,
      icon: ImageIcon,
      color: "from-violet-600 to-indigo-500",
    },
    {
      href: "/bg-remover",
      title: t.tools.bgRemover.title,
      desc: t.tools.bgRemover.shortDesc,
      badge: t.tools.bgRemover.badge,
      icon: Sparkles,
      color: "from-emerald-500 to-indigo-600",
    },
    {
      href: "/image-converter",
      title: t.tools.converter.title,
      desc: t.tools.converter.shortDesc,
      badge: t.tools.converter.badge,
      icon: RefreshCw,
      color: "from-cyan-600 to-indigo-600",
    },
    {
      href: "/qr-generator",
      title: t.tools.qrGenerator.title,
      desc: t.tools.qrGenerator.shortDesc,
      badge: t.tools.qrGenerator.badge,
      icon: QrCode,
      color: "from-indigo-600 to-emerald-500",
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="text-center max-w-3xl mx-auto py-6 sm:py-12">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 text-xs sm:text-sm font-semibold mb-5">
          <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>{t.tagline}</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
          <span className="bg-gradient-to-r from-indigo-600 via-blue-600 to-emerald-600 bg-clip-text text-transparent">
            {t.heroTitle}
          </span>
        </h1>

        <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
          {t.heroSubtitle}
        </p>
      </section>

      {/* Responsive Tool Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-4">
        {toolCards.map((tool) => {
          const Icon = tool.icon;
          return (
            <Link
              key={tool.href}
              href={tool.href}
              className="group flex flex-col justify-between p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-500 dark:hover:border-indigo-500 shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 ease-out"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div
                    className={`w-12 h-12 rounded-xl bg-gradient-to-br ${tool.color} text-white flex items-center justify-center shadow-sm`}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                    {tool.badge}
                  </span>
                </div>

                <h2 className="text-lg font-bold group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                  {tool.title}
                </h2>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {tool.desc}
                </p>
              </div>

              <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                <span>{t.common.openTool}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          );
        })}
      </section>
    </div>
  );
}
