"use client";

import React from "react";
import { Lock } from "lucide-react";
import { useApp } from "./Providers";

export function TrustBadge() {
  const { t } = useApp();
  const cleanText = t.trustBadge.replace(/^🔒\s*/, "");

  return (
    <div className="border-b border-slate-200/80 dark:border-slate-800/80 bg-white/60 dark:bg-[#0b0f19]/60">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2 flex items-center justify-center gap-2 text-xs leading-snug text-center text-slate-600 dark:text-slate-400">
        <Lock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
        <span className="whitespace-normal break-words">{cleanText}</span>
      </div>
    </div>
  );
}
