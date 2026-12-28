"use client";

import React from "react";
import Link from "next/link";
import { useApp } from "./Providers";
import { AdPlaceholder } from "./AdPlaceholder";

export function Footer() {
  const { t } = useApp();

  return (
    <footer className="mt-16 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
      <div className="max-w-6xl mx-auto px-4 py-10">
        <AdPlaceholder slot="footer" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-2 font-medium">
            <img src="/logo.webp" alt="Resizeora" className="w-6 h-6 rounded object-contain" />
            <span>{t.common.copyright}</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link href="/blog" className="hover:text-indigo-600 dark:hover:text-indigo-400">
              {t.nav.blog}
            </Link>
            <Link href="/about" className="hover:text-indigo-600 dark:hover:text-indigo-400">
              {t.nav.about}
            </Link>
            <Link href="/privacy" className="hover:text-indigo-600 dark:hover:text-indigo-400">
              {t.nav.privacy}
            </Link>
            <Link href="/terms" className="hover:text-indigo-600 dark:hover:text-indigo-400">
              {t.nav.terms}
            </Link>
            <Link href="/contact" className="hover:text-indigo-600 dark:hover:text-indigo-400">
              {t.nav.contact}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
