import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Contact Resizeora support for feedback, bug reports, or new tool requests.",
  alternates: { canonical: "https://resizeora-in.vercel.app/contact" },
  openGraph: {
    title: "Contact Resizeora",
    description: "Reach out for feedback, bug reports, or new tool ideas.",
    url: "https://resizeora-in.vercel.app/contact",
    images: ["/og-image.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact Resizeora",
    description: "Reach out for feedback, bug reports, or new tool ideas.",
    images: ["/og-image.png"],
  },
};

export default function ContactPage() {
  return (
    <article className="max-w-3xl mx-auto space-y-5 leading-relaxed text-slate-700 dark:text-slate-300">
      <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Contact Resizeora</h1>
      <p>
        Have a question, feedback, or a request for a new free tool? We&apos;d love to hear from you.
      </p>
      <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2">
        <p className="font-semibold text-slate-900 dark:text-white">Email</p>
        <a
          href="mailto:hello@resizeora.in"
          className="text-indigo-600 dark:text-indigo-400 font-semibold text-lg hover:underline"
        >
          hello@resizeora.in
        </a>
        <p className="text-sm text-slate-500 pt-2">Typical response time: 24–48 hours.</p>
      </div>
    </article>
  );
}
