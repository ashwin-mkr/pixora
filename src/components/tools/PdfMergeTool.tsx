"use client";

import React, { useState, useCallback } from "react";
import { ArrowUp, ArrowDown, Trash2, AlertCircle, FileText } from "lucide-react";
import { useApp } from "@/components/Providers";
import { FileDropzone } from "@/components/FileDropzone";
import { ToolActions } from "@/components/ToolActions";
import { AdPlaceholder } from "@/components/AdPlaceholder";
import { FaqAccordion } from "@/components/FaqAccordion";

export function PdfMergeTool() {
  const { t, showToast } = useApp();
  const [files, setFiles] = useState<File[]>([]);
  const [mergedUrl, setMergedUrl] = useState<string>("");
  const [outputInfo, setOutputInfo] = useState<{ pages: number; sizeKB: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFiles = useCallback((newFiles: File[]) => {
    setError(null);
    setMergedUrl("");
    setFiles((prev) => [...prev, ...newFiles]);
  }, []);

  const moveItem = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= files.length) return;
    setFiles((prev) => {
      const next = [...prev];
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
    setMergedUrl("");
  };

  const removeItem = (idx: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
    setMergedUrl("");
  };

  const handleMerge = async () => {
    setError(null);
    if (files.length < 2) {
      setError(t.tools.pdfMerge.minFilesError);
      return;
    }
    setBusy(true);
    try {
      const { PDFDocument } = await import("pdf-lib");
      const mergedPdf = await PDFDocument.create();
      for (const f of files) {
        const bytes = await f.arrayBuffer();
        const doc = await PDFDocument.load(bytes, { ignoreEncryption: false });
        const copied = await mergedPdf.copyPages(doc, doc.getPageIndices());
        copied.forEach((p) => mergedPdf.addPage(p));
      }
      const outBytes = await mergedPdf.save();
      const totalPages = mergedPdf.getPageCount();
      const blob = new Blob([outBytes.buffer as ArrayBuffer], { type: "application/pdf" });
      if (mergedUrl) URL.revokeObjectURL(mergedUrl);
      setMergedUrl(URL.createObjectURL(blob));
      setOutputInfo({ pages: totalPages, sizeKB: (blob.size / 1024).toFixed(1) });
      showToast(t.tools.pdfMerge.toastSuccess);
    } catch {
      setError(t.tools.pdfMerge.corruptError);
    } finally {
      setBusy(false);
    }
  };

  const handleDownload = () => {
    if (!mergedUrl) return;
    const a = document.createElement("a");
    a.href = mergedUrl;
    a.download = "merged-resizeora.pdf";
    a.click();
  };

  const handleReset = () => {
    if (mergedUrl) URL.revokeObjectURL(mergedUrl);
    setFiles([]);
    setMergedUrl("");
    setOutputInfo(null);
    setError(null);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-4xl font-extrabold">{t.tools.pdfMerge.title}</h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
          {t.tools.pdfMerge.shortDesc}
        </p>
      </div>

      <FileDropzone
        accept="application/pdf,.pdf"
        multiple
        onFiles={handleFiles}
        label={files.length > 0 ? t.tools.pdfMerge.addMore : undefined}
      />

      {error && (
        <div
          role="alert"
          className="mt-4 flex items-center gap-2 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 text-sm"
        >
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {files.length > 0 && (
        <div className="mt-6 space-y-4">
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
            {files.length} {t.tools.pdfMerge.filesSelected}
          </p>

          <ul className="space-y-3">
            {files.map((f, idx) => (
              <li
                key={`${f.name}-${idx}`}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm truncate">
                      {idx + 1}. {f.name}
                    </p>
                    <p className="text-xs text-slate-500">{(f.size / 1024).toFixed(1)} KB</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => moveItem(idx, -1)}
                    disabled={idx === 0}
                    className="flex-1 sm:flex-none min-h-[44px] px-3 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-35 inline-flex items-center justify-center gap-1 text-xs font-semibold whitespace-nowrap"
                    aria-label={t.common.moveUp}
                  >
                    <ArrowUp className="w-4 h-4 shrink-0" />
                    <span className="sm:hidden">Up</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => moveItem(idx, 1)}
                    disabled={idx === files.length - 1}
                    className="flex-1 sm:flex-none min-h-[44px] px-3 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-35 inline-flex items-center justify-center gap-1 text-xs font-semibold whitespace-nowrap"
                    aria-label={t.common.moveDown}
                  >
                    <ArrowDown className="w-4 h-4 shrink-0" />
                    <span className="sm:hidden">Down</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(idx)}
                    className="flex-1 sm:flex-none min-h-[44px] px-3 rounded-lg border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 inline-flex items-center justify-center gap-1 text-xs font-semibold whitespace-nowrap"
                    aria-label={t.common.remove}
                  >
                    <Trash2 className="w-4 h-4 shrink-0" />
                    <span className="sm:hidden">{t.common.remove}</span>
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <button
            type="button"
            disabled={busy}
            onClick={handleMerge}
            className="w-full min-h-[48px] px-6 py-3 rounded-xl font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 transition-colors"
          >
            {busy ? t.common.processing : t.tools.pdfMerge.mergeBtn}
          </button>

          {mergedUrl && outputInfo && (
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-sm font-medium text-emerald-800 dark:text-emerald-200 text-center">
              Merged PDF ready: <strong>{outputInfo.pages} {outputInfo.pages === 1 ? "page" : "pages"}</strong> • <strong>{outputInfo.sizeKB} KB</strong>
            </div>
          )}

          {mergedUrl && (
            <ToolActions onDownload={handleDownload} onReset={handleReset} />
          )}
        </div>
      )}

      <AdPlaceholder slot="below-tool" />

      <FaqAccordion
        items={[
          {
            q: "Is it safe to merge private PDFs like bank statements or IDs here?",
            a: "Yes. Resizeora uses pdf-lib directly inside your browser. Your PDFs never leave your device and are never sent to any server.",
          },
          {
            q: "What if a PDF is password-protected?",
            a: "Password-protected or corrupted PDFs cannot be merged directly. Resizeora will show a friendly error message so you can remove the password first.",
          },
        ]}
      />
    </div>
  );
}
