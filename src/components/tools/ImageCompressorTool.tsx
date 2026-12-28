"use client";

import React, { useState, useCallback, useEffect, useRef } from "react";
import { Sparkles } from "lucide-react";
import { useApp } from "@/components/Providers";
import { FileDropzone } from "@/components/FileDropzone";
import { ToolActions } from "@/components/ToolActions";
import { AdPlaceholder } from "@/components/AdPlaceholder";
import { FaqAccordion } from "@/components/FaqAccordion";

type OutputFormat = "image/jpeg" | "image/webp" | "image/png";

function formatKB(bytes: number) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

async function compressToTarget(
  img: HTMLImageElement,
  format: OutputFormat,
  targetKB: number,
  minKB = 0
): Promise<{ blob: Blob; quality: number }> {
  const canvas = document.createElement("canvas");
  let w = img.naturalWidth;
  let h = img.naturalHeight;
  const ctx = canvas.getContext("2d")!;

  // Binary search quality first, then scale down if still oversized
  for (let scaleStep = 0; scaleStep < 6; scaleStep++) {
    canvas.width = Math.max(100, Math.round(w));
    canvas.height = Math.max(100, Math.round(h));
    if (format === "image/jpeg") {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    let low = 0.08;
    let high = 0.96;
    let bestBlob: Blob | null = null;
    let bestQ = 0.8;

    for (let i = 0; i < 8; i++) {
      const mid = (low + high) / 2;
      const blob = await new Promise<Blob | null>((res) =>
        canvas.toBlob(res, format, mid)
      );
      if (!blob) break;
      const kb = blob.size / 1024;
      if (kb <= targetKB) {
        bestBlob = blob;
        bestQ = mid;
        if (minKB > 0 && kb >= minKB) break;
        low = mid;
      } else {
        high = mid;
      }
    }

    if (bestBlob) return { blob: bestBlob, quality: bestQ };
    w *= 0.82;
    h *= 0.82;
  }

  const fallback = await new Promise<Blob>((res) =>
    canvas.toBlob((b) => res(b!), format, 0.25)
  );
  return { blob: fallback, quality: 0.25 };
}

export function ImageCompressorTool() {
  const { t, showToast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [origUrl, setOrigUrl] = useState<string>("");
  const [outUrl, setOutUrl] = useState<string>("");
  const [outBlob, setOutBlob] = useState<Blob | null>(null);
  const [quality, setQuality] = useState<number>(75);
  const [format, setFormat] = useState<OutputFormat>("image/jpeg");
  const [busy, setBusy] = useState<boolean>(false);
  const origUrlRef = useRef<string>("");
  const outUrlRef = useRef<string>("");

  const handleFiles = useCallback((files: File[]) => {
    const f = files[0];
    if (!f) return;
    if (origUrlRef.current) URL.revokeObjectURL(origUrlRef.current);
    if (outUrlRef.current) URL.revokeObjectURL(outUrlRef.current);
    const url = URL.createObjectURL(f);
    origUrlRef.current = url;
    outUrlRef.current = "";
    setFile(f);
    setOrigUrl(url);
    setOutUrl("");
    setOutBlob(null);
  }, []);

  // Only revoke active object URLs on unmount so changing outUrl never revokes origUrl
  useEffect(() => {
    return () => {
      if (origUrlRef.current) URL.revokeObjectURL(origUrlRef.current);
      if (outUrlRef.current) URL.revokeObjectURL(outUrlRef.current);
    };
  }, []);

  const loadImage = (url: string) =>
    new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () =>
        reject(new Error("Could not load image. Please re-upload and try again."));
      img.src = url;
    });

  const runManualCompress = async () => {
    if (!origUrl) return;
    setBusy(true);
    try {
      const img = await loadImage(origUrl);
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d")!;
      if (format === "image/jpeg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(img, 0, 0);
      const blob = await new Promise<Blob | null>((res) =>
        canvas.toBlob(res, format, quality / 100)
      );
      if (blob) {
        if (outUrlRef.current) URL.revokeObjectURL(outUrlRef.current);
        const nextOut = URL.createObjectURL(blob);
        outUrlRef.current = nextOut;
        setOutBlob(blob);
        setOutUrl(nextOut);
        const pct = file ? Math.max(0, Math.round((1 - blob.size / file.size) * 100)) : 0;
        showToast(`${t.tools.compressor.toastSuccess} (${t.tools.compressor.saved} ${pct}%)`);
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to compress image.");
    } finally {
      setBusy(false);
    }
  };

  const runTargetPreset = async (targetKB: number, minKB = 0, forceJpg = false) => {
    if (!origUrl) return;
    setBusy(true);
    const fmt: OutputFormat = forceJpg ? "image/jpeg" : format;
    if (forceJpg) setFormat("image/jpeg");
    try {
      const img = await loadImage(origUrl);
      const { blob, quality: usedQ } = await compressToTarget(img, fmt, targetKB, minKB);
      if (outUrlRef.current) URL.revokeObjectURL(outUrlRef.current);
      const nextOut = URL.createObjectURL(blob);
      outUrlRef.current = nextOut;
      setOutBlob(blob);
      setOutUrl(nextOut);
      setQuality(Math.round(usedQ * 100));
      const pct = file ? Math.max(0, Math.round((1 - blob.size / file.size) * 100)) : 0;
      showToast(`${t.tools.compressor.toastSuccess} (${t.tools.compressor.saved} ${pct}%)`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to compress image.");
    } finally {
      setBusy(false);
    }
  };

  const handleDownload = () => {
    if (!outBlob || !file) return;
    const ext = format === "image/jpeg" ? "jpg" : format === "image/webp" ? "webp" : "png";
    const base = file.name.replace(/\.[^.]+$/, "");
    const a = document.createElement("a");
    a.href = outUrl;
    a.download = `${base}-resizeora.${ext}`;
    a.click();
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
    setQuality(75);
  };

  const savedPercent =
    file && outBlob ? Math.max(0, Math.round((1 - outBlob.size / file.size) * 100)) : 0;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-4xl font-extrabold">{t.tools.compressor.title}</h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
          {t.tools.compressor.shortDesc}
        </p>
      </div>

      {!file ? (
        <FileDropzone accept="image/jpeg,image/png,image/webp" onFiles={handleFiles} />
      ) : (
        <div className="space-y-6">
          {/* Controls */}
          <div className="p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-5">
            {/* Exam Presets */}
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-2">
                {t.tools.compressor.examPresets}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => runTargetPreset(48, 20, true)}
                  className="min-h-[48px] px-4 py-2.5 rounded-xl font-semibold text-sm bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{t.tools.compressor.tnpscPreset}</span>
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => runTargetPreset(19, 10, true)}
                  className="min-h-[48px] px-4 py-2.5 rounded-xl font-semibold text-sm bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{t.tools.compressor.sigPreset}</span>
                </button>
              </div>
            </div>

            {/* Quick Target KB */}
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                {t.tools.compressor.quickTarget}
              </p>
              <div className="grid grid-cols-4 gap-2">
                {[20, 50, 100, 200].map((kb) => (
                  <button
                    key={kb}
                    type="button"
                    disabled={busy}
                    onClick={() => runTargetPreset(kb)}
                    className="min-h-[44px] rounded-lg border border-slate-200 dark:border-slate-700 font-semibold text-sm hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                  >
                    {kb}KB
                  </button>
                ))}
              </div>
            </div>

            {/* Quality Slider + Format */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between text-sm font-semibold mb-1.5">
                  <span>{t.tools.compressor.quality}</span>
                  <span className="text-indigo-600 dark:text-indigo-400">{quality}%</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={100}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-1.5">
                  {t.tools.compressor.format}
                </label>
                <select
                  value={format}
                  onChange={(e) => setFormat(e.target.value as OutputFormat)}
                  className="w-full min-h-[44px] px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-medium"
                >
                  <option value="image/jpeg">JPG (Best for exams)</option>
                  <option value="image/webp">WebP (Smallest size)</option>
                  <option value="image/png">PNG (Lossless)</option>
                </select>
              </div>
            </div>

            <button
              type="button"
              disabled={busy}
              onClick={runManualCompress}
              className="w-full min-h-[48px] px-6 py-3 rounded-xl font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 transition-colors"
            >
              {busy ? t.common.processing : t.tools.compressor.compressBtn}
            </button>
          </div>

          {/* Before vs After Preview */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <div className="flex items-center justify-between mb-2 text-sm font-semibold">
                <span>{t.tools.compressor.before}</span>
                <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-xs">
                  {formatKB(file.size)}
                </span>
              </div>
              <img
                src={origUrl}
                alt="Original"
                className="w-full max-h-64 object-contain rounded-lg bg-slate-100 dark:bg-slate-800"
              />
            </div>

            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <div className="flex items-center justify-between mb-2 text-sm font-semibold">
                <span>{t.tools.compressor.after}</span>
                {outBlob && (
                  <div className="flex items-center gap-1.5">
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-xs">
                      {formatKB(outBlob.size)}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
                      {t.tools.compressor.saved} {savedPercent}%!
                    </span>
                  </div>
                )}
              </div>
              {outUrl ? (
                <img
                  src={outUrl}
                  alt="Compressed"
                  className="w-full max-h-64 object-contain rounded-lg bg-slate-100 dark:bg-slate-800"
                />
              ) : (
                <div className="w-full h-48 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-sm text-slate-400">
                  {t.tools.compressor.compressBtn}
                </div>
              )}
            </div>
          </div>

          <ToolActions
            onDownload={outBlob ? handleDownload : undefined}
            onReset={handleReset}
          />
        </div>
      )}

      <AdPlaceholder slot="below-tool" />

      <FaqAccordion
        items={[
          {
            q: "How do I compress a photo to 20KB–50KB for TNPSC or SSC?",
            a: "Upload your photo and click the one-click 'TNPSC / SSC Photo (20KB–50KB)' button. Resizeora automatically adjusts JPG quality and dimensions inside your browser to hit the exact range.",
          },
          {
            q: "Are my photos uploaded to any server?",
            a: "No. Resizeora uses HTML5 Canvas directly inside your browser. Your photos never leave your phone or computer.",
          },
        ]}
      />
    </div>
  );
}
