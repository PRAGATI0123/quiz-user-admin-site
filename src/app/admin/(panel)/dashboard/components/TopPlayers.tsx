import Link from "next/link";
import Avatar from "@/components/ui/Avatar";
import type { PlayerStat } from "@/lib/admin-stats";

const MEDALS = ["🥇", "🥈", "🥉"];

// Best players in the period; names open the player's details page
export default function TopPlayers({ rows }: { rows: PlayerStat[] }) {
  return (
    <section className="rounded-3xl border border-primary-100 bg-white p-5 shadow-sm">
      <h2 className="font-bold text-ink">Top players overall</h2>
      <p className="text-xs text-slate-500">Across all categories</p>
      {rows.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-500">No games in this period.</p>
      ) : (
        <ol className="mt-3 divide-y divide-slate-100">
          {rows.map((row, i) => (
            <li key={row.userId} className="flex items-center gap-3 py-2.5">
              <span className="w-7 shrink-0 text-center text-lg">
                {MEDALS[i] ?? <span className="text-sm font-bold text-slate-400">#{i + 1}</span>}
              </span>
              <Link href={`/admin/users/${row.userId}`} className="flex min-w-0 flex-1 items-center gap-2 hover:text-primary-700">
                <Avatar name={row.username} size="sm" />
                <span className="truncate font-semibold text-ink">{row.username}</span>
              </Link>
              <div className="shrink-0 text-right">
                <p className="text-sm font-bold tabular-nums text-ink">Best {row.bestPercentage}%</p>
                <p className="text-xs tabular-nums text-slate-500">
                  avg {row.averagePercentage}% · {row.games} {row.games === 1 ? "game" : "games"}
                </p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
