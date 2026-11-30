import Link from "next/link";
import { buttonClasses } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4 py-16">
      <div className="w-full max-w-md rounded-3xl border border-primary-100 bg-white p-8 text-center shadow-lg shadow-primary-100/60">
        <p className="text-5xl font-extrabold text-primary-600">404</p>
        <h1 className="mt-3 text-xl font-bold text-ink">Page not found</h1>
        <p className="mt-2 text-sm text-slate-500">
          This page doesn&apos;t exist, or the quiz or result you were looking for was removed.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/" className={buttonClasses("primary", "md")}>
            Go home
          </Link>
          <Link href="/quiz" className={buttonClasses("secondary", "md")}>
            Play a quiz
          </Link>
        </div>
      </div>
    </main>
  );
}
