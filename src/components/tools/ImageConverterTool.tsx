"use client";

import React, { useState, useCallback, useEffect, useRef } from "react";
import { useApp } from "@/components/Providers";
import { FileDropzone } from "@/components/FileDropzone";
import { ToolActions } from "@/components/ToolActions";
import { AdPlaceholder } from "@/components/AdPlaceholder";
import { FaqAccordion } from "@/components/FaqAccordion";

type OutputFormat = "image/jpeg" | "image/png" | "image/webp";

const FORMAT_LABELS: Record<OutputFormat, string> = {
  "image/jpeg": "JPG",
  "image/png": "PNG",
  "image/webp": "WebP",
};

const FORMAT_EXT: Record<OutputFormat, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

function formatKB(bytes: number) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function getSourceFormatLabel(file: File): string {
  const mime = file.type.toLowerCase();
  if (mime.includes("jpeg") || mime.includes("jpg")) return "JPG";
  if (mime.includes("png")) return "PNG";
  if (mime.includes("webp")) return "WebP";
  if (mime.includes("bmp")) return "BMP";
  const ext = file.name.split(".").pop()?.toUpperCase();
  return ext || "IMG";
}

export function ImageConverterTool() {
  const { t, lang, showToast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [origUrl, setOrigUrl] = useState("");
  const [outUrl, setOutUrl] = useState("");
  const [outBlob, setOutBlob] = useState<Blob | null>(null);
  const [format, setFormat] = useState<OutputFormat>("image/png");
  const [quality, setQuality] = useState(90);

  const origUrlRef = useRef("");
  const outUrlRef = useRef("");

  const handleFiles = useCallback((files: File[]) => {
    const f = files[0];
    if (!f) return;
    if (origUrlRef.current) URL.revokeObjectURL(origUrlRef.current);
    if (outUrlRef.current) URL.revokeObjectURL(outUrlRef.current);
    const nextOrig = URL.createObjectURL(f);
    origUrlRef.current = nextOrig;
    outUrlRef.current = "";
    setFile(f);
    setOrigUrl(nextOrig);
    setOutUrl("");
    setOutBlob(null);
  }, []);

  // Re-convert instantly whenever format, quality, or source image changes
  useEffect(() => {
    if (!origUrl) return;
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (cancelled) return;
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      if (format === "image/jpeg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(img, 0, 0);
      canvas.toBlob(
        (blob) => {
          if (cancelled || !blob) return;
          if (outUrlRef.current) URL.revokeObjectURL(outUrlRef.current);
          const nextOut = URL.createObjectURL(blob);
          outUrlRef.current = nextOut;
          setOutBlob(blob);
          setOutUrl(nextOut);
        },
        format,
        format === "image/png" ? undefined : quality / 100
      );
    };
    img.src = origUrl;
    return () => {
      cancelled = true;
    };
  }, [origUrl, format, quality]);

  useEffect(() => {
    return () => {
      if (origUrlRef.current) URL.revokeObjectURL(origUrlRef.current);
      if (outUrlRef.current) URL.revokeObjectURL(outUrlRef.current);
    };
  }, []);

  const handleDownload = () => {
    if (!outBlob || !file) return;
    const base = file.name.replace(/\.[^.]+$/, "");
    const a = document.createElement("a");
    a.href = outUrl;
    a.download = `${base}-resizeora.${FORMAT_EXT[format]}`;
    a.click();
    showToast(t.tools.converter.toastSuccess);
  };

  const handleReset = () => {
    if (origUrlRef.current) URL.revokeObjectURL(origUrlRef.current);
    if (outUrlRef.current) URL.revokeObjectURL(outUrlRef.current);
    origUrlRef.current = "";
    outUrlRef.current = "";
    setFile(null);
    setOrigUrl("");
    setOutUrl("");
    setOutBlob(null);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-4xl font-extrabold">{t.tools.converter.title}</h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
          {t.tools.converter.shortDesc}
        </p>
      </div>

      {!file ? (
        <FileDropzone
          accept="image/jpeg,image/png,image/webp,image/bmp,.jpg,.jpeg,.png,.webp,.bmp"
          onFiles={handleFiles}
        />
      ) : (
        <div className="space-y-6">
          {/* Format & Quality Controls */}
          <div className="p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-5">
            <div>
              <p className="text-sm font-semibold mb-2">{t.tools.converter.outputFormat}</p>
              <div className="grid grid-cols-3 gap-2.5">
                {(["image/jpeg", "image/png", "image/webp"] as OutputFormat[]).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setFormat(fmt)}
                    className={`min-h-[48px] rounded-xl font-bold text-sm border transition-all duration-200 active:scale-[0.98] ${
                      format === fmt
                        ? "border-indigo-600 bg-indigo-600 text-white shadow-sm"
                        : "border-slate-200 dark:border-slate-700 hover:border-indigo-400"
                    }`}
                  >
                    {FORMAT_LABELS[fmt]}
                  </button>
                ))}
              </div>
              {format === "image/jpeg" && (
                <p className="text-xs text-slate-500 mt-2">{t.tools.converter.whiteFillNote}</p>
              )}
            </div>

            {format !== "image/png" && (
              <div>
                <div className="flex justify-between text-sm font-semibold mb-1.5">
                  <span>{t.tools.converter.quality}</span>
                  <span className="text-indigo-600 dark:text-indigo-400">{quality}%</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={100}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
              </div>
            )}
          </div>

          {/* Original vs Converted Preview */}
          {outBlob && file && outBlob.size > file.size && (
            <div
              role="note"
              className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-amber-900 dark:text-amber-200 text-xs sm:text-sm font-medium"
            >
              {lang === "ta"
                ? `PNG வழக்கமாக பெரிய அளவாக இருக்கும். தேர்வு விண்ணப்பத்திற்கு JPG சிறந்தது. (${formatKB(file.size)} → ${formatKB(outBlob.size)})`
                : `PNG files are usually larger than JPG. Use JPG for government exam uploads. (${formatKB(file.size)} → ${formatKB(outBlob.size)})`}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <div className="flex items-center justify-between mb-2 text-sm font-semibold">
                <span>{t.tools.converter.originalLabel}</span>
                <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-xs">
                  {getSourceFormatLabel(file)} • {formatKB(file.size)}
                </span>
              </div>
              <div className="w-full h-56 rounded-xl overflow-hidden bg-checkerboard flex items-center justify-center">
                <img src={origUrl} alt="Original" className="max-h-56 object-contain" />
              </div>
            </div>

            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <div className="flex items-center justify-between mb-2 text-sm font-semibold">
                <span>{t.tools.converter.convertedLabel}</span>
                {outBlob && (
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
                    {FORMAT_LABELS[format]} • {formatKB(outBlob.size)}
                  </span>
                )}
              </div>
              <div className="w-full h-56 rounded-xl overflow-hidden bg-checkerboard flex items-center justify-center">
                {outUrl && (
                  <img src={outUrl} alt="Converted" className="max-h-56 object-contain" />
                )}
              </div>
            </div>
          </div>

          <ToolActions
            onDownload={outBlob ? handleDownload : undefined}
            downloadLabel={`${t.common.download} ${FORMAT_LABELS[format]}`}
            onReset={handleReset}
          />
        </div>
      )}

      <AdPlaceholder slot="below-tool" />

      <FaqAccordion
        items={[
          {
            q: "Which image formats can I convert?",
            a: "You can upload JPG, PNG, WebP, or BMP files and instantly convert them to JPG, PNG, or WebP right inside your browser.",
          },
          {
            q: "What happens to transparent areas when converting PNG to JPG?",
            a: "Because JPG does not support transparency, Resizeora automatically fills transparent areas with clean white so your image never turns black.",
          },
        ]}
      />
    </div>
  );
}
