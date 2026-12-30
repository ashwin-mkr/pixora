"use client";

import React from "react";

interface AdPlaceholderProps {
  slot: "header" | "below-tool" | "footer";
}

/**
 * Set SHOW_ADS to true and insert your AdSense <ins> code once ads are approved.
 */
const SHOW_ADS = false;

export function AdPlaceholder({ slot }: AdPlaceholderProps) {
  if (!SHOW_ADS) return null;

  return (
    <div
      data-ad-slot={`resizeora-${slot}`}
      aria-hidden="true"
      className="flex items-center justify-center w-full min-h-[90px] my-4 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-xs text-slate-400"
    >
      Ad Space ({slot})
    </div>
  );
}
