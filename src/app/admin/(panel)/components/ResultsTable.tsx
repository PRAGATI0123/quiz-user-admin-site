import Link from "next/link";
import Avatar from "@/components/ui/Avatar";
import { formatDuration } from "@/lib/quiz-constants";
import { formatDateTime } from "@/lib/format";
import type { ResultRow } from "@/lib/admin-stats";

// Table of finished games, shared by Quiz Results, User Details and the Dashboard.
// Player names link to that user's details page.
export default function ResultsTable({
  rows,
  showPlayer = true,
  emptyText = "No games found.",
}: {
  rows: ResultRow[];
  showPlayer?: boolean;
  emptyText?: string;
}) {
  if (rows.length === 0) {
    return <p className="px-5 py-10 text-center text-sm text-slate-500">{emptyText}</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] text-left text-sm">
        <thead className="bg-primary-50 text-xs font-bold uppercase tracking-wide text-primary-800">
          <tr>
            <th className="px-5 py-3">Date</th>
            {showPlayer && <th className="px-5 py-3">Player</th>}
            <th className="px-5 py-3">Category</th>
            <th className="px-5 py-3 text-right">Score</th>
            <th className="px-5 py-3 text-right">Time</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((row) => (
            <tr key={row.id} className="hover:bg-primary-50/30">
              <td className="whitespace-nowrap px-5 py-3 text-slate-500">{formatDateTime(row.createdAt)}</td>
              {showPlayer && (
                <td className="px-5 py-3">
                  {row.username === "Deleted user" ? (
                    <span className="text-slate-400">Deleted user</span>
                  ) : (
                    <Link
                      href={`/admin/users/${row.userId}`}
                      className="flex items-center gap-2 font-semibold text-ink hover:text-primary-700"
                    >
                      <Avatar name={row.username} size="sm" />
                      {row.username}
                    </Link>
                  )}
                </td>
              )}
              <td className="px-5 py-3 text-slate-700">{row.categoryName}</td>
              <td className="whitespace-nowrap px-5 py-3 text-right">
                <span className="font-bold tabular-nums text-ink">{row.percentage}%</span>{" "}
                <span className="text-xs tabular-nums text-slate-500">
                  ({row.score}/{row.total})
                </span>
              </td>
              <td className="px-5 py-3 text-right tabular-nums text-slate-500">
                {row.timeTakenSeconds === null ? "—" : formatDuration(row.timeTakenSeconds)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
