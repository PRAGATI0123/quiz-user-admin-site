import { formatDuration } from "@/lib/quiz-constants";
import type { UserOverview } from "@/lib/user-stats";

// Headline average + stat tiles. Numbers only, so no chart here.
export default function StatsOverview({ stats }: { stats: UserOverview }) {
  const tiles = [
    { label: "Games played", value: stats.games.toLocaleString("en-US") },
    { label: "Best score", value: `${stats.bestPercentage}%` },
    { label: "Accuracy", value: `${stats.accuracy}%`, hint: "of questions answered" },
    {
      label: "Correct answers",
      value: stats.correct.toLocaleString("en-US"),
      hint: `out of ${stats.questions.toLocaleString("en-US")} questions`,
    },
    { label: "Categories played", value: `${stats.categoriesPlayed}`, hint: `of ${stats.categoriesTotal}` },
    { label: "Time spent", value: formatDuration(stats.timeSeconds), hint: "answering questions" },
  ];

  return (
    <section className="grid gap-4 lg:grid-cols-[minmax(0,16rem)_1fr]">
      {/* The one headline number on the page */}
      <div className="flex flex-col justify-between rounded-3xl bg-primary-700 p-6 text-white shadow-lg shadow-primary-700/20">
        <p className="text-sm font-semibold text-primary-100">Average score</p>
        <p className="mt-2 text-6xl font-extrabold leading-none">{stats.averagePercentage}%</p>
        <p className="mt-3 text-sm text-primary-100">
          across {stats.games} {stats.games === 1 ? "game" : "games"}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {tiles.map((tile) => (
          <div key={tile.label} className="rounded-2xl border border-primary-100 bg-white p-4 shadow-sm">
            <p className="text-xs font-semibold text-slate-500">{tile.label}</p>
            <p className="mt-1 text-2xl font-bold text-ink">{tile.value}</p>
            {tile.hint && <p className="text-xs text-slate-400">{tile.hint}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}
