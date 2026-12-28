import Link from "next/link";

export default function NotFound() {
  return (
    <div className="max-w-xl mx-auto py-16 text-center space-y-4">
      <h1 className="text-5xl font-extrabold text-indigo-600 dark:text-indigo-400">404</h1>
      <h2 className="text-2xl font-bold">Page not found</h2>
      <p className="text-slate-600 dark:text-slate-400">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        href="/"
        className="inline-flex items-center justify-center min-h-[48px] px-6 rounded-xl font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors"
      >
        Back to Resizeora Home
      </Link>
    </div>
  );
}
