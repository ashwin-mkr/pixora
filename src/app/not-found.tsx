import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page Not Found",
  description: "The requested page could not be found on Resizeora.",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <div className="max-w-xl mx-auto py-16 text-center space-y-4">
      <h1 className="text-5xl font-extrabold text-neutral-950 dark:text-white">404</h1>
      <h2 className="text-2xl font-bold">Page not found</h2>
      <p className="text-neutral-600 dark:text-neutral-400">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        href="/"
        className="inline-flex items-center justify-center min-h-[48px] px-6 rounded-xl font-semibold text-white bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 transition-colors"
      >
        Back to Resizeora Home
      </Link>
    </div>
  );
}
