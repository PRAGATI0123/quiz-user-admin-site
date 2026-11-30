import type { GamesSummary } from "@/lib/admin-stats";

// Stat tiles for the selected period (numbers only, so no chart)
export default function PeriodStats({ summary }: { summary: GamesSummary }) {
  const accuracy = summary.questions > 0 ? Math.round((summary.correct / summary.questions) * 100) : 0;
  const tiles = [
    { label: "Games played", value: summary.games.toLocaleString("en-US") },
    { label: "Active players", value: summary.players.toLocaleString("en-US"), hint: "played at least once" },
    { label: "Average score", value: `${summary.averagePercentage}%` },
    { label: "Correct answers", value: `${accuracy}%`, hint: `${summary.correct.toLocaleString("en-US")} of ${summary.questions.toLocaleString("en-US")}` },
    { label: "New users", value: summary.newUsers.toLocaleString("en-US"), hint: "signed up" },
  ];

  return (
    <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {tiles.map((tile) => (
        <div key={tile.label} className="rounded-2xl border border-primary-100 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">{tile.label}</p>
          <p className="mt-1 text-2xl font-bold text-ink">{tile.value}</p>
          {tile.hint && <p className="text-xs text-slate-400">{tile.hint}</p>}
        </div>
      ))}
    </section>
  );
}
