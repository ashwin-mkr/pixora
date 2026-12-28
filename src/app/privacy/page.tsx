import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Resizeora privacy policy: 100% client-side file processing, zero file uploads, cookies/AdSense disclosures, and anonymous analytics.",
};

export default function PrivacyPage() {
  return (
    <article className="max-w-3xl mx-auto space-y-5 leading-relaxed text-slate-700 dark:text-slate-300">
      <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Privacy Policy</h1>
      <p className="text-sm text-slate-500">Last updated: 2026</p>

      <h2 className="text-xl font-bold text-slate-900 dark:text-white">1. Zero File Uploads</h2>
      <p>
        All image compression, resizing, PDF merging, JPG-to-PDF conversion, and AI background removal occur locally in your browser using client-side technologies (HTML5 Canvas, pdf-lib, and WebAssembly). Your files are never uploaded, stored, or viewed by Resizeora.
      </p>

      <h2 className="text-xl font-bold text-slate-900 dark:text-white">2. Local Preferences</h2>
      <p>
        We store only your selected language (English / தமிழ்) and theme (Light / Dark) in your browser&apos;s localStorage so your preference is remembered on your next visit.
      </p>

      <h2 className="text-xl font-bold text-slate-900 dark:text-white">3. Cookies, Analytics &amp; Advertising</h2>
      <p>
        To keep Resizeora free, we may display non-intrusive advertisements (such as Google AdSense) and use anonymous, aggregated analytics in the future. Third-party ad partners may use cookies in accordance with their own privacy policies.
      </p>
    </article>
  );
}
