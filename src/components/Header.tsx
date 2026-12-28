"use client";

import React from "react";
import Link from "next/link";
import { Moon, Sun, Languages } from "lucide-react";
import { useApp } from "./Providers";

export function Header() {
  const { lang, setLang, theme, toggleTheme, t } = useApp();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <img
            src="/logo.webp"
            alt="Resizeora Logo"
            className="w-9 h-9 rounded-lg object-contain bg-slate-900/5 dark:bg-slate-800/60 p-0.5"
          />
          <div className="leading-tight">
            <span className="font-extrabold text-lg bg-gradient-to-r from-indigo-600 to-emerald-600 bg-clip-text text-transparent">
              {t.brandName}
            </span>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-0.5 text-sm font-medium text-slate-600 dark:text-slate-300">
          <Link href="/image-compressor" className="px-2.5 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
            {t.nav.compressor}
          </Link>
          <Link href="/image-resizer" className="px-2.5 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
            {t.nav.resizer}
          </Link>
          <Link href="/image-converter" className="px-2.5 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
            {t.nav.converter}
          </Link>
          <Link href="/pdf-merge" className="px-2.5 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
            {t.nav.pdfMerge}
          </Link>
          <Link href="/jpg-to-pdf" className="px-2.5 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
            {t.nav.jpgToPdf}
          </Link>
          <Link href="/bg-remover" className="px-2.5 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
            {t.nav.bgRemover}
          </Link>
          <Link href="/qr-generator" className="px-2.5 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
            {t.nav.qrGenerator}
          </Link>
          <Link href="/blog" className="px-2.5 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
            {t.nav.blog}
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLang(lang === "en" ? "ta" : "en")}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 hover:border-indigo-500 transition-colors"
            aria-label="Toggle language"
          >
            <Languages className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>{lang === "en" ? "தமிழ்" : "English"}</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 hover:border-indigo-500 transition-colors"
            aria-label="Toggle dark or light mode"
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-700" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
