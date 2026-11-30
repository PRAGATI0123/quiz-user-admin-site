import Avatar from "@/components/ui/Avatar";
import { formatDuration } from "@/lib/quiz-constants";
import { formatDate } from "@/lib/format";
import type { LeaderboardEntry } from "@/lib/leaderboard";

const MEDALS = ["🥇", "🥈", "🥉"];

// Top 10 scores across ALL players (each player once per category)
export default function Leaderboard({ entries, currentUserId }: { entries: LeaderboardEntry[]; currentUserId: string }) {
  return (
    <section className="overflow-hidden rounded-3xl border border-primary-100 bg-white shadow-sm">
      <div className="border-b border-primary-50 px-5 py-4">
        <h2 className="font-bold text-ink">🏆 Top 10 scores</h2>
        <p className="text-xs text-slate-500">
          The best scores by all players. Ties go to more correct answers, then the faster time.
        </p>
      </div>

      {entries.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-slate-500">No scores yet. Play a quiz to take the top spot!</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] text-left text-sm">
            <thead className="bg-primary-50 text-xs font-bold uppercase tracking-wide text-primary-800">
              <tr>
                <th className="w-16 px-5 py-3">Rank</th>
                <th className="px-5 py-3">Player</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3 text-right">Score</th>
                <th className="px-5 py-3 text-right">Time</th>
                <th className="px-5 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {entries.map((entry) => {
                const isMe = entry.userId === currentUserId;
                return (
                  <tr key={`${entry.rank}-${entry.resultId}`} className={isMe ? "bg-primary-50/60" : "hover:bg-primary-50/30"}>
                    <td className="px-5 py-3 text-lg font-extrabold tabular-nums text-ink">
                      {MEDALS[entry.rank - 1] ?? <span className="text-sm text-slate-400">#{entry.rank}</span>}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <Avatar name={entry.username} size="sm" />
                        <span className="font-semibold text-ink">{entry.username}</span>
                        {isMe && (
                          <span className="rounded-full bg-primary-100 px-2 py-0.5 text-[10px] font-bold uppercase text-primary-700">
                            You
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3 text-slate-600">{entry.categoryName}</td>
                    <td className="px-5 py-3 text-right">
                      <span className="font-bold tabular-nums text-ink">{entry.percentage}%</span>{" "}
                      <span className="text-xs tabular-nums text-slate-500">
                        ({entry.score}/{entry.total})
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right tabular-nums text-slate-500">
                      {entry.timeTakenSeconds === null ? "—" : formatDuration(entry.timeTakenSeconds)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-slate-500">{formatDate(entry.createdAt)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
