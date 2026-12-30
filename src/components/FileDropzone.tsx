"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { UploadCloud, AlertCircle } from "lucide-react";
import { useApp } from "./Providers";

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
  const { t } = useApp();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isTouch, setIsTouch] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setIsTouch(window.matchMedia("(pointer: coarse)").matches);
    }
  }, []);

  const allowedTypes = accept.split(",").map((s) => s.trim().toLowerCase());

  const validateAndEmit = useCallback(
    (rawFiles: FileList | File[]) => {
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
        valid.push(file);
      }

      onFiles(multiple ? valid : [valid[0]]);
    },
    [allowedTypes, maxSizeMB, multiple, onFiles, t.common]
  );

  // Ctrl+V paste support
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.files;
      if (items && items.length > 0) {
        validateAndEmit(items);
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
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          validateAndEmit(e.dataTransfer.files);
        }}
        className={`flex flex-col items-center justify-center text-center p-8 sm:p-10 rounded-2xl border-2 border-dashed cursor-pointer transition-all min-h-[180px] ${
          dragging
            ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40"
            : "border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-indigo-400"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          className="hidden"
          onChange={(e) => {
            if (e.target.files) validateAndEmit(e.target.files);
            e.target.value = "";
          }}
        />
        <div className="w-14 h-14 rounded-2xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-3">
          <UploadCloud className="w-7 h-7" />
        </div>
        <p className="font-semibold text-base sm:text-lg">{label || t.common.dropzoneTitle}</p>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          {isTouch ? "Tap to choose from gallery / files" : t.common.dropzoneHint}
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-3 flex items-center gap-2 p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 text-sm"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
