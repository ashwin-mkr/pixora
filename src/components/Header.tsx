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
    { href: "/image-merge", label: t.nav.imageMerge },
    { href: "/image-converter", label: t.nav.converter },
    { href: "/pdf-merge", label: t.nav.pdfMerge },
    { href: "/jpg-to-pdf", label: t.nav.jpgToPdf },
    { href: "/bg-remover", label: t.nav.bgRemover },
    { href: "/qr-generator", label: t.nav.qrGenerator },
    { href: "/blog", label: t.nav.blog },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200 dark:border-neutral-800 bg-white/85 dark:bg-[#0a0a0a]/85 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <img
            src="/logo.webp"
            alt="Resizeora Logo"
            className="w-8 h-8 rounded-lg object-contain bg-neutral-100 dark:bg-neutral-900 p-0.5 border border-neutral-200 dark:border-neutral-800"
          />
          <span className="font-bold text-lg tracking-tight text-neutral-950 dark:text-neutral-50">
            {t.brandName}
          </span>
        </Link>

        <nav className="hidden xl:flex items-center gap-0.5 text-[13px] font-medium text-neutral-600 dark:text-neutral-300">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="px-2.5 py-2 rounded-lg hover:text-neutral-950 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800/70 transition-colors whitespace-nowrap"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLang(lang === "en" ? "ta" : "en")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141414] hover:border-neutral-400 dark:hover:border-neutral-600 text-neutral-800 dark:text-neutral-200 transition-colors"
            aria-label="Toggle language"
          >
            <Languages className="w-4 h-4 text-neutral-600 dark:text-neutral-400" />
            <span>{lang === "en" ? "தமிழ்" : "EN"}</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141414] hover:border-neutral-400 dark:hover:border-neutral-600 text-neutral-800 dark:text-neutral-200 transition-colors"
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
            className="xl:hidden p-2 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141414] text-neutral-800 dark:text-neutral-200"
            aria-label="Toggle navigation menu"
          >
            {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Nav Drawer */}
      {menuOpen && (
        <nav className="xl:hidden border-t border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#0a0a0a] px-4 py-3 grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-sm font-medium">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className="px-3 py-2.5 rounded-lg text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
