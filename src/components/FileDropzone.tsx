"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { UploadCloud, AlertCircle, Loader2 } from "lucide-react";
import { useApp } from "./Providers";
import { convertHeicIfNeeded, isHeicFile } from "@/lib/heic";

interface FileDropzoneProps {
  accept: string;
  multiple?: boolean;
  maxSizeMB?: number;
  onFiles: (files: File[]) => void;
  label?: string;
}

export function FileDropzone({
  accept,
  multiple = false,
  maxSizeMB = 50,
  onFiles,
  label,
}: FileDropzoneProps) {
  const { t, lang } = useApp();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [converting, setConverting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isTouch, setIsTouch] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setIsTouch(window.matchMedia("(pointer: coarse)").matches);
    }
  }, []);

  const acceptsImages = accept.toLowerCase().includes("image");
  const effectiveAccept = acceptsImages
    ? `${accept},.heic,.heif,image/heic,image/heif`
    : accept;
  const allowedTypes = effectiveAccept.split(",").map((s) => s.trim().toLowerCase());

  const validateAndEmit = useCallback(
    async (rawFiles: FileList | File[]) => {
      setError(null);
      const list = Array.from(rawFiles);
      if (list.length === 0) return;

      const valid: File[] = [];
      for (const file of list) {
        if (file.size === 0) {
          setError(t.common.errorEmptyFile);
          return;
        }
        if (file.size > maxSizeMB * 1024 * 1024) {
          setError(t.common.errorOversized);
          return;
        }
        const mime = file.type.toLowerCase();
        const ext = `.${file.name.split(".").pop()?.toLowerCase() ?? ""}`;
        const ok = allowedTypes.some((pat) => {
          if (pat.endsWith("/*")) return mime.startsWith(pat.replace("/*", "/"));
          if (pat.startsWith(".")) return ext === pat;
          return mime === pat;
        });
        if (!ok) {
          setError(t.common.errorInvalidType);
          return;
        }

        if (acceptsImages && isHeicFile(file)) {
          setConverting(true);
          try {
            const jpgFile = await convertHeicIfNeeded(file);
            valid.push(jpgFile);
          } catch (err) {
            setConverting(false);
            setError(
              err instanceof Error
                ? err.message
                : "Could not read this HEIC image. Please convert it to JPG and try again."
            );
            return;
          }
          setConverting(false);
        } else {
          valid.push(file);
        }
      }

      onFiles(multiple ? valid : [valid[0]]);
    },
    [acceptsImages, allowedTypes, maxSizeMB, multiple, onFiles, t.common]
  );

  // Ctrl+V paste support
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.files;
      if (items && items.length > 0) {
        void validateAndEmit(items);
      }
    };
    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [validateAndEmit]);

  return (
    <div className="w-full">
      <div
        role="button"
        tabIndex={0}
        onClick={() => !converting && inputRef.current?.click()}
        onKeyDown={(e) => {
          if (!converting && (e.key === "Enter" || e.key === " ")) inputRef.current?.click();
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void validateAndEmit(e.dataTransfer.files);
        }}
        className={`flex flex-col items-center justify-center text-center p-8 sm:p-10 rounded-2xl border-2 border-dashed cursor-pointer transition-all min-h-[180px] ${
          dragging
            ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40"
            : "border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#141414] hover:border-neutral-500"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={effectiveAccept}
          multiple={multiple}
          className="hidden"
          onChange={(e) => {
            if (e.target.files) void validateAndEmit(e.target.files);
            e.target.value = "";
          }}
        />
        <div className="w-14 h-14 rounded-2xl bg-neutral-100 dark:bg-neutral-900 text-neutral-800 dark:text-neutral-200 border border-neutral-200 dark:border-neutral-800 flex items-center justify-center mb-3">
          {converting ? (
            <Loader2 className="w-7 h-7 animate-spin" />
          ) : (
            <UploadCloud className="w-7 h-7" />
          )}
        </div>
        <p className="font-semibold text-base sm:text-lg">
          {converting
            ? lang === "ta"
              ? "HEIC படம் JPG-ஆக மாற்றப்படுகிறது..."
              : "Converting iPhone HEIC photo..."
            : label || t.common.dropzoneTitle}
        </p>
        <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-1">
          {isTouch
            ? lang === "ta"
              ? "கேலரி / ஃபைல்களில் இருந்து தேர்வு செய்ய தட்டவும்"
              : "Tap to choose from gallery / files"
            : t.common.dropzoneHint}
        </p>
        {acceptsImages && (
          <p className="text-[11px] text-neutral-400 mt-2">
            {lang === "ta"
              ? "iPhone பயனர்கள்: Settings > Camera > Formats > Most Compatible என மாற்றலாம்."
              : "iPhone users: Supports HEIC, or set Settings > Camera > Formats > Most Compatible."}
          </p>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="mt-3 flex items-center gap-2 p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 text-sm break-words"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
