import type { CategoryStat } from "@/lib/admin-stats";

// Most played categories in the period, with a meter for the number of games
export default function PopularCategories({ rows }: { rows: CategoryStat[] }) {
  const most = Math.max(1, ...rows.map((r) => r.games));

  return (
    <section className="rounded-3xl border border-primary-100 bg-white p-5 shadow-sm">
      <h2 className="font-bold text-ink">Popular categories</h2>
      {rows.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-500">No games in this period.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {rows.map((row) => (
            <li key={row.categoryId}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="truncate font-semibold text-ink">{row.name}</span>
                <span className="shrink-0 tabular-nums text-slate-500">
                  {row.games} {row.games === 1 ? "game" : "games"} · avg {row.averagePercentage}%
                </span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-primary-100" aria-hidden="true">
                <div className="h-full rounded-full bg-primary-600" style={{ width: `${(row.games / most) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
