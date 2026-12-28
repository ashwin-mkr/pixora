import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms of service for using Resizeora's free client-side image and PDF tools.",
};

export default function TermsPage() {
  return (
    <article className="max-w-3xl mx-auto space-y-5 leading-relaxed text-slate-700 dark:text-slate-300">
      <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Terms of Service</h1>
      <p className="text-sm text-slate-500">Last updated: 2026</p>
      <p>
        Resizeora provides free browser-based utilities for personal, educational, and commercial use &quot;as is&quot; without warranties of any kind.
      </p>
      <h2 className="text-xl font-bold text-slate-900 dark:text-white">User Responsibility</h2>
      <ul className="list-disc pl-6 space-y-2">
        <li>You retain full ownership and copyright of the files you process.</li>
        <li>Always verify final file dimensions and sizes before submitting official exam or government applications.</li>
        <li>Do not attempt to disrupt or abuse the website infrastructure.</li>
      </ul>
    </article>
  );
}
