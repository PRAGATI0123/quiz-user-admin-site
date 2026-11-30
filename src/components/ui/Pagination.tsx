import Link from "next/link";

/**
 * Page links: ← Prev  1 … 4 5 6 … 11  Next →
 * Keeps any other query params (e.g. ?category=...) when changing page.
 */
export default function Pagination({
  basePath,
  params = {},
  page,
  totalPages,
  anchor,
}: {
  basePath: string;
  params?: Record<string, string | undefined>;
  page: number;
  totalPages: number;
  /** id of the section to scroll back to after changing page (e.g. "games") */
  anchor?: string;
}) {
  if (totalPages <= 1) return null;

  const hrefFor = (target: number) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => value && query.set(key, value));
    if (target > 1) query.set("page", String(target));
    const qs = query.toString();
    return `${qs ? `${basePath}?${qs}` : basePath}${anchor ? `#${anchor}` : ""}`;
  };

  // First, last, and the pages around the current one; "…" for gaps
  const pages: (number | "gap")[] = [];
  for (let p = 1; p <= totalPages; p++) {
    if (p === 1 || p === totalPages || Math.abs(p - page) <= 1) pages.push(p);
    else if (pages[pages.length - 1] !== "gap") pages.push("gap");
  }

  const base = "grid h-9 min-w-9 place-items-center rounded-lg px-2.5 text-sm font-semibold transition-colors";
  const idle = "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-primary-50 hover:text-primary-800";
  const disabled = "cursor-not-allowed bg-white text-slate-300 ring-1 ring-slate-100";

  return (
    <nav className="flex flex-wrap items-center justify-center gap-1.5" aria-label="Pages">
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} className={`${base} ${idle}`}>
          ← Prev
        </Link>
      ) : (
        <span className={`${base} ${disabled}`}>← Prev</span>
      )}

      {pages.map((p, i) =>
        p === "gap" ? (
          <span key={`gap-${i}`} className="px-1 text-slate-400">
            …
          </span>
        ) : (
          <Link
            key={p}
            href={hrefFor(p)}
            aria-current={p === page ? "page" : undefined}
            className={`${base} ${p === page ? "bg-primary-700 text-white shadow-sm" : idle}`}
          >
            {p}
          </Link>
        )
      )}

      {page < totalPages ? (
        <Link href={hrefFor(page + 1)} className={`${base} ${idle}`}>
          Next →
        </Link>
      ) : (
        <span className={`${base} ${disabled}`}>Next →</span>
      )}
    </nav>
  );
}
