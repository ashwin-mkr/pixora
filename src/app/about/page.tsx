import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Resizeora — 100% Client-Side Privacy",
  description: "Learn about Resizeora's mission to provide fast, free, and private online image, PDF, and QR tools with zero server uploads.",
  alternates: { canonical: "https://resizeora-in.vercel.app/about" },
  openGraph: {
    title: "About Resizeora",
    description: "Fast, free, and 100% client-side online image, PDF & QR tools.",
    url: "https://resizeora-in.vercel.app/about",
    images: ["/og-image.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "About Resizeora",
    description: "Fast, free, and 100% client-side online image, PDF & QR tools.",
    images: ["/og-image.png"],
  },
};

export default function AboutPage() {
  return (
    <article className="max-w-3xl mx-auto space-y-5 leading-relaxed text-slate-700 dark:text-slate-300">
      <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">About Resizeora (ரீசைசோரா)</h1>
      <p>
        <strong>Resizeora</strong> was built to make everyday photo and PDF tasks fast, simple, and completely private — especially for students, job seekers preparing TNPSC/SSC applications, and mobile users across India.
      </p>
      <p>
        Unlike traditional websites that upload your personal photos and documents to remote servers, Resizeora processes <strong>100% of your files directly inside your web browser</strong>. Zero logins, zero watermarks, and zero popups.
      </p>
      <h2 className="text-xl font-bold text-slate-900 dark:text-white pt-2">Our Privacy Promise</h2>
      <ul className="list-disc pl-6 space-y-2">
        <li>Your files never leave your phone or computer.</li>
        <li>No account, email, or phone number required.</li>
        <li>Built to be lightweight and fast on low-end Android phones.</li>
      </ul>
    </article>
  );
}
