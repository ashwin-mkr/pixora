"use client";

import React from "react";
import { Download, RotateCcw, Share2 } from "lucide-react";
import { useApp } from "./Providers";

interface ToolActionsProps {
  onDownload?: () => void;
  downloadLabel?: string;
  downloadDisabled?: boolean;
  onReset: () => void;
  shareUrl?: string;
}

export function ToolActions({
  onDownload,
  downloadLabel,
  downloadDisabled,
  onReset,
  shareUrl,
}: ToolActionsProps) {
  const { t } = useApp();

  const handleWhatsappShare = () => {
    const url = shareUrl || (typeof window !== "undefined" ? window.location.href : "https://resizeora.in");
    const text = encodeURIComponent(`${t.common.whatsappShareText}${url}`);
    window.open(`https://wa.me/?text=${text}`, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="flex flex-col sm:flex-row gap-3 mt-6">
      {onDownload && (
        <button
          type="button"
          onClick={onDownload}
          disabled={downloadDisabled}
          className="w-full sm:flex-1 min-h-[48px] px-6 py-3 rounded-xl font-semibold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-sm transition-all"
        >
          <Download className="w-5 h-5" />
          <span>{downloadLabel || t.common.download}</span>
        </button>
      )}

      <button
        type="button"
        onClick={handleWhatsappShare}
        className="w-full sm:w-auto min-h-[48px] px-5 py-3 rounded-xl font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 active:scale-[0.98] flex items-center justify-center gap-2 transition-all"
      >
        <Share2 className="w-5 h-5" />
        <span>{t.common.shareWhatsapp}</span>
      </button>

      <button
        type="button"
        onClick={onReset}
        className="w-full sm:w-auto min-h-[48px] px-5 py-3 rounded-xl font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-[0.98] flex items-center justify-center gap-2 transition-all"
      >
        <RotateCcw className="w-5 h-5" />
        <span>{t.common.startOver}</span>
      </button>
    </div>
  );
}
