"use client";

import React, { useState, useCallback, useEffect } from "react";
import { Sparkles, CheckCircle2, AlertCircle } from "lucide-react";
import { useApp } from "@/components/Providers";
import { FileDropzone } from "@/components/FileDropzone";
import { ToolActions } from "@/components/ToolActions";
import { AdPlaceholder } from "@/components/AdPlaceholder";
import { FaqAccordion } from "@/components/FaqAccordion";

type BgOption = "transparent" | "white" | "blue" | "custom";

export function BgRemoverTool() {
  const { t, showToast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [origUrl, setOrigUrl] = useState("");
  const [resultUrl, setResultUrl] = useState("");
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const [bgOption, setBgOption] = useState<BgOption>("transparent");
  const [customColor, setCustomColor] = useState("#2563eb");

  const handleFiles = useCallback(
    (files: File[]) => {
      const f = files[0];
      if (!f) return;
      if (origUrl) URL.revokeObjectURL(origUrl);
      if (resultUrl) URL.revokeObjectURL(resultUrl);
      setFile(f);
      setOrigUrl(URL.createObjectURL(f));
      setResultUrl("");
      setStep(0);
      setProgress(0);
      setError(null);
    },
    [origUrl, resultUrl]
  );

  useEffect(() => {
    return () => {
      if (origUrl) URL.revokeObjectURL(origUrl);
      if (resultUrl) URL.revokeObjectURL(resultUrl);
    };
  }, [origUrl, resultUrl]);

  const handleRemoveBg = async () => {
    if (!file) return;
    setError(null);
    setStep(1);
    setProgress(8);
    try {
      const { removeBackground } = await import("@imgly/background-removal");
      const blob = await removeBackground(file, {
        progress: (key: string, current: number, total: number) => {
          const pct = total > 0 ? Math.min(100, Math.round((current / total) * 100)) : 50;
          if (key.toLowerCase().includes("fetch") || key.toLowerCase().includes("download")) {
            setStep(1);
            setProgress(Math.max(10, Math.round(pct * 0.6)));
          } else {
            setStep(2);
            setProgress(60 + Math.round(pct * 0.38));
          }
        },
      });
      if (resultUrl) URL.revokeObjectURL(resultUrl);
      setResultUrl(URL.createObjectURL(blob));
      setStep(3);
      setProgress(100);
      showToast(t.tools.bgRemover.toastSuccess);
    } catch (err) {
      setStep(0);
      setProgress(0);
      setError(
        err instanceof Error
          ? err.message
          : "Could not process image in this browser. Try a smaller photo."
      );
    }
  };

  const getActiveColor = (): string | null => {
    if (bgOption === "transparent") return null;
    if (bgOption === "white") return "#ffffff";
    if (bgOption === "blue") return "#2563eb";
    return customColor;
  };

  const handleDownload = async () => {
    if (!resultUrl || !file) return;
    const base = file.name.replace(/\.[^.]+$/, "");
    const activeColor = getActiveColor();

    if (!activeColor) {
      const a = document.createElement("a");
      a.href = resultUrl;
      a.download = `${base}-no-bg-pixora.png`;
      a.click();
      return;
    }

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = activeColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      const a = document.createElement("a");
      a.href = canvas.toDataURL("image/png");
      a.download = `${base}-pixora.png`;
      a.click();
    };
    img.src = resultUrl;
  };

  const handleReset = () => {
    if (origUrl) URL.revokeObjectURL(origUrl);
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    setFile(null);
    setOrigUrl("");
    setResultUrl("");
    setStep(0);
    setProgress(0);
    setError(null);
  };

  const previewBgStyle =
    bgOption === "transparent"
      ? undefined
      : { backgroundColor: getActiveColor() ?? "#ffffff" };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-4xl font-extrabold">{t.tools.bgRemover.title}</h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
          {t.tools.bgRemover.shortDesc}
        </p>
      </div>

      {!file ? (
        <FileDropzone accept="image/jpeg,image/png,image/webp" onFiles={handleFiles} />
      ) : (
        <div className="space-y-6">
          {/* Step Progress Bar */}
          {step > 0 && (
            <div className="p-5 rounded-2xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50/70 dark:bg-indigo-950/40 space-y-3">
              <div className="flex items-center justify-between text-sm font-semibold">
                <span className="flex items-center gap-2 text-indigo-700 dark:text-indigo-300">
                  {step === 3 ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  ) : (
                    <Sparkles className="w-5 h-5 animate-pulse" />
                  )}
                  {step === 1 && t.tools.bgRemover.step1}
                  {step === 2 && t.tools.bgRemover.step2}
                  {step === 3 && t.tools.bgRemover.step3}
                </span>
                <span>{progress}%</span>
              </div>
              <div className="w-full h-3 rounded-full bg-indigo-200 dark:bg-indigo-900 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-indigo-600 to-emerald-500 transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="flex items-center gap-2 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 text-sm"
            >
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Action button before processing */}
          {!resultUrl && (
            <button
              type="button"
              disabled={step === 1 || step === 2}
              onClick={handleRemoveBg}
              className="w-full min-h-[48px] px-6 py-3 rounded-xl font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 flex items-center justify-center gap-2 transition-colors"
            >
              <Sparkles className="w-5 h-5" />
              <span>{t.tools.bgRemover.removeBtn}</span>
            </button>
          )}

          {/* Background Replacement Controls */}
          {resultUrl && (
            <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
              <p className="text-sm font-semibold">{t.tools.bgRemover.bgColorLabel}</p>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => setBgOption("transparent")}
                  className={`min-h-[44px] px-4 rounded-xl border text-sm font-semibold ${
                    bgOption === "transparent"
                      ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300"
                      : "border-slate-200 dark:border-slate-700"
                  }`}
                >
                  {t.tools.bgRemover.transparent}
                </button>
                <button
                  type="button"
                  onClick={() => setBgOption("white")}
                  className={`min-h-[44px] px-4 rounded-xl border text-sm font-semibold ${
                    bgOption === "white"
                      ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300"
                      : "border-slate-200 dark:border-slate-700"
                  }`}
                >
                  {t.tools.bgRemover.white}
                </button>
                <button
                  type="button"
                  onClick={() => setBgOption("blue")}
                  className={`min-h-[44px] px-4 rounded-xl border text-sm font-semibold flex items-center gap-2 ${
                    bgOption === "blue"
                      ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300"
                      : "border-slate-200 dark:border-slate-700"
                  }`}
                >
                  <span className="w-4 h-4 rounded-full bg-[#2563eb] border border-slate-300" />
                  {t.tools.bgRemover.passportBlue}
                </button>
                <label className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold inline-flex items-center gap-2 cursor-pointer">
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
          )}

          {/* Checkered Transparency Preview */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <p className="text-sm font-semibold mb-2">Original</p>
              <img
                src={origUrl}
                alt="Original"
                className="w-full max-h-72 object-contain rounded-lg bg-slate-100 dark:bg-slate-800"
              />
            </div>

            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <p className="text-sm font-semibold mb-2">Result</p>
              <div
                className={`w-full min-h-[200px] max-h-72 rounded-lg overflow-hidden flex items-center justify-center ${
                  bgOption === "transparent" ? "bg-checkerboard" : ""
                }`}
                style={previewBgStyle}
              >
                {resultUrl ? (
                  <img
                    src={resultUrl}
                    alt="Background removed"
                    className="max-h-72 object-contain"
                  />
                ) : (
                  <span className="text-sm text-slate-500">Preview appears here</span>
                )}
              </div>
            </div>
          </div>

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
            q: "Why does the first run take a few seconds to load?",
            a: "Pixora runs a free, open-source AI model (~40MB) directly inside your browser so your photo is never uploaded to a server. After the first download, your browser caches it automatically.",
          },
          {
            q: "Can I make a Passport Blue (#2563eb) background photo?",
            a: "Yes! After removing the background, click the Passport Blue button and download your PNG instantly.",
          },
        ]}
      />
    </div>
  );
}
