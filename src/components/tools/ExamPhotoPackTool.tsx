"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  CheckCircle2,
  Download,
  FolderArchive,
  RotateCcw,
  Share2,
  Upload,
  AlertCircle,
} from "lucide-react";
import { useApp } from "@/components/Providers";
import { AdPlaceholder } from "@/components/AdPlaceholder";
import { FaqAccordion } from "@/components/FaqAccordion";

type PresetId = "tnpsc" | "ssc" | "rrb" | "bank" | "custom";

interface ImageSpec {
  width: number;
  height: number;
  minKB: number;
  maxKB: number;
}

interface ExamPreset {
  id: PresetId;
  label: string;
  photo: ImageSpec;
  sig: ImageSpec;
}

const PRESETS: ExamPreset[] = [
  {
    id: "tnpsc",
    label: "TNPSC",
    photo: { width: 200, height: 230, minKB: 20, maxKB: 50 },
    sig: { width: 140, height: 60, minKB: 10, maxKB: 20 },
  },
  {
    id: "ssc",
    label: "SSC",
    photo: { width: 350, height: 450, minKB: 20, maxKB: 50 },
    sig: { width: 140, height: 60, minKB: 10, maxKB: 20 },
  },
  {
    id: "rrb",
    label: "RRB",
    photo: { width: 350, height: 450, minKB: 30, maxKB: 70 },
    sig: { width: 140, height: 60, minKB: 30, maxKB: 70 },
  },
  {
    id: "bank",
    label: "Bank (IBPS/SBI)",
    photo: { width: 200, height: 230, minKB: 20, maxKB: 50 },
    sig: { width: 140, height: 60, minKB: 10, maxKB: 20 },
  },
  {
    id: "custom",
    label: "Custom",
    photo: { width: 200, height: 230, minKB: 20, maxKB: 50 },
    sig: { width: 140, height: 60, minKB: 10, maxKB: 20 },
  },
];

interface CropState {
  file: File | null;
  url: string;
  zoom: number;
  panX: number; // -50 to 50
  panY: number; // -50 to 50
}

interface OutputState {
  blob: Blob;
  url: string;
  sizeKB: number;
  inRange: boolean;
}

/**
 * Safely pads a valid JPEG buffer with standard JPEG COM (0xFF 0xFE) comment
 * markers right after the SOI header (0xFF 0xD8) so the file stays 100% valid
 * while meeting strict exam portal minimum-KB requirements.
 */
function padJpegToMinBytes(jpegBytes: Uint8Array, minBytes: number): Uint8Array {
  if (jpegBytes.length >= minBytes) return jpegBytes;
  if (jpegBytes.length < 2 || jpegBytes[0] !== 0xff || jpegBytes[1] !== 0xd8) {
    return jpegBytes;
  }

  let needed = minBytes - jpegBytes.length;
  const chunks: Uint8Array[] = [];

  while (needed > 0) {
    // Each COM marker has 4 bytes overhead: FF FE len_hi len_lo
    if (needed <= 4) {
      const seg = new Uint8Array([0xff, 0xfe, 0x00, 0x02]);
      chunks.push(seg);
      break;
    }
    const payloadLen = Math.min(60000, needed - 4);
    const lengthField = payloadLen + 2;
    const seg = new Uint8Array(4 + payloadLen);
    seg[0] = 0xff;
    seg[1] = 0xfe;
    seg[2] = (lengthField >> 8) & 0xff;
    seg[3] = lengthField & 0xff;
    seg.fill(0x20, 4); // spaces
    chunks.push(seg);
    needed -= seg.length;
  }

  const totalExtra = chunks.reduce((acc, c) => acc + c.length, 0);
  const out = new Uint8Array(jpegBytes.length + totalExtra);
  out.set(jpegBytes.subarray(0, 2), 0); // SOI
  let offset = 2;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.length;
  }
  out.set(jpegBytes.subarray(2), offset);
  return out;
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load image."));
    img.src = url;
  });
}

async function processCroppedToRange(
  crop: CropState,
  spec: ImageSpec
): Promise<{ blob: Blob; sizeKB: number; inRange: boolean }> {
  const img = await loadImage(crop.url);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(40, spec.width);
  canvas.height = Math.max(20, spec.height);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable.");

  // Fill pure white background for exam uploads
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Compute "cover" scale then apply user zoom & pan
  const coverScale = Math.max(canvas.width / img.naturalWidth, canvas.height / img.naturalHeight);
  const scale = coverScale * crop.zoom;
  const drawW = img.naturalWidth * scale;
  const drawH = img.naturalHeight * scale;
  const maxOffsetX = Math.max(0, (drawW - canvas.width) / 2);
  const maxOffsetY = Math.max(0, (drawH - canvas.height) / 2);
  const dx = (canvas.width - drawW) / 2 + (crop.panX / 50) * maxOffsetX;
  const dy = (canvas.height - drawH) / 2 + (crop.panY / 50) * maxOffsetY;

  ctx.drawImage(img, dx, dy, drawW, drawH);

  const minBytes = Math.round(spec.minKB * 1024);
  const maxBytes = Math.round(spec.maxKB * 1024);

  const encode = (q: number) =>
    new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("Compression failed."))),
        "image/jpeg",
        q
      );
    });

  // 1. Start high; if above maxKB, step down quality until it fits
  let bestBlob = await encode(0.95);
  if (bestBlob.size > maxBytes) {
    let q = 0.9;
    while (q >= 0.08) {
      const candidate = await encode(q);
      bestBlob = candidate;
      if (candidate.size <= maxBytes) break;
      q -= 0.06;
    }
  }

  // 2. If below minKB, raise quality first; if still below, safely pad JPEG COM header
  if (bestBlob.size < minBytes) {
    const highBlob = await encode(1.0);
    if (highBlob.size <= maxBytes) bestBlob = highBlob;
    if (bestBlob.size < minBytes) {
      const buf = new Uint8Array(await bestBlob.arrayBuffer());
      const targetBytes = Math.min(maxBytes - 128, minBytes + 512);
      const padded = padJpegToMinBytes(buf, Math.max(minBytes, targetBytes));
      if (padded.length <= maxBytes) {
        bestBlob = new Blob([padded.buffer as ArrayBuffer], { type: "image/jpeg" });
      }
    }
  }

  const sizeKB = Number((bestBlob.size / 1024).toFixed(1));
  const inRange = bestBlob.size >= minBytes && bestBlob.size <= maxBytes;
  return { blob: bestBlob, sizeKB, inRange };
}

function CropCard({
  title,
  spec,
  crop,
  uploadLabel,
  onUpload,
  onChange,
  cropHint,
  zoomLabel,
  posXLabel,
  posYLabel,
  beforeLabel,
}: {
  title: string;
  spec: ImageSpec;
  crop: CropState;
  uploadLabel: string;
  onUpload: (f: File) => void;
  onChange: (next: Partial<CropState>) => void;
  cropHint: string;
  zoomLabel: string;
  posXLabel: string;
  posYLabel: string;
  beforeLabel: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const aspectRatio = `${spec.width} / ${spec.height}`;

  return (
    <div className="p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-sm space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-bold text-base sm:text-lg text-slate-900 dark:text-slate-50">
            {title}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {spec.width}×{spec.height}px • {spec.minKB}KB–{spec.maxKB}KB (JPG)
          </p>
        </div>
        {crop.file && (
          <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
            {beforeLabel}: {(crop.file.size / 1024).toFixed(1)} KB
          </span>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onUpload(f);
          e.target.value = "";
        }}
      />

      {!crop.file ? (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="w-full min-h-[160px] rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-indigo-500 bg-slate-50 dark:bg-slate-900/50 flex flex-col items-center justify-center gap-2 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
        >
          <Upload className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
          <span className="text-sm font-semibold">{uploadLabel}</span>
          <span className="text-xs text-slate-400">JPG, PNG, WebP</span>
        </button>
      ) : (
        <div className="space-y-4">
          <div className="flex justify-center bg-slate-100 dark:bg-slate-900 p-4 rounded-xl">
            <div
              className="relative overflow-hidden rounded-lg border border-slate-300 dark:border-slate-600 bg-white w-full max-w-[240px]"
              style={{ aspectRatio }}
            >
              <img
                src={crop.url}
                alt={title}
                className="w-full h-full object-cover select-none pointer-events-none"
                style={{
                  transform: `scale(${crop.zoom}) translate(${crop.panX * 0.4}%, ${crop.panY * 0.4}%)`,
                  transformOrigin: "center",
                }}
              />
            </div>
          </div>

          <p className="text-xs text-slate-500 text-center">{cropHint}</p>

          <div className="space-y-2.5 text-xs">
            <label className="flex items-center gap-3">
              <span className="w-20 font-medium text-slate-600 dark:text-slate-300">
                {zoomLabel}
              </span>
              <input
                type="range"
                min={1}
                max={2.5}
                step={0.05}
                value={crop.zoom}
                onChange={(e) => onChange({ zoom: Number(e.target.value) })}
                className="flex-1 accent-indigo-600"
              />
            </label>
            <label className="flex items-center gap-3">
              <span className="w-20 font-medium text-slate-600 dark:text-slate-300">
                {posXLabel}
              </span>
              <input
                type="range"
                min={-50}
                max={50}
                value={crop.panX}
                onChange={(e) => onChange({ panX: Number(e.target.value) })}
                className="flex-1 accent-indigo-600"
              />
            </label>
            <label className="flex items-center gap-3">
              <span className="w-20 font-medium text-slate-600 dark:text-slate-300">
                {posYLabel}
              </span>
              <input
                type="range"
                min={-50}
                max={50}
                value={crop.panY}
                onChange={(e) => onChange({ panY: Number(e.target.value) })}
                className="flex-1 accent-indigo-600"
              />
            </label>
          </div>

          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="w-full min-h-[40px] rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:border-indigo-500 transition-colors"
          >
            Change Image
          </button>
        </div>
      )}
    </div>
  );
}

export function ExamPhotoPackTool() {
  const { t, showToast } = useApp();
  const [presetId, setPresetId] = useState<PresetId>("tnpsc");
  const [customPhoto, setCustomPhoto] = useState<ImageSpec>(PRESETS[0].photo);
  const [customSig, setCustomSig] = useState<ImageSpec>(PRESETS[0].sig);

  const [photoCrop, setPhotoCrop] = useState<CropState>({
    file: null,
    url: "",
    zoom: 1,
    panX: 0,
    panY: 0,
  });
  const [sigCrop, setSigCrop] = useState<CropState>({
    file: null,
    url: "",
    zoom: 1,
    panX: 0,
    panY: 0,
  });

  const [photoOut, setPhotoOut] = useState<OutputState | null>(null);
  const [sigOut, setSigOut] = useState<OutputState | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const urlsRef = useRef<string[]>([]);
  const registerUrl = (u: string) => {
    urlsRef.current.push(u);
    return u;
  };

  useEffect(() => {
    return () => {
      urlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  const activePreset = PRESETS.find((p) => p.id === presetId) ?? PRESETS[0];
  const photoSpec = presetId === "custom" ? customPhoto : activePreset.photo;
  const sigSpec = presetId === "custom" ? customSig : activePreset.sig;

  const handleUpload = (kind: "photo" | "sig", file: File) => {
    if (file.size === 0) {
      setError(t.common.errorEmptyFile);
      return;
    }
    setError(null);
    const url = registerUrl(URL.createObjectURL(file));
    if (kind === "photo") {
      setPhotoCrop({ file, url, zoom: 1, panX: 0, panY: 0 });
      setPhotoOut(null);
    } else {
      setSigCrop({ file, url, zoom: 1, panX: 0, panY: 0 });
      setSigOut(null);
    }
  };

  const handleGenerate = async () => {
    setError(null);
    if (!photoCrop.file || !sigCrop.file) {
      setError("Please upload both a passport photo and a signature image first.");
      return;
    }
    setBusy(true);
    try {
      const [pRes, sRes] = await Promise.all([
        processCroppedToRange(photoCrop, photoSpec),
        processCroppedToRange(sigCrop, sigSpec),
      ]);
      const pUrl = registerUrl(URL.createObjectURL(pRes.blob));
      const sUrl = registerUrl(URL.createObjectURL(sRes.blob));
      setPhotoOut({ ...pRes, url: pUrl });
      setSigOut({ ...sRes, url: sUrl });
      showToast(t.tools.examPack.toastSuccess);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate exam pack.");
    } finally {
      setBusy(false);
    }
  };

  const downloadBlob = (url: string, filename: string) => {
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
  };

  const handleDownloadZip = async () => {
    if (!photoOut || !sigOut) return;
    const JSZip = (await import("jszip")).default;
    const zip = new JSZip();
    zip.file(`${presetId}-photo-${photoSpec.width}x${photoSpec.height}.jpg`, photoOut.blob);
    zip.file(`${presetId}-signature-${sigSpec.width}x${sigSpec.height}.jpg`, sigOut.blob);
    const zipBlob = await zip.generateAsync({ type: "blob" });
    const zipUrl = registerUrl(URL.createObjectURL(zipBlob));
    downloadBlob(zipUrl, `resizeora-${presetId}-exam-pack.zip`);
  };

  const handleReset = () => {
    setPhotoCrop({ file: null, url: "", zoom: 1, panX: 0, panY: 0 });
    setSigCrop({ file: null, url: "", zoom: 1, panX: 0, panY: 0 });
    setPhotoOut(null);
    setSigOut(null);
    setError(null);
  };

  const handleWhatsappShare = () => {
    const url = typeof window !== "undefined" ? window.location.href : "https://resizeora-in.vercel.app/exam-photo-pack";
    window.open(
      `https://wa.me/?text=${encodeURIComponent(`${t.common.whatsappShareText}${url}`)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Page Heading */}
      <div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          {t.tools.examPack.title}
        </h1>
        <p className="mt-2 text-base text-slate-600 dark:text-slate-400">
          {t.tools.examPack.shortDesc}
        </p>
      </div>

      {/* Preset Selector */}
      <div className="p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-sm space-y-4">
        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          {t.tools.examPack.presetLabel}
        </p>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setPresetId(p.id);
                setPhotoOut(null);
                setSigOut(null);
              }}
              className={`min-h-[42px] px-4 rounded-lg text-sm font-semibold border transition-all active:scale-[0.98] ${
                presetId === p.id
                  ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                  : "border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 hover:border-indigo-400"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {presetId === "custom" && (
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-5">
            {(
              [
                [t.tools.examPack.photoLabel, customPhoto, setCustomPhoto],
                [t.tools.examPack.sigLabel, customSig, setCustomSig],
              ] as const
            ).map(([label, spec, setter]) => (
              <div key={label} className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {label}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  {(
                    [
                      ["width", t.tools.examPack.widthLabel],
                      ["height", t.tools.examPack.heightLabel],
                      ["minKB", t.tools.examPack.minKbLabel],
                      ["maxKB", t.tools.examPack.maxKbLabel],
                    ] as const
                  ).map(([field, fieldLabel]) => (
                    <label key={field} className="space-y-1">
                      <span className="text-slate-500 block">{fieldLabel}</span>
                      <input
                        type="number"
                        min={1}
                        value={spec[field]}
                        onChange={(e) =>
                          setter((prev) => ({
                            ...prev,
                            [field]: Math.max(1, Number(e.target.value)),
                          }))
                        }
                        className="w-full min-h-[38px] px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-medium"
                      />
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Upload & Crop Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <CropCard
          title={t.tools.examPack.photoLabel}
          spec={photoSpec}
          crop={photoCrop}
          uploadLabel={t.tools.examPack.uploadPhoto}
          onUpload={(f) => handleUpload("photo", f)}
          onChange={(next) => {
            setPhotoCrop((prev) => ({ ...prev, ...next }));
            setPhotoOut(null);
          }}
          cropHint={t.tools.examPack.cropHint}
          zoomLabel={t.tools.examPack.zoomLabel}
          posXLabel={t.tools.examPack.posXLabel}
          posYLabel={t.tools.examPack.posYLabel}
          beforeLabel={t.tools.examPack.beforeLabel}
        />

        <CropCard
          title={t.tools.examPack.sigLabel}
          spec={sigSpec}
          crop={sigCrop}
          uploadLabel={t.tools.examPack.uploadSig}
          onUpload={(f) => handleUpload("sig", f)}
          onChange={(next) => {
            setSigCrop((prev) => ({ ...prev, ...next }));
            setSigOut(null);
          }}
          cropHint={t.tools.examPack.cropHint}
          zoomLabel={t.tools.examPack.zoomLabel}
          posXLabel={t.tools.examPack.posXLabel}
          posYLabel={t.tools.examPack.posYLabel}
          beforeLabel={t.tools.examPack.beforeLabel}
        />
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2.5 p-4 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 text-sm"
        >
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Primary Generate Button */}
      <button
        type="button"
        disabled={busy || !photoCrop.file || !sigCrop.file}
        onClick={() => void handleGenerate()}
        className="w-full min-h-[52px] px-6 rounded-xl font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed shadow-sm transition-all"
      >
        {busy ? t.tools.examPack.generating : t.tools.examPack.generateBtn}
      </button>

      {/* Results & Downloads */}
      {photoOut && sigOut && (
        <div className="p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-sm space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                label: t.tools.examPack.photoLabel,
                origSize: photoCrop.file ? photoCrop.file.size / 1024 : 0,
                out: photoOut,
                spec: photoSpec,
                dlLabel: t.tools.examPack.downloadPhoto,
                filename: `${presetId}-photo-${photoSpec.width}x${photoSpec.height}.jpg`,
              },
              {
                label: t.tools.examPack.sigLabel,
                origSize: sigCrop.file ? sigCrop.file.size / 1024 : 0,
                out: sigOut,
                spec: sigSpec,
                dlLabel: t.tools.examPack.downloadSig,
                filename: `${presetId}-signature-${sigSpec.width}x${sigSpec.height}.jpg`,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sm">{item.label}</span>
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                      item.out.inRange
                        ? "bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300"
                        : "bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300"
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {item.out.sizeKB} KB {item.out.inRange ? "✓" : ""}
                  </span>
                </div>

                <div className="flex justify-center p-3 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <img
                    src={item.out.url}
                    alt={item.label}
                    className="max-h-40 object-contain"
                  />
                </div>

                <p className="text-xs text-slate-500">
                  {t.tools.examPack.beforeLabel}: {item.origSize.toFixed(1)} KB →{" "}
                  <strong>
                    {t.tools.examPack.afterLabel}: {item.out.sizeKB} KB
                  </strong>{" "}
                  ({item.spec.minKB}–{item.spec.maxKB} KB)
                </p>

                <button
                  type="button"
                  onClick={() => downloadBlob(item.out.url, item.filename)}
                  className="w-full min-h-[44px] px-4 rounded-lg font-semibold text-sm text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  <span>{item.dlLabel}</span>
                </button>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => void handleDownloadZip()}
              className="w-full sm:flex-1 min-h-[48px] px-6 rounded-xl font-semibold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2 shadow-sm"
            >
              <FolderArchive className="w-5 h-5" />
              <span>{t.tools.examPack.downloadZip}</span>
            </button>
            <button
              type="button"
              onClick={handleWhatsappShare}
              className="w-full sm:w-auto min-h-[48px] px-5 rounded-xl font-semibold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2"
            >
              <Share2 className="w-4 h-4" />
              <span>{t.common.shareWhatsapp}</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="w-full sm:w-auto min-h-[48px] px-5 rounded-xl font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{t.common.startOver}</span>
            </button>
          </div>
        </div>
      )}

      <AdPlaceholder slot="below-tool" />

      {/* Help Section */}
      <section className="p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] space-y-4">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          {t.tools.examPack.helpTitle}
        </h2>
        <ol className="list-decimal pl-5 space-y-2 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          {t.tools.examPack.helpSteps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>

      <FaqAccordion
        items={[
          {
            q: "Are my exam photo and signature uploaded to any server?",
            a: "No. Everything runs 100% locally inside your browser. Your personal documents never leave your phone or computer.",
          },
          {
            q: "What if my signature image is too small (under 10KB)?",
            a: "Resizeora automatically increases JPEG quality and, if needed, adds a standard valid JPEG comment header so the file size lands safely inside 10KB–20KB without distorting your signature.",
          },
          {
            q: "Can I use this for IBPS, SBI, RRB, and SSC?",
            a: "Yes! One-click presets are included for TNPSC, SSC, RRB, and Bank (IBPS/SBI), plus a Custom mode for any other exam portal.",
          },
        ]}
      />
    </div>
  );
}
