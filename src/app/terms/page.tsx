import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms of service for using Resizeora's free client-side image, PDF, and QR tools.",
  alternates: { canonical: "https://resizeora-in.vercel.app/terms" },
  openGraph: {
    title: "Terms of Service | Resizeora",
    description: "Standard terms for using Resizeora's free browser-based tools.",
    url: "https://resizeora-in.vercel.app/terms",
    images: ["/og-image.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Terms of Service | Resizeora",
    description: "Standard terms for using Resizeora's free browser-based tools.",
    images: ["/og-image.png"],
  },
};

export default function TermsPage() {
  return (
    <article className="max-w-3xl mx-auto space-y-5 leading-relaxed text-neutral-700 dark:text-neutral-300">
      <h1 className="text-3xl font-extrabold text-neutral-950 dark:text-white">Terms of Service</h1>
      <p className="text-sm text-neutral-500">Last updated: January 2, 2027</p>
      <p>
        Resizeora provides free browser-based utilities for personal, educational, and commercial use &quot;as is&quot; without warranties of any kind.
      </p>
      <h2 className="text-xl font-bold text-neutral-950 dark:text-white">User Responsibility</h2>
      <ul className="list-disc pl-6 space-y-2">
        <li>You retain full ownership and copyright of the files you process.</li>
        <li>Always verify final file dimensions and sizes before submitting official exam or government applications.</li>
        <li>Do not attempt to disrupt or abuse the website infrastructure.</li>
      </ul>
    </article>
  );
}
