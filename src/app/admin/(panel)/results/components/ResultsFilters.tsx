import Link from "next/link";
import { buttonClasses } from "@/components/ui/Button";
import { fieldClassName } from "@/components/ui/Input";
import { RANGES, type RangeKey } from "@/lib/date-range";

// A plain GET form: choosing filters and clicking Apply reloads /admin/results?user=..&category=..&range=..
export default function ResultsFilters({
  users,
  categories,
  selected,
}: {
  users: { id: string; username: string }[];
  categories: { id: string; name: string }[];
  selected: { user?: string; category?: string; range: RangeKey };
}) {
  return (
    <form method="get" action="/admin/results" className="flex flex-wrap items-end gap-3 rounded-2xl border border-primary-100 bg-white p-4 shadow-sm">
      <label className="min-w-40 flex-1">
        <span className="mb-1 block text-xs font-semibold text-slate-500">Player</span>
        <select name="user" defaultValue={selected.user ?? ""} className={fieldClassName}>
          <option value="">All players</option>
          {users.map((u) => (
            <option key={u.id} value={u.id}>
              {u.username}
            </option>
          ))}
        </select>
      </label>

      <label className="min-w-40 flex-1">
        <span className="mb-1 block text-xs font-semibold text-slate-500">Category</span>
        <select name="category" defaultValue={selected.category ?? ""} className={fieldClassName}>
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>

      <label className="min-w-36">
        <span className="mb-1 block text-xs font-semibold text-slate-500">Period</span>
        <select name="range" defaultValue={selected.range} className={fieldClassName}>
          {RANGES.map((r) => (
            <option key={r.key} value={r.key}>
              {r.label}
            </option>
          ))}
        </select>
      </label>

      <div className="flex gap-2">
        <button type="submit" className={buttonClasses("primary")}>
          Apply
        </button>
        <Link href="/admin/results" className={buttonClasses("secondary")}>
          Reset
        </Link>
      </div>
    </form>
  );
}
