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
  ShieldCheck,
} from "lucide-react";
import { useApp } from "@/components/Providers";
import { AdPlaceholder } from "@/components/AdPlaceholder";
import { FaqAccordion } from "@/components/FaqAccordion";

type PresetId = "tnpsc-g2" | "tnpsc-g4" | "ssc" | "rrb" | "bank" | "custom";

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
  defaultSigOnly?: boolean;
  suggestDop?: boolean;
  sourceNote: string;
  lastVerified: string;
}

const PRESETS: ExamPreset[] = [
  {
    id: "tnpsc-g2",
    label: "TNPSC Group 2 / 2A",
    photo: { width: 165, height: 125, minKB: 30, maxKB: 40 },
    sig: { width: 140, height: 60, minKB: 10, maxKB: 20 },
    suggestDop: true,
    sourceNote: "Verify exact dimensions & Name/DOP rules against your latest official TNPSC Group 2/2A notification (supports 165×125 / 170×130 / 200×230 options).",
    lastVerified: "Dec 2026",
  },
  {
    id: "tnpsc-g4",
    label: "TNPSC Group 4 / General",
    photo: { width: 200, height: 230, minKB: 20, maxKB: 50 },
    sig: { width: 140, height: 60, minKB: 10, maxKB: 20 },
    sourceNote: "Verify against your latest official TNPSC Group 4 / OTR notification.",
    lastVerified: "Dec 2026",
  },
  {
    id: "ssc",
    label: "SSC (Signature-Only Ready)",
    photo: { width: 350, height: 450, minKB: 20, maxKB: 50 },
    sig: { width: 240, height: 80, minKB: 10, maxKB: 20 },
    defaultSigOnly: true,
    sourceNote: "SSC uses live photo capture on its portal. Signature default ~6.0×2.0 cm (240×80 px, editable). Verify against your latest official SSC notification.",
    lastVerified: "Dec 2026",
  },
  {
    id: "rrb",
    label: "RRB",
    photo: { width: 350, height: 450, minKB: 30, maxKB: 70 },
    sig: { width: 140, height: 60, minKB: 30, maxKB: 70 },
    sourceNote: "Verify against your latest official RRB recruitment notification.",
    lastVerified: "Dec 2026",
  },
  {
    id: "bank",
    label: "Bank (IBPS / SBI)",
    photo: { width: 200, height: 230, minKB: 20, maxKB: 50 },
    sig: { width: 140, height: 60, minKB: 10, maxKB: 20 },
    sourceNote: "Verify against your latest official IBPS / SBI exam notification.",
    lastVerified: "Dec 2026",
  },
  {
    id: "custom",
    label: "Custom",
    photo: { width: 200, height: 230, minKB: 20, maxKB: 50 },
    sig: { width: 140, height: 60, minKB: 10, maxKB: 20 },
    sourceNote: "Enter the exact pixel dimensions and KB range listed in your exam notification.",
    lastVerified: "User Defined",
  },
];

interface CropState {
  file: File | null;
  url: string;
  zoom: number;
  panX: number;
  panY: number;
}

interface OutputState {
  blob: Blob;
  url: string;
  sizeKB: number;
  inRange: boolean;
}

interface DopStripOptions {
  enabled: boolean;
  name: string;
  date: string;
}

function padJpegToMinBytes(jpegBytes: Uint8Array, minBytes: number): Uint8Array {
  if (jpegBytes.length >= minBytes) return jpegBytes;
  if (jpegBytes.length < 2 || jpegBytes[0] !== 0xff || jpegBytes[1] !== 0xd8) {
    return jpegBytes;
  }

  let needed = minBytes - jpegBytes.length;
  const chunks: Uint8Array[] = [];

  while (needed > 0) {
    if (needed <= 4) {
      chunks.push(new Uint8Array([0xff, 0xfe, 0x00, 0x02]));
      break;
    }
    const payloadLen = Math.min(60000, needed - 4);
    const lengthField = payloadLen + 2;
    const seg = new Uint8Array(4 + payloadLen);
    seg[0] = 0xff;
    seg[1] = 0xfe;
    seg[2] = (lengthField >> 8) & 0xff;
    seg[3] = lengthField & 0xff;
    seg.fill(0x20, 4);
    chunks.push(seg);
    needed -= seg.length;
  }

  const totalExtra = chunks.reduce((acc, c) => acc + c.length, 0);
  const out = new Uint8Array(jpegBytes.length + totalExtra);
  out.set(jpegBytes.subarray(0, 2), 0);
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
  spec: ImageSpec,
  dop?: DopStripOptions
): Promise<{ blob: Blob; sizeKB: number; inRange: boolean }> {
  const img = await loadImage(crop.url);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(40, spec.width);
  canvas.height = Math.max(20, spec.height);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable.");

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const showDop = Boolean(dop?.enabled && (dop.name.trim() || dop.date.trim()));
  const stripHeight = showDop ? Math.max(24, Math.round(canvas.height * 0.19)) : 0;
  const photoAreaHeight = canvas.height - stripHeight;

  const coverScale = Math.max(
    canvas.width / img.naturalWidth,
    photoAreaHeight / img.naturalHeight
  );
  const scale = coverScale * crop.zoom;
  const drawW = img.naturalWidth * scale;
  const drawH = img.naturalHeight * scale;
  const maxOffsetX = Math.max(0, (drawW - canvas.width) / 2);
  const maxOffsetY = Math.max(0, (drawH - photoAreaHeight) / 2);
  const dx = (canvas.width - drawW) / 2 + (crop.panX / 50) * maxOffsetX;
  const dy = (photoAreaHeight - drawH) / 2 + (crop.panY / 50) * maxOffsetY;

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, canvas.width, photoAreaHeight);
  ctx.clip();
  ctx.drawImage(img, dx, dy, drawW, drawH);
  ctx.restore();

  // Draw Name & Date of Photo (DOP) strip cleanly on white bottom band
  if (showDop && dop) {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, photoAreaHeight, canvas.width, stripHeight);
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(0, photoAreaHeight, canvas.width, 1);

    ctx.fillStyle = "#0f172a";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const fontSize = Math.max(8, Math.min(14, Math.round(stripHeight * 0.33)));
    ctx.font = `700 ${fontSize}px sans-serif`;

    const hasBoth = Boolean(dop.name.trim() && dop.date.trim());
    if (hasBoth) {
      ctx.fillText(
        dop.name.trim().toUpperCase(),
        canvas.width / 2,
        photoAreaHeight + stripHeight * 0.34,
        canvas.width - 8
      );
      ctx.font = `600 ${Math.max(7, fontSize - 1)}px sans-serif`;
      ctx.fillText(
        dop.date.trim(),
        canvas.width / 2,
        photoAreaHeight + stripHeight * 0.72,
        canvas.width - 8
      );
    } else {
      ctx.fillText(
        (dop.name.trim() || dop.date.trim()).toUpperCase(),
        canvas.width / 2,
        photoAreaHeight + stripHeight * 0.52,
        canvas.width - 8
      );
    }
  }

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
  extraFooter,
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
  extraFooter?: React.ReactNode;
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

      {extraFooter}
    </div>
  );
}

export function ExamPhotoPackTool() {
  const { t, showToast } = useApp();
  const [presetId, setPresetId] = useState<PresetId>("tnpsc-g2");
  const [signatureOnly, setSignatureOnly] = useState(false);
  const [tnpscPhotoSize, setTnpscPhotoSize] = useState<"165x125" | "170x130" | "200x230">("165x125");
  const [customPhoto, setCustomPhoto] = useState<ImageSpec>(PRESETS[1].photo);
  const [customSig, setCustomSig] = useState<ImageSpec>(PRESETS[1].sig);

  // Optional Name & Date of Photo (DOP) Strip
  const [dopEnabled, setDopEnabled] = useState(false);
  const [dopName, setDopName] = useState("");
  const [dopDate, setDopDate] = useState("30/12/2026");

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

  const getPhotoSpec = (): ImageSpec => {
    if (presetId === "custom") return customPhoto;
    if (presetId === "tnpsc-g2") {
      if (tnpscPhotoSize === "170x130") return { width: 170, height: 130, minKB: 30, maxKB: 40 };
      if (tnpscPhotoSize === "200x230") return { width: 200, height: 230, minKB: 20, maxKB: 50 };
      return { width: 165, height: 125, minKB: 30, maxKB: 40 };
    }
    return activePreset.photo;
  };

  const photoSpec = getPhotoSpec();
  const sigSpec = presetId === "custom" ? customSig : activePreset.sig;

  const selectPreset = (p: ExamPreset) => {
    setPresetId(p.id);
    setSignatureOnly(Boolean(p.defaultSigOnly));
    setDopEnabled(Boolean(p.suggestDop));
    setPhotoOut(null);
    setSigOut(null);
    setError(null);
  };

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
    if (!sigCrop.file) {
      setError("Please upload your signature image first.");
      return;
    }
    if (!signatureOnly && !photoCrop.file) {
      setError("Please upload both a passport photo and a signature image first.");
      return;
    }
    setBusy(true);
    try {
      const sRes = await processCroppedToRange(sigCrop, sigSpec);
      setSigOut({ ...sRes, url: registerUrl(URL.createObjectURL(sRes.blob)) });

      if (!signatureOnly && photoCrop.file) {
        const pRes = await processCroppedToRange(photoCrop, photoSpec, {
          enabled: dopEnabled,
          name: dopName,
          date: dopDate,
        });
        setPhotoOut({ ...pRes, url: registerUrl(URL.createObjectURL(pRes.blob)) });
      } else {
        setPhotoOut(null);
      }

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
    const url =
      typeof window !== "undefined"
        ? window.location.href
        : "https://resizeora-in.vercel.app/exam-photo-pack";
    window.open(
      `https://wa.me/?text=${encodeURIComponent(`${t.common.whatsappShareText}${url}`)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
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
              onClick={() => selectPreset(p)}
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

        {/* Official Source / Last Verified Note */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
            <ShieldCheck className="w-4 h-4" />
            Last Verified: {activePreset.lastVerified}
          </span>
          <span className="hidden sm:inline text-slate-400">•</span>
          <span>{activePreset.sourceNote}</span>
        </div>

        {/* TNPSC Group 2 Quick Dimension Options */}
        {presetId === "tnpsc-g2" && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-slate-500">Photo option:</span>
            {(["165x125", "170x130", "200x230"] as const).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => {
                  setTnpscPhotoSize(sz);
                  setPhotoOut(null);
                }}
                className={`px-3 py-1.5 rounded-lg border font-semibold ${
                  tnpscPhotoSize === sz
                    ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300"
                    : "border-slate-200 dark:border-slate-700"
                }`}
              >
                {sz.replace("x", "×")} px
              </button>
            ))}
          </div>
        )}

        {/* SSC Signature-Only Toggle */}
        {presetId === "ssc" && (
          <label className="inline-flex items-center gap-2.5 text-sm font-medium cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={signatureOnly}
              onChange={(e) => {
                setSignatureOnly(e.target.checked);
                setPhotoOut(null);
              }}
              className="w-4 h-4 accent-indigo-600"
            />
            <span>Signature-Only Mode (SSC uses live photo capture)</span>
          </label>
        )}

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
      <div className={`grid grid-cols-1 ${signatureOnly ? "max-w-xl mx-auto" : "md:grid-cols-2"} gap-6`}>
        {!signatureOnly && (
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
            extraFooter={
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={dopEnabled}
                    onChange={(e) => {
                      setDopEnabled(e.target.checked);
                      setPhotoOut(null);
                    }}
                    className="w-4 h-4 accent-indigo-600"
                  />
                  <span>Add Name &amp; Date of Photo (DOP) Strip</span>
                </label>

                {dopEnabled && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                    <input
                      type="text"
                      value={dopName}
                      onChange={(e) => {
                        setDopName(e.target.value);
                        setPhotoOut(null);
                      }}
                      placeholder="Candidate Name"
                      className="min-h-[40px] px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    />
                    <input
                      type="text"
                      value={dopDate}
                      onChange={(e) => {
                        setDopDate(e.target.value);
                        setPhotoOut(null);
                      }}
                      placeholder="DD/MM/YYYY"
                      className="min-h-[40px] px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    />
                  </div>
                )}
              </div>
            }
          />
        )}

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

      <button
        type="button"
        disabled={busy || !sigCrop.file || (!signatureOnly && !photoCrop.file)}
        onClick={() => void handleGenerate()}
        className="w-full min-h-[52px] px-6 rounded-xl font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed shadow-sm transition-all"
      >
        {busy
          ? t.tools.examPack.generating
          : signatureOnly
          ? "Generate Signature JPG"
          : t.tools.examPack.generateBtn}
      </button>

      {sigOut && (signatureOnly || photoOut) && (
        <div className="p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-sm space-y-6">
          <div className={`grid grid-cols-1 ${photoOut && !signatureOnly ? "md:grid-cols-2" : "max-w-md mx-auto"} gap-6`}>
            {photoOut && !signatureOnly && (
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sm">{t.tools.examPack.photoLabel}</span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {photoOut.sizeKB} KB {photoOut.inRange ? "✓" : ""}
                  </span>
                </div>
                <div className="flex justify-center p-3 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <img src={photoOut.url} alt="Processed Photo" className="max-h-40 object-contain" />
                </div>
                <p className="text-xs text-slate-500">
                  {t.tools.examPack.beforeLabel}: {photoCrop.file ? (photoCrop.file.size / 1024).toFixed(1) : "0"} KB →{" "}
                  <strong>{photoOut.sizeKB} KB</strong> ({photoSpec.minKB}–{photoSpec.maxKB} KB)
                </p>
                <button
                  type="button"
                  onClick={() => downloadBlob(photoOut.url, `${presetId}-photo-${photoSpec.width}x${photoSpec.height}.jpg`)}
                  className="w-full min-h-[44px] px-4 rounded-lg font-semibold text-sm text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  <span>{t.tools.examPack.downloadPhoto}</span>
                </button>
              </div>
            )}

            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-sm">{t.tools.examPack.sigLabel}</span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {sigOut.sizeKB} KB {sigOut.inRange ? "✓" : ""}
                </span>
              </div>
              <div className="flex justify-center p-3 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <img src={sigOut.url} alt="Processed Signature" className="max-h-40 object-contain" />
              </div>
              <p className="text-xs text-slate-500">
                {t.tools.examPack.beforeLabel}: {sigCrop.file ? (sigCrop.file.size / 1024).toFixed(1) : "0"} KB →{" "}
                <strong>{sigOut.sizeKB} KB</strong> ({sigSpec.minKB}–{sigSpec.maxKB} KB)
              </p>
              <button
                type="button"
                onClick={() => downloadBlob(sigOut.url, `${presetId}-signature-${sigSpec.width}x${sigSpec.height}.jpg`)}
                className="w-full min-h-[44px] px-4 rounded-lg font-semibold text-sm text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>{t.tools.examPack.downloadSig}</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            {photoOut && !signatureOnly && (
              <button
                type="button"
                onClick={() => void handleDownloadZip()}
                className="w-full sm:flex-1 min-h-[48px] px-6 rounded-xl font-semibold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2 shadow-sm"
              >
                <FolderArchive className="w-5 h-5" />
                <span>{t.tools.examPack.downloadZip}</span>
              </button>
            )}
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
            q: "Why does SSC have a Signature-Only mode?",
            a: "SSC portals capture a live photograph via webcam or mobile app, so most candidates only need to resize and compress their signature to 10KB–20KB JPG.",
          },
          {
            q: "Can I add my Name and Date of Photo (DOP) strip?",
            a: "Yes! Toggle 'Add Name & Date of Photo (DOP) Strip' under the photo cropper to print your Name and Date neatly on a white bar along the bottom edge.",
          },
          {
            q: "Are my exam photo and signature uploaded to any server?",
            a: "No. Everything runs 100% locally inside your browser. Your personal documents never leave your device.",
          },
        ]}
      />
    </div>
  );
}
