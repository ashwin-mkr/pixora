"use client";

import React from "react";
import { useApp } from "./Providers";

export function TrustBadge() {
  const { t } = useApp();

  return (
    <div className="bg-emerald-50 dark:bg-emerald-950/50 border-b border-emerald-200 dark:border-emerald-900">
      <div className="max-w-6xl mx-auto px-4 py-2 text-center text-xs sm:text-sm font-medium text-emerald-800 dark:text-emerald-300">
        {t.trustBadge}
      </div>
    </div>
  );
}
