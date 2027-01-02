"use client";

import React from "react";
import Link from "next/link";
import { useApp } from "./Providers";
import { AdPlaceholder } from "./AdPlaceholder";

export function Footer() {
  const { t } = useApp();

  return (
    <footer className="mt-20 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b0f19]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <AdPlaceholder slot="footer" />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-slate-200 dark:border-slate-800">
          <div className="space-y-3">
            <Link href="/" className="flex items-center gap-2 font-bold text-lg text-slate-900 dark:text-slate-50">
              <img src="/logo.webp" alt="Resizeora" className="w-7 h-7 rounded-lg object-contain border border-slate-200 dark:border-slate-700" />
              <span>{t.brandName}</span>
            </Link>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {t.tagline}
            </p>
          </div>

          <div className="space-y-2.5 text-sm">
            <p className="font-semibold text-slate-900 dark:text-slate-100">Image Tools</p>
            <ul className="space-y-2 text-slate-600 dark:text-slate-400">
              <li><Link href="/exam-photo-pack" className="hover:text-indigo-600 dark:hover:text-indigo-400">{t.tools.examPack.title}</Link></li>
              <li><Link href="/image-merge" className="hover:text-indigo-600 dark:hover:text-indigo-400">{t.tools.imageMerge.title}</Link></li>
              <li><Link href="/image-compressor" className="hover:text-indigo-600 dark:hover:text-indigo-400">{t.tools.compressor.title}</Link></li>
              <li><Link href="/image-resizer" className="hover:text-indigo-600 dark:hover:text-indigo-400">{t.tools.resizer.title}</Link></li>
              <li><Link href="/image-converter" className="hover:text-indigo-600 dark:hover:text-indigo-400">{t.tools.converter.title}</Link></li>
              <li><Link href="/bg-remover" className="hover:text-indigo-600 dark:hover:text-indigo-400">{t.tools.bgRemover.title}</Link></li>
            </ul>
          </div>

          <div className="space-y-2.5 text-sm">
            <p className="font-semibold text-slate-900 dark:text-slate-100">PDF &amp; Utilities</p>
            <ul className="space-y-2 text-slate-600 dark:text-slate-400">
              <li><Link href="/pdf-merge" className="hover:text-indigo-600 dark:hover:text-indigo-400">{t.tools.pdfMerge.title}</Link></li>
              <li><Link href="/jpg-to-pdf" className="hover:text-indigo-600 dark:hover:text-indigo-400">{t.tools.jpgToPdf.title}</Link></li>
              <li><Link href="/qr-generator" className="hover:text-indigo-600 dark:hover:text-indigo-400">{t.tools.qrGenerator.title}</Link></li>
              <li><Link href="/blog" className="hover:text-indigo-600 dark:hover:text-indigo-400">{t.nav.blog}</Link></li>
            </ul>
          </div>

          <div className="space-y-2.5 text-sm">
            <p className="font-semibold text-slate-900 dark:text-slate-100">Company</p>
            <ul className="space-y-2 text-slate-600 dark:text-slate-400">
              <li><Link href="/about" className="hover:text-indigo-600 dark:hover:text-indigo-400">{t.nav.about}</Link></li>
              <li><Link href="/privacy" className="hover:text-indigo-600 dark:hover:text-indigo-400">{t.nav.privacy}</Link></li>
              <li><Link href="/terms" className="hover:text-indigo-600 dark:hover:text-indigo-400">{t.nav.terms}</Link></li>
              <li><Link href="/contact" className="hover:text-indigo-600 dark:hover:text-indigo-400">{t.nav.contact}</Link></li>
            </ul>
          </div>
        </div>

        <p className="pt-6 text-center text-xs text-slate-500 dark:text-slate-400">
          {t.common.copyright}
        </p>
      </div>
    </footer>
  );
}
