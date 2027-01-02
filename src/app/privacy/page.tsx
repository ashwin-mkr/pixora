import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Resizeora privacy policy: 100% browser-based image and PDF processing, zero file uploads, Vercel Web Analytics, and Google Analytics 4.",
  alternates: { canonical: "https://resizeora-in.vercel.app/privacy" },
  openGraph: {
    title: "Privacy Policy | Resizeora",
    description: "Your files stay in your browser and are never uploaded to any server.",
    url: "https://resizeora-in.vercel.app/privacy",
    images: ["/og-image.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Privacy Policy | Resizeora",
    description: "Your files stay in your browser and are never uploaded to any server.",
    images: ["/og-image.png"],
  },
};

export default function PrivacyPage() {
  return (
    <article className="max-w-3xl mx-auto space-y-5 leading-relaxed text-neutral-700 dark:text-neutral-300">
      <h1 className="text-3xl font-extrabold text-neutral-950 dark:text-white">Privacy Policy</h1>
      <p className="text-sm text-neutral-500">Last updated: January 2, 2027</p>

      <h2 className="text-xl font-bold text-neutral-950 dark:text-white">1. 100% Browser Processing (Zero File Uploads)</h2>
      <p>
        All image compression, resizing, merging, format conversion, HEIC conversion, exam photo/signature packing, PDF merging, JPG-to-PDF conversion, QR generation, and AI background removal happen <strong>entirely inside your web browser</strong> (using HTML5 Canvas, pdf-lib, and WebAssembly). Your files are <strong>never uploaded, stored, or viewed</strong> by any server.
      </p>

      <h2 className="text-xl font-bold text-neutral-950 dark:text-white">2. Local Preferences</h2>
      <p>
        We store only your selected language (English / தமிழ்) and theme (Light / Dark) in your browser&apos;s localStorage so your preference is remembered on your next visit.
      </p>

      <h2 className="text-xl font-bold text-neutral-950 dark:text-white">3. Analytics Currently Loaded</h2>
      <p>
        Resizeora currently loads <strong>Vercel Web Analytics</strong> and <strong>Google Analytics 4 (Measurement ID: G-D2HJ9H3EXN)</strong> to measure aggregate page visits and improve site performance. These services do not receive, read, or upload any of your images, signatures, or PDFs.
      </p>

      <h2 className="text-xl font-bold text-neutral-950 dark:text-white">4. Future Advertising &amp; Cookies</h2>
      <p>
        To keep Resizeora free, we may display non-intrusive advertisements (such as Google AdSense) in the future. If enabled, third-party ad partners may use cookies according to their own privacy policies.
      </p>
    </article>
  );
}
