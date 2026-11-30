import Pagination from "@/components/ui/Pagination";
import { formatDateTime } from "@/lib/format";
import type { GameRow } from "@/lib/user-stats";

// Every game the user has played (newest first), 10 per page: score, category and date only
export default function GamesTable({
  games,
  total,
  page,
  totalPages,
}: {
  games: GameRow[];
  total: number;
  page: number;
  totalPages: number;
}) {
  return (
    <section id="games" className="scroll-mt-24 space-y-4">
      <div className="overflow-hidden rounded-3xl border border-primary-100 bg-white shadow-sm">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-primary-50 px-5 py-4">
          <h2 className="font-bold text-ink">All your games</h2>
          <p className="text-xs text-slate-500">
            {total} {total === 1 ? "game" : "games"} · page {page} of {totalPages}
          </p>
        </div>
        <table className="w-full text-left text-sm">
          <thead className="bg-primary-50 text-xs font-bold uppercase tracking-wide text-primary-800">
            <tr>
              <th className="px-5 py-3">Score</th>
              <th className="px-5 py-3">Category</th>
              <th className="px-5 py-3 text-right">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {games.map((game) => (
              <tr key={game.id} className="hover:bg-primary-50/30">
                <td className="whitespace-nowrap px-5 py-3">
                  <span className="font-bold tabular-nums text-ink">
                    {game.score}/{game.total}
                  </span>{" "}
                  <span className="text-xs tabular-nums text-slate-500">({game.percentage}%)</span>
                </td>
                <td className="px-5 py-3 font-semibold text-ink">{game.categoryName}</td>
                <td className="whitespace-nowrap px-5 py-3 text-right text-slate-500">
                  {formatDateTime(game.createdAt)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination basePath="/dashboard" page={page} totalPages={totalPages} anchor="games" />
    </section>
  );
}
