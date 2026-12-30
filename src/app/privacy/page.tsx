import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Resizeora privacy policy: 100% client-side file processing, zero file uploads, privacy-friendly Vercel Web Analytics, and local preferences.",
};

export default function PrivacyPage() {
  return (
    <article className="max-w-3xl mx-auto space-y-5 leading-relaxed text-slate-700 dark:text-slate-300">
      <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Privacy Policy</h1>
      <p className="text-sm text-slate-500">Last updated: December 30, 2026</p>

      <h2 className="text-xl font-bold text-slate-900 dark:text-white">1. Zero File Uploads</h2>
      <p>
        All image compression, resizing, format conversion, exam photo/signature packing, PDF merging, JPG-to-PDF conversion, QR generation, and AI background removal occur locally inside your browser using client-side technologies (HTML5 Canvas, pdf-lib, and WebAssembly). Your files are never uploaded, stored, or viewed by Resizeora.
      </p>

      <h2 className="text-xl font-bold text-slate-900 dark:text-white">2. Local Preferences</h2>
      <p>
        We store only your selected language (English / தமிழ்) and theme (Light / Dark) in your browser&apos;s localStorage so your preference is remembered on your next visit.
      </p>

      <h2 className="text-xl font-bold text-slate-900 dark:text-white">3. Analytics (Vercel Web Analytics &amp; Google Analytics 4)</h2>
      <p>
        Resizeora uses <strong>Vercel Web Analytics</strong> and <strong>Google Analytics 4 (GA4)</strong> to understand overall, aggregate page traffic and improve our tools. These analytics only track general page visits — your personal files are never uploaded, analyzed, or sent to any server.
      </p>

      <h2 className="text-xl font-bold text-slate-900 dark:text-white">4. Future Advertising &amp; Cookies</h2>
      <p>
        To keep Resizeora free, we may display non-intrusive advertisements (such as Google AdSense) in the future. If enabled, third-party ad partners may use cookies in accordance with their own privacy policies.
      </p>
    </article>
  );
}
