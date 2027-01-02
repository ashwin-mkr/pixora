"use client";

import React, { useState, useCallback, useEffect } from "react";
import { useApp } from "@/components/Providers";
import { FileDropzone } from "@/components/FileDropzone";
import { ToolActions } from "@/components/ToolActions";
import { AdPlaceholder } from "@/components/AdPlaceholder";
import { FaqAccordion } from "@/components/FaqAccordion";

export function ImageResizerTool() {
  const { t, lang, showToast } = useApp();
  const [file, setFile] = useState<File | null>(null);
  const [imgUrl, setImgUrl] = useState<string>("");
  const [natW, setNatW] = useState(0);
  const [natH, setNatH] = useState(0);
  const [width, setWidth] = useState(413);
  const [height, setHeight] = useState(531);
  const [keepAspect, setKeepAspect] = useState(true);
  const [previewUrl, setPreviewUrl] = useState<string>("");

  const presets = [
    { label: t.tools.resizer.passportPreset, w: 413, h: 531 },
    { label: t.tools.resizer.tnpscPreset, w: 130, h: 170 },
    { label: t.tools.resizer.sigPreset, w: 230, h: 75 },
    { label: t.tools.resizer.igPreset, w: 1080, h: 1080 },
    { label: t.tools.resizer.ytPreset, w: 1280, h: 720 },
    { label: t.tools.resizer.waPreset, w: 500, h: 500 },
  ];

  const handleFiles = useCallback(
    (files: File[]) => {
      const f = files[0];
      if (!f) return;
      if (imgUrl) URL.revokeObjectURL(imgUrl);
      const url = URL.createObjectURL(f);
      const img = new Image();
      img.onload = () => {
        setNatW(img.naturalWidth);
        setNatH(img.naturalHeight);
        setWidth(img.naturalWidth);
        setHeight(img.naturalHeight);
        setFile(f);
        setImgUrl(url);
      };
      img.src = url;
    },
    [imgUrl]
  );

  // Live visual preview box
  useEffect(() => {
    if (!imgUrl || width <= 0 || height <= 0) return;
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0, width, height);
      setPreviewUrl(canvas.toDataURL("image/jpeg", 0.92));
    };
    img.src = imgUrl;
  }, [imgUrl, width, height]);

  const handleWidthChange = (val: number) => {
    setWidth(val);
    if (keepAspect && natW > 0 && natH > 0) {
      setHeight(Math.max(1, Math.round((val * natH) / natW)));
    }
  };

  const handleHeightChange = (val: number) => {
    setHeight(val);
    if (keepAspect && natW > 0 && natH > 0) {
      setWidth(Math.max(1, Math.round((val * natW) / natH)));
    }
  };

  const applyPreset = (w: number, h: number) => {
    setKeepAspect(false);
    setWidth(w);
    setHeight(h);
  };

  const handleDownload = () => {
    if (!previewUrl || !file) return;
    const base = file.name.replace(/\.[^.]+$/, "");
    const a = document.createElement("a");
    a.href = previewUrl;
    a.download = `${base}-${width}x${height}.jpg`;
    a.click();
    showToast(t.tools.resizer.toastSuccess);
  };

  const handleReset = () => {
    if (imgUrl) URL.revokeObjectURL(imgUrl);
    setFile(null);
    setImgUrl("");
    setPreviewUrl("");
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-4xl font-extrabold">{t.tools.resizer.title}</h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
          {t.tools.resizer.shortDesc}
        </p>
      </div>

      {!file ? (
        <FileDropzone accept="image/jpeg,image/png,image/webp" onFiles={handleFiles} />
      ) : (
        <div className="space-y-6">
          <div className="p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-2">
                {t.tools.resizer.presets}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {presets.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => applyPreset(p.w, p.h)}
                    className="min-h-[44px] px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold hover:border-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition-colors"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold mb-1.5">{t.tools.resizer.width}</label>
                <input
                  type="number"
                  min={1}
                  max={8000}
                  value={width}
                  onChange={(e) => handleWidthChange(Number(e.target.value))}
                  className="w-full min-h-[44px] px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-semibold"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1.5">{t.tools.resizer.height}</label>
                <input
                  type="number"
                  min={1}
                  max={8000}
                  value={height}
                  onChange={(e) => handleHeightChange(Number(e.target.value))}
                  className="w-full min-h-[44px] px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-semibold"
                />
              </div>
            </div>

            <label className="inline-flex items-center gap-2.5 text-sm font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={keepAspect}
                onChange={(e) => setKeepAspect(e.target.checked)}
                className="w-4 h-4 accent-indigo-600"
              />
              <span>{t.tools.resizer.keepAspect}</span>
            </label>
            <p className="text-[11px] text-slate-500">
              {lang === "ta"
                ? "Aspect Ratio = படம் நீளாமலோ நசுங்காமலோ இயல்பாக இருக்கும். DPI = அச்சுத் தரம்."
                : "Aspect Ratio keeps photo proportions natural without stretching. DPI controls print sharpness."}
            </p>
          </div>

          {/* Live Preview */}
          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <div className="flex justify-between text-sm font-semibold mb-3">
              <span>{t.tools.resizer.livePreview}</span>
              <span className="text-indigo-600 dark:text-indigo-400">
                {width} × {height} px
              </span>
            </div>
            <div className="flex justify-center p-4 rounded-xl bg-slate-100 dark:bg-slate-800">
              {previewUrl && (
                <img
                  src={previewUrl}
                  alt="Resized preview"
                  className="max-h-72 object-contain rounded shadow-sm"
                />
              )}
            </div>
          </div>

          <ToolActions
            onDownload={handleDownload}
            downloadLabel={t.tools.resizer.resizeBtn}
            onReset={handleReset}
          />
        </div>
      )}

      <AdPlaceholder slot="below-tool" />

      <FaqAccordion
        items={[
          {
            q: "What is the standard Passport Photo size in pixels?",
            a: "Standard Indian passport photo size (35×45 mm at 300 DPI) is 413×531 pixels. Click the 'Passport Photo (413×531)' preset to apply it instantly.",
          },
          {
            q: "Can I resize images for YouTube thumbnails and Instagram?",
            a: "Yes! Use the one-click presets for Instagram Post (1080×1080), YouTube Thumbnail (1280×720), and WhatsApp DP (500×500).",
          },
        ]}
      />
    </div>
  );
}
