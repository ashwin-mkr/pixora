"use client";

import React, { useState, useCallback, useEffect, useRef } from "react";
import { ArrowLeft, ArrowRight, Trash2, Lightbulb } from "lucide-react";
import { useApp } from "@/components/Providers";
import { FileDropzone } from "@/components/FileDropzone";
import { ToolActions } from "@/components/ToolActions";
import { AdPlaceholder } from "@/components/AdPlaceholder";
import { FaqAccordion } from "@/components/FaqAccordion";

type LayoutMode = "horizontal" | "vertical" | "grid";
type BgMode = "white" | "black" | "gray" | "transparent";
type OutputFormat = "image/jpeg" | "image/png" | "image/webp";

interface ImageItem {
  id: string;
  file: File;
  url: string;
  img: HTMLImageElement;
}

const FORMAT_EXT: Record<OutputFormat, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const BG_MAP: Record<BgMode, string | null> = {
  white: "#ffffff",
  black: "#000000",
  gray: "#f1f5f9",
  transparent: null,
};

function formatSize(bytes: number) {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function loadImg(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load image."));
    img.src = url;
  });
}

export function ImageMergeTool() {
  const { t, showToast } = useApp();
  const [items, setItems] = useState<ImageItem[]>([]);
  const [layout, setLayout] = useState<LayoutMode>("horizontal");
  const [gap, setGap] = useState<number>(8);
  const [bgMode, setBgMode] = useState<BgMode>("white");
  const [autoFit, setAutoFit] = useState<boolean>(true);
  const [format, setFormat] = useState<OutputFormat>("image/jpeg");
  const [quality, setQuality] = useState<number>(90);

  const [outUrl, setOutUrl] = useState<string>("");
  const [outBlob, setOutBlob] = useState<Blob | null>(null);
  const [outDims, setOutDims] = useState<{ w: number; h: number } | null>(null);

  const urlsRef = useRef<string[]>([]);
  const outUrlRef = useRef<string>("");

  useEffect(() => {
    return () => {
      urlsRef.current.forEach((u) => URL.revokeObjectURL(u));
      if (outUrlRef.current) URL.revokeObjectURL(outUrlRef.current);
    };
  }, []);

  const handleFiles = useCallback(async (files: File[]) => {
    const added: ImageItem[] = [];
    for (const f of files) {
      const url = URL.createObjectURL(f);
      urlsRef.current.push(url);
      try {
        const img = await loadImg(url);
        added.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          file: f,
          url,
          img,
        });
      } catch {
        URL.revokeObjectURL(url);
      }
    }
    if (added.length > 0) {
      setItems((prev) => [...prev, ...added]);
    }
  }, []);

  const moveItem = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    setItems((prev) => {
      const next = [...prev];
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  const removeItem = (idx: number) => {
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };

  // Live HTML5 Canvas Merge Preview
  useEffect(() => {
    if (items.length < 2) {
      if (outUrlRef.current) {
        URL.revokeObjectURL(outUrlRef.current);
        outUrlRef.current = "";
      }
      setOutUrl("");
      setOutBlob(null);
      setOutDims(null);
      return;
    }

    let cancelled = false;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const g = gap;
    const drawItems: { img: HTMLImageElement; x: number; y: number; w: number; h: number }[] = [];

    if (layout === "horizontal") {
      const targetH = autoFit
        ? Math.min(1200, Math.max(...items.map((it) => it.img.naturalHeight)))
        : 0;
      let cursorX = 0;
      let maxH = 0;

      for (const it of items) {
        const natW = it.img.naturalWidth;
        const natH = it.img.naturalHeight;
        const h = autoFit ? targetH : natH;
        const w = autoFit ? Math.round((natW * targetH) / natH) : natW;
        drawItems.push({ img: it.img, x: cursorX, y: 0, w, h });
        cursorX += w + g;
        if (h > maxH) maxH = h;
      }

      canvas.width = Math.max(1, cursorX - g);
      canvas.height = Math.max(1, maxH);
      // Center vertically if not auto-fit
      if (!autoFit) {
        for (const d of drawItems) {
          d.y = Math.round((canvas.height - d.h) / 2);
        }
      }
    } else if (layout === "vertical") {
      const targetW = autoFit
        ? Math.min(1200, Math.max(...items.map((it) => it.img.naturalWidth)))
        : 0;
      let cursorY = 0;
      let maxW = 0;

      for (const it of items) {
        const natW = it.img.naturalWidth;
        const natH = it.img.naturalHeight;
        const w = autoFit ? targetW : natW;
        const h = autoFit ? Math.round((natH * targetW) / natW) : natH;
        drawItems.push({ img: it.img, x: 0, y: cursorY, w, h });
        cursorY += h + g;
        if (w > maxW) maxW = w;
      }

      canvas.width = Math.max(1, maxW);
      canvas.height = Math.max(1, cursorY - g);
      if (!autoFit) {
        for (const d of drawItems) {
          d.x = Math.round((canvas.width - d.w) / 2);
        }
      }
    } else {
      // Grid (2 columns x N rows)
      const cols = 2;
      const rows = Math.ceil(items.length / cols);
      const cellW = Math.min(900, Math.max(...items.map((it) => it.img.naturalWidth)));
      const cellH = Math.min(900, Math.max(...items.map((it) => it.img.naturalHeight)));

      canvas.width = cols * cellW + (cols - 1) * g;
      canvas.height = rows * cellH + (rows - 1) * g;

      items.forEach((it, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const cx = col * (cellW + g);
        const cy = row * (cellH + g);
        const scale = Math.min(cellW / it.img.naturalWidth, cellH / it.img.naturalHeight);
        const w = autoFit ? Math.round(it.img.naturalWidth * scale) : Math.min(cellW, it.img.naturalWidth);
        const h = autoFit ? Math.round(it.img.naturalHeight * scale) : Math.min(cellH, it.img.naturalHeight);
        drawItems.push({
          img: it.img,
          x: cx + Math.round((cellW - w) / 2),
          y: cy + Math.round((cellH - h) / 2),
          w,
          h,
        });
      });
    }

    // Background fill (JPG never supports transparency -> always fill white)
    const fill = format === "image/jpeg" && bgMode === "transparent" ? "#ffffff" : BG_MAP[bgMode];
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }

    for (const d of drawItems) {
      ctx.drawImage(d.img, d.x, d.y, d.w, d.h);
    }

    setOutDims({ w: canvas.width, h: canvas.height });

    canvas.toBlob(
      (blob) => {
        if (cancelled || !blob) return;
        if (outUrlRef.current) URL.revokeObjectURL(outUrlRef.current);
        const nextUrl = URL.createObjectURL(blob);
        outUrlRef.current = nextUrl;
        setOutBlob(blob);
        setOutUrl(nextUrl);
      },
      format,
      format === "image/png" ? undefined : quality / 100
    );

    return () => {
      cancelled = true;
    };
  }, [items, layout, gap, bgMode, autoFit, format, quality]);

  const handleDownload = () => {
    if (!outBlob || !outUrl) return;
    const a = document.createElement("a");
    a.href = outUrl;
    a.download = `resizeora-merged.${FORMAT_EXT[format]}`;
    a.click();
    showToast(t.tools.imageMerge.toastSuccess);
  };

  const handleReset = () => {
    urlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    urlsRef.current = [];
    if (outUrlRef.current) {
      URL.revokeObjectURL(outUrlRef.current);
      outUrlRef.current = "";
    }
    setItems([]);
    setOutUrl("");
    setOutBlob(null);
    setOutDims(null);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-950 dark:text-white">
          {t.tools.imageMerge.title}
        </h1>
        <p className="mt-2 text-base text-neutral-600 dark:text-neutral-400">
          {t.tools.imageMerge.shortDesc}
        </p>
      </div>

      <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-xs sm:text-sm text-neutral-700 dark:text-neutral-300">
        <Lightbulb className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
        <span>{t.tools.imageMerge.tipText}</span>
      </div>

      <FileDropzone
        accept="image/jpeg,image/png,image/webp"
        multiple
        onFiles={(files) => void handleFiles(files)}
        label={items.length > 0 ? t.tools.imageMerge.addMore : undefined}
      />

      {items.length > 0 && (
        <div className="space-y-6">
          {/* Thumbnail Reorder Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {items.map((item, idx) => (
              <div
                key={item.id}
                className="p-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141414] space-y-2"
              >
                <div className="aspect-square rounded-lg overflow-hidden bg-neutral-100 dark:bg-neutral-900 flex items-center justify-center">
                  <img src={item.url} alt={`Image ${idx + 1}`} className="w-full h-full object-contain" />
                </div>
                <p className="text-[11px] font-medium truncate text-neutral-500">
                  {idx + 1}. {item.file.name}
                </p>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveItem(idx, -1)}
                    aria-label="Move left"
                    className="flex-1 min-h-[34px] rounded-lg border border-neutral-200 dark:border-neutral-700 disabled:opacity-35 flex items-center justify-center"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === items.length - 1}
                    onClick={() => moveItem(idx, 1)}
                    aria-label="Move right"
                    className="flex-1 min-h-[34px] rounded-lg border border-neutral-200 dark:border-neutral-700 disabled:opacity-35 flex items-center justify-center"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(idx)}
                    aria-label="Remove image"
                    className="flex-1 min-h-[34px] rounded-lg border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 flex items-center justify-center"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {items.length < 2 && (
            <p className="text-sm text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 p-3.5 rounded-xl text-center font-medium">
              {t.tools.imageMerge.minImagesHint}
            </p>
          )}

          {/* Controls */}
          <div className="p-5 sm:p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141414] space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <p className="text-sm font-semibold mb-2">{t.tools.imageMerge.layoutLabel}</p>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      ["horizontal", t.tools.imageMerge.horizontal],
                      ["vertical", t.tools.imageMerge.vertical],
                      ["grid", t.tools.imageMerge.grid],
                    ] as [LayoutMode, string][]
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setLayout(id)}
                      className={`min-h-[42px] px-2 rounded-lg text-xs font-semibold border transition-all active:scale-[0.98] ${
                        layout === id
                          ? "bg-neutral-900 text-white border-neutral-900 dark:bg-white dark:text-neutral-950 dark:border-white"
                          : "border-neutral-200 dark:border-neutral-700 hover:border-neutral-400"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-sm font-semibold mb-2">{t.tools.imageMerge.bgLabel}</p>
                <div className="grid grid-cols-4 gap-2">
                  {(
                    [
                      ["white", t.tools.imageMerge.bgWhite],
                      ["black", t.tools.imageMerge.bgBlack],
                      ["gray", t.tools.imageMerge.bgGray],
                      ["transparent", t.tools.imageMerge.bgTransparent],
                    ] as [BgMode, string][]
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setBgMode(id)}
                      className={`min-h-[42px] px-1.5 rounded-lg text-[11px] font-semibold border transition-all ${
                        bgMode === id
                          ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-950"
                          : "border-neutral-200 dark:border-neutral-700 hover:border-neutral-400"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1.5">
                  <span>{t.tools.imageMerge.gapLabel}</span>
                  <span>{gap}px</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={40}
                  value={gap}
                  onChange={(e) => setGap(Number(e.target.value))}
                  className="w-full accent-neutral-900 dark:accent-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  {t.tools.imageMerge.formatLabel}
                </label>
                <select
                  value={format}
                  onChange={(e) => setFormat(e.target.value as OutputFormat)}
                  className="w-full min-h-[42px] px-3 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 text-sm font-medium"
                >
                  <option value="image/jpeg">JPG</option>
                  <option value="image/png">PNG</option>
                  <option value="image/webp">WebP</option>
                </select>
              </div>

              {format !== "image/png" && (
                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1.5">
                    <span>{t.tools.imageMerge.qualityLabel}</span>
                    <span>{quality}%</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    value={quality}
                    onChange={(e) => setQuality(Number(e.target.value))}
                    className="w-full accent-neutral-900 dark:accent-white"
                  />
                </div>
              )}
            </div>

            <label className="inline-flex items-center gap-2 text-sm font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={autoFit}
                onChange={(e) => setAutoFit(e.target.checked)}
                className="w-4 h-4 accent-neutral-900 dark:accent-white"
              />
              <span>{t.tools.imageMerge.autoFit}</span>
            </label>
          </div>

          {/* Live Merged Canvas Preview */}
          {outUrl && outBlob && outDims && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141414] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold">
                  <span>{t.tools.imageMerge.previewLabel}</span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-200">
                    {outDims.w} × {outDims.h} px • {formatSize(outBlob.size)}
                  </span>
                </div>
                <div className="flex justify-center p-4 rounded-xl bg-checkerboard overflow-hidden">
                  <img
                    src={outUrl}
                    alt="Merged preview"
                    className="max-h-96 object-contain rounded shadow-sm"
                  />
                </div>
              </div>

              <ToolActions
                onDownload={handleDownload}
                downloadLabel={`${t.tools.imageMerge.downloadBtn} (${FORMAT_EXT[format].toUpperCase()})`}
                onReset={handleReset}
              />
            </div>
          )}
        </div>
      )}

      <AdPlaceholder slot="below-tool" />

      <FaqAccordion
        items={[
          {
            q: "How do I merge Aadhaar front and back photos into one image?",
            a: "Select both the front and back photos, choose 'Side by Side' (Horizontal) or 'Top to Bottom' (Vertical), keep Auto-match size enabled, and tap Download Merged Image.",
          },
          {
            q: "Are my photos uploaded to any server?",
            a: "No. Everything is drawn and combined locally inside your browser using the HTML5 Canvas API. Your ID cards and personal photos never leave your device.",
          },
        ]}
      />
    </div>
  );
}
