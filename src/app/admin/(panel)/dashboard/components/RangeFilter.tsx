import Link from "next/link";
import { RANGES, type RangeKey } from "@/lib/date-range";

// One row of period buttons above everything they control (links, so no JavaScript needed)
export default function RangeFilter({ current }: { current: RangeKey }) {
  return (
    <nav className="flex gap-2 overflow-x-auto pb-1" aria-label="Time period">
      {RANGES.map((range) => {
        const active = range.key === current;
        return (
          <Link
            key={range.key}
            href={range.key === "month" ? "/admin/dashboard" : `/admin/dashboard?range=${range.key}`}
            aria-current={active ? "page" : undefined}
            className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
              active
                ? "bg-primary-700 text-white shadow-sm"
                : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-primary-50 hover:text-primary-800"
            }`}
          >
            {range.label}
          </Link>
        );
      })}
    </nav>
  );
}
