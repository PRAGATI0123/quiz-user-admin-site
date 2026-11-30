import Link from "next/link";
import Avatar from "@/components/ui/Avatar";
import type { CategoryTopPlayers } from "@/lib/admin-stats";

const MEDALS = ["🥇", "🥈", "🥉"];

// The top 3 players of each category in the period, one card per category
export default function TopPlayersByCategory({ rows }: { rows: CategoryTopPlayers[] }) {
  return (
    <section className="rounded-3xl border border-primary-100 bg-white p-5 shadow-sm">
      <h2 className="font-bold text-ink">Top players by category</h2>
      <p className="text-xs text-slate-500">Best score in each category, then average, then games played</p>

      {rows.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-500">No games in this period.</p>
      ) : (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map((category) => (
            <li key={category.categoryId} className="rounded-2xl border border-slate-100 bg-accent-50/60 p-4">
              <h3 className="truncate text-sm font-bold text-ink">{category.name}</h3>
              <ol className="mt-2 space-y-2">
                {category.players.map((player, i) => (
                  <li key={player.userId} className="flex items-center gap-2">
                    <span className="w-6 shrink-0 text-center">{MEDALS[i]}</span>
                    <Link
                      href={`/admin/users/${player.userId}`}
                      className="flex min-w-0 flex-1 items-center gap-2 hover:text-primary-700"
                    >
                      <Avatar name={player.username} size="sm" />
                      <span className="truncate text-sm font-semibold text-ink">{player.username}</span>
                    </Link>
                    <span className="shrink-0 text-right text-xs tabular-nums text-slate-500">
                      <span className="font-bold text-ink">{player.bestPercentage}%</span> · {player.games}{" "}
                      {player.games === 1 ? "game" : "games"}
                    </span>
                  </li>
                ))}
              </ol>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
