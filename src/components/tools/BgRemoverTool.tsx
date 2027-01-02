"use client";

import React, { useState, useCallback, useEffect, useRef } from "react";
import {
  CheckCircle2,
  AlertCircle,
  Loader2,
  RotateCcw,
  ImagePlus,
} from "lucide-react";
import { useApp } from "@/components/Providers";
import { FileDropzone } from "@/components/FileDropzone";
import { ToolActions } from "@/components/ToolActions";
import { AdPlaceholder } from "@/components/AdPlaceholder";
import { FaqAccordion } from "@/components/FaqAccordion";

type BgOption = "transparent" | "white" | "blue" | "gray" | "custom";

/**
 * Downscales very large images (max 1024px) on an offscreen canvas
 * so client-side AI background removal runs much faster on mobile & laptops.
 */
async function downscaleImageIfNeeded(file: File, maxDim = 1024): Promise<Blob> {
  return new Promise((resolve) => {
    const tempUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const w = img.naturalWidth;
      const h = img.naturalHeight;
      if (w <= maxDim && h <= maxDim) {
        URL.revokeObjectURL(tempUrl);
        resolve(file);
        return;
      }
      const scale = maxDim / Math.max(w, h);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        URL.revokeObjectURL(tempUrl);
        resolve(file);
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(
        (blob) => {
          URL.revokeObjectURL(tempUrl);
          resolve(blob || file);
        },
        "image/png",
        0.92
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(tempUrl);
      resolve(file);
    };
    img.src = tempUrl;
  });
}

export function BgRemoverTool() {
  const { t, lang, showToast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [origUrl, setOrigUrl] = useState("");
  const [resultUrl, setResultUrl] = useState("");
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [comparePct, setComparePct] = useState(50);

  const [bgOption, setBgOption] = useState<BgOption>("transparent");
  const [customColor, setCustomColor] = useState("#2563eb");

  const origUrlRef = useRef("");
  const resultUrlRef = useRef("");
  const runIdRef = useRef(0);

  const processFile = useCallback(
    async (targetFile: File) => {
      const currentRun = ++runIdRef.current;
      setError(null);
      setResultUrl("");
      setStep(1);
      setProgress(5);

      try {
        const preparedInput = await downscaleImageIfNeeded(targetFile, 1024);
        if (currentRun !== runIdRef.current) return;
        setProgress(12);

        // Lazy-load AI engine strictly when a photo is uploaded (auto-retry once on chunk failure)
        let mod;
        try {
          mod = await import("@imgly/background-removal");
        } catch {
          mod = await import("@imgly/background-removal");
        }
        const { removeBackground } = mod;

        const blob = await removeBackground(preparedInput, {
          progress: (key: string, current: number, total: number) => {
            if (currentRun !== runIdRef.current) return;
            const pct = total > 0 ? Math.min(100, Math.round((current / total) * 100)) : 50;
            const lower = key.toLowerCase();
            if (lower.includes("fetch") || lower.includes("download") || lower.includes("load")) {
              setStep(1);
              setProgress(Math.max(12, Math.min(62, 12 + Math.round(pct * 0.5))));
            } else {
              setStep(2);
              setProgress(Math.max(62, Math.min(98, 62 + Math.round(pct * 0.36))));
            }
          },
        });

        if (currentRun !== runIdRef.current) return;

        if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current);
        const nextRes = URL.createObjectURL(blob);
        resultUrlRef.current = nextRes;
        setResultUrl(nextRes);
        setStep(3);
        setProgress(100);
        showToast(t.tools.bgRemover.toastSuccess);
      } catch (err) {
        if (currentRun !== runIdRef.current) return;
        setStep(0);
        setProgress(0);
        const friendlyMsg =
          lang === "ta"
            ? "மாடல் ஏற்றப்படவில்லை. இணைய இணைப்பை சரிபார்த்து மீண்டும் முயற்சிக்கவும்."
            : "Could not load the AI model. Please check your internet connection and tap Retry.";
        setError(friendlyMsg);
        showToast(friendlyMsg, "error");
      }
    },
    [showToast, t.tools.bgRemover.toastSuccess]
  );

  // Zero-click auto-start immediately when user selects, drops, or pastes a photo
  const handleFiles = useCallback(
    (files: File[]) => {
      const f = files[0];
      if (!f) return;
      if (origUrlRef.current) URL.revokeObjectURL(origUrlRef.current);
      if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current);
      const nextOrig = URL.createObjectURL(f);
      origUrlRef.current = nextOrig;
      resultUrlRef.current = "";
      setFile(f);
      setOrigUrl(nextOrig);
      setComparePct(50);
      void processFile(f);
    },
    [processFile]
  );

  useEffect(() => {
    return () => {
      runIdRef.current += 1;
      if (origUrlRef.current) URL.revokeObjectURL(origUrlRef.current);
      if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current);
    };
  }, []);

  const isBusy = step === 1 || step === 2;

  const getActiveColor = (): string | null => {
    if (bgOption === "transparent") return null;
    if (bgOption === "white") return "#ffffff";
    if (bgOption === "blue") return "#2563eb";
    if (bgOption === "gray") return "#f1f5f9";
    return customColor;
  };

  const handleDownload = async () => {
    if (!resultUrl || !file) return;
    const base = file.name.replace(/\.[^.]+$/, "");
    const activeColor = getActiveColor();

    if (!activeColor) {
      const a = document.createElement("a");
      a.href = resultUrl;
      a.download = `${base}-no-bg-resizeora.png`;
      a.click();
      return;
    }

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.fillStyle = activeColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      const a = document.createElement("a");
      a.href = canvas.toDataURL("image/png");
      a.download = `${base}-resizeora.png`;
      a.click();
    };
    img.src = resultUrl;
  };

  const handleReset = () => {
    runIdRef.current += 1;
    if (origUrlRef.current) URL.revokeObjectURL(origUrlRef.current);
    if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current);
    origUrlRef.current = "";
    resultUrlRef.current = "";
    setFile(null);
    setOrigUrl("");
    setResultUrl("");
    setStep(0);
    setProgress(0);
    setError(null);
    setComparePct(50);
  };

  const activeColor = getActiveColor();
  const previewBgStyle = activeColor ? { backgroundColor: activeColor } : undefined;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-4xl font-extrabold">{t.tools.bgRemover.title}</h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
          {t.tools.bgRemover.shortDesc}
        </p>
      </div>

      {!file ? (
        <div className="space-y-4">
          <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-amber-900 dark:text-amber-200 text-xs sm:text-sm leading-relaxed break-words">
            {lang === "ta"
              ? "முதல் முறை AI மாடல் பதிவிறக்கப்படும் (~30 விநாடிகள், மொபைல் டேட்டா பயன்படுத்தும்). அதன் பிறகு மிக வேகமாக இயங்கும்."
              : "First-time setup downloads the free AI model (~30 seconds, uses mobile data once). Subsequent photos process much faster."}
          </div>

          <FileDropzone accept="image/jpeg,image/png,image/webp" onFiles={handleFiles} />

          <div className="p-8 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 flex flex-col items-center justify-center text-center gap-2 text-slate-400">
            <ImagePlus className="w-10 h-10 opacity-60" />
            <p className="text-sm font-medium">{t.tools.bgRemover.idleResultText}</p>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Side-by-Side Original + Auto-Processing Result */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Original Card */}
            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <p className="text-sm font-semibold mb-2">{t.tools.bgRemover.beforeLabel}</p>
              <div className="w-full min-h-[260px] max-h-80 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                <img
                  src={origUrl}
                  alt="Original"
                  className="max-h-80 object-contain"
                />
              </div>
            </div>

            {/* Result Card (Auto Shimmer / Done / Error + Retry) */}
            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-semibold">{t.tools.bgRemover.afterLabel}</p>
                {step === 3 && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" />
                    {t.tools.bgRemover.step3}
                  </span>
                )}
              </div>

              {isBusy ? (
                <div className="w-full min-h-[260px] rounded-xl bg-slate-100 dark:bg-slate-800 animate-pulse flex flex-col items-center justify-center p-6 text-center gap-4">
                  <Loader2 className="w-9 h-9 text-indigo-600 dark:text-indigo-400 animate-spin" />
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    {step === 1 ? t.tools.bgRemover.step1 : t.tools.bgRemover.step2}
                  </p>
                  <div className="w-full max-w-xs h-3 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-600 to-emerald-500 transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                    {progress}%
                  </span>
                </div>
              ) : error ? (
                <div
                  role="alert"
                  className="w-full min-h-[260px] rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 flex flex-col items-center justify-center p-5 text-center gap-4 text-red-700 dark:text-red-300 overflow-hidden"
                >
                  <AlertCircle className="w-9 h-9 shrink-0" />
                  <p className="text-sm font-medium leading-relaxed break-words max-w-full">
                    {error}
                  </p>
                  <button
                    type="button"
                    onClick={() => file && void processFile(file)}
                    className="min-h-[44px] px-5 rounded-xl font-semibold bg-red-600 text-white hover:bg-red-700 active:scale-95 transition-all inline-flex items-center justify-center gap-2"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>{t.tools.bgRemover.retryBtn}</span>
                  </button>
                </div>
              ) : (
                <div
                  className={`w-full min-h-[260px] max-h-80 rounded-xl overflow-hidden flex items-center justify-center transition-opacity duration-500 ${
                    bgOption === "transparent" ? "bg-checkerboard" : ""
                  }`}
                  style={previewBgStyle}
                >
                  {resultUrl && (
                    <img
                      src={resultUrl}
                      alt="Background removed"
                      className="max-h-80 object-contain"
                    />
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Instant Background Color Swatches (Zero AI Re-Run) */}
          {resultUrl && (
            <>
              <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
                <p className="text-sm font-semibold">{t.tools.bgRemover.bgColorLabel}</p>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => setBgOption("transparent")}
                    className={`min-h-[44px] px-4 rounded-xl border text-sm font-semibold active:scale-95 transition-all ${
                      bgOption === "transparent"
                        ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 ring-2 ring-indigo-500/30"
                        : "border-slate-200 dark:border-slate-700 hover:border-indigo-400"
                    }`}
                  >
                    {t.tools.bgRemover.transparent}
                  </button>
                  <button
                    type="button"
                    onClick={() => setBgOption("white")}
                    className={`min-h-[44px] px-4 rounded-xl border text-sm font-semibold inline-flex items-center gap-2 active:scale-95 transition-all ${
                      bgOption === "white"
                        ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 ring-2 ring-indigo-500/30"
                        : "border-slate-200 dark:border-slate-700 hover:border-indigo-400"
                    }`}
                  >
                    <span className="w-4 h-4 rounded-full bg-white border border-slate-300" />
                    {t.tools.bgRemover.white}
                  </button>
                  <button
                    type="button"
                    onClick={() => setBgOption("blue")}
                    className={`min-h-[44px] px-4 rounded-xl border text-sm font-semibold inline-flex items-center gap-2 active:scale-95 transition-all ${
                      bgOption === "blue"
                        ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 ring-2 ring-indigo-500/30"
                        : "border-slate-200 dark:border-slate-700 hover:border-indigo-400"
                    }`}
                  >
                    <span className="w-4 h-4 rounded-full bg-[#2563eb] border border-slate-300" />
                    {t.tools.bgRemover.passportBlue}
                  </button>
                  <button
                    type="button"
                    onClick={() => setBgOption("gray")}
                    className={`min-h-[44px] px-4 rounded-xl border text-sm font-semibold inline-flex items-center gap-2 active:scale-95 transition-all ${
                      bgOption === "gray"
                        ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 ring-2 ring-indigo-500/30"
                        : "border-slate-200 dark:border-slate-700 hover:border-indigo-400"
                    }`}
                  >
                    <span className="w-4 h-4 rounded-full bg-[#f1f5f9] border border-slate-300" />
                    {t.tools.bgRemover.lightGray}
                  </button>
                  <label className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-indigo-400 text-sm font-semibold inline-flex items-center gap-2 cursor-pointer active:scale-95 transition-all">
                    <input
                      type="color"
                      value={customColor}
                      onChange={(e) => {
                        setCustomColor(e.target.value);
                        setBgOption("custom");
                      }}
                      className="w-6 h-6 rounded border-0 cursor-pointer"
                    />
                    <span>{t.tools.bgRemover.customColor}</span>
                  </label>
                </div>
              </div>

              {/* Interactive Before / After Comparison Slider */}
              <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
                <div className="flex items-center justify-between text-sm font-semibold">
                  <span>{t.tools.bgRemover.compareLabel}</span>
                  <span className="text-xs text-indigo-600 dark:text-indigo-400">{comparePct}%</span>
                </div>
                <div
                  className={`relative w-full max-w-md mx-auto h-72 rounded-xl overflow-hidden select-none border border-slate-200 dark:border-slate-700 ${
                    bgOption === "transparent" ? "bg-checkerboard" : ""
                  }`}
                  style={previewBgStyle}
                >
                  <img
                    src={resultUrl}
                    alt="After cutout"
                    className="absolute inset-0 w-full h-full object-contain pointer-events-none"
                  />
                  <div
                    className="absolute inset-0 overflow-hidden bg-slate-100 dark:bg-slate-800"
                    style={{ clipPath: `inset(0 ${100 - comparePct}% 0 0)` }}
                  >
                    <img
                      src={origUrl}
                      alt="Before cutout"
                      className="absolute inset-0 w-full h-full object-contain pointer-events-none"
                    />
                  </div>
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-indigo-600 shadow pointer-events-none"
                    style={{ left: `${comparePct}%` }}
                  />
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={comparePct}
                  onChange={(e) => setComparePct(Number(e.target.value))}
                  aria-label="Before and after comparison slider"
                  className="w-full max-w-md mx-auto block accent-indigo-600 cursor-pointer"
                />
              </div>
            </>
          )}

          <ToolActions
            onDownload={resultUrl ? handleDownload : undefined}
            onReset={handleReset}
          />
        </div>
      )}

      <AdPlaceholder slot="below-tool" />

      <FaqAccordion
        items={[
          {
            q: "Why does the first run take about 30 seconds?",
            a: "On your first visit, the browser downloads the free open-source AI model (~30 seconds, uses mobile data once) and caches it locally. Future photos run much faster and never leave your device.",
          },
          {
            q: "Can I make a Passport Blue (#2563eb) background photo?",
            a: "Yes! As soon as you upload your photo, Resizeora removes the background automatically. Then click the Passport Blue swatch and download your PNG instantly.",
          },
        ]}
      />
    </div>
  );
}
