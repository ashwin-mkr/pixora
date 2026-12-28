"use client";

import React from "react";

interface AdPlaceholderProps {
  slot: "header" | "below-tool" | "footer";
}

/**
 * Hidden / disabled AdSense placeholder slots.
 * Change `hidden` to `flex` and insert your AdSense <ins> code after approval.
 */
export function AdPlaceholder({ slot }: AdPlaceholderProps) {
  return (
    <div
      data-ad-slot={`resizeora-${slot}`}
      aria-hidden="true"
      className="hidden items-center justify-center w-full min-h-[90px] my-4 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-xs text-slate-400"
    >
      Ad Space ({slot})
    </div>
  );
}
