"use client";

import { useEffect } from "react";
import Link from "next/link";
import { buttonClasses } from "@/components/ui/Button";

// Shown when a page fails to load (for example the database is unreachable)
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4 py-16">
      <div className="w-full max-w-md rounded-3xl border border-primary-100 bg-white p-8 text-center shadow-lg shadow-primary-100/60">
        <p className="text-4xl">⚠️</p>
        <h1 className="mt-3 text-xl font-bold text-ink">Something went wrong</h1>
        <p className="mt-2 text-sm text-slate-500">We couldn&apos;t load this page. Please try again in a moment.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={reset} className={buttonClasses("primary", "md")}>
            Try again
          </button>
          <Link href="/" className={buttonClasses("secondary", "md")}>
            Go home
          </Link>
        </div>
      </div>
    </main>
  );
}
