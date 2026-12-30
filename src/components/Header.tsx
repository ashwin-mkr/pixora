"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Moon, Sun, Languages, Menu, X } from "lucide-react";
import { useApp } from "./Providers";

export function Header() {
  const { lang, setLang, theme, toggleTheme, t } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = [
    { href: "/exam-photo-pack", label: t.nav.examPack },
    { href: "/image-compressor", label: t.nav.compressor },
    { href: "/image-resizer", label: t.nav.resizer },
    { href: "/image-converter", label: t.nav.converter },
    { href: "/pdf-merge", label: t.nav.pdfMerge },
    { href: "/jpg-to-pdf", label: t.nav.jpgToPdf },
    { href: "/bg-remover", label: t.nav.bgRemover },
    { href: "/qr-generator", label: t.nav.qrGenerator },
    { href: "/blog", label: t.nav.blog },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-[#0b0f19]/85 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <img
            src="/logo.webp"
            alt="Resizeora Logo"
            className="w-8 h-8 rounded-lg object-contain bg-slate-900/5 dark:bg-slate-800 p-0.5 border border-slate-200 dark:border-slate-700"
          />
          <span className="font-bold text-lg tracking-tight text-slate-900 dark:text-slate-50">
            {t.brandName}
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-0.5 text-sm font-medium text-slate-600 dark:text-slate-300">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="px-2.5 py-2 rounded-lg hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLang(lang === "en" ? "ta" : "en")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111827] hover:border-indigo-500 text-slate-700 dark:text-slate-200 transition-colors"
            aria-label="Toggle language"
          >
            <Languages className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>{lang === "en" ? "தமிழ்" : "EN"}</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111827] hover:border-indigo-500 text-slate-700 dark:text-slate-200 transition-colors"
            aria-label="Toggle dark or light mode"
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111827] text-slate-700 dark:text-slate-200"
            aria-label="Toggle navigation menu"
          >
            {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {menuOpen && (
        <nav className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b0f19] px-4 py-3 grid grid-cols-2 gap-1.5 text-sm font-medium">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className="px-3 py-2.5 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
