import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { isValidObjectId } from "mongoose";
import { connectDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { buttonClasses } from "@/components/ui/Button";
import { formatDuration } from "@/lib/quiz-constants";
import { formatDate } from "@/lib/format";
import { getBestForCategory, getRecentAttempts } from "@/lib/quiz-results";
import { getLeaderboard } from "@/lib/leaderboard";
import Category from "@/models/Category";
import QuizResult from "@/models/QuizResult";
import Leaderboard from "./components/Leaderboard";

export const metadata: Metadata = { title: "Your Result | QuizApp" };

// /quiz/results/<id>: the score page for one finished game (only its owner can see it).
// Right after submitting a quiz the URL has ?new=1, and only then the Top 10 is shown;
// opening an old result (e.g. "View" on My Profile) shows the result without it.
export default async function ResultPage({
  params,
  searchParams,
}: {
  params: Promise<{ resultId: string }>;
  searchParams: Promise<{ new?: string }>;
}) {
  const [{ resultId }, { new: justFinished }] = await Promise.all([params, searchParams]);
  const showLeaderboard = justFinished === "1";

  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!isValidObjectId(resultId)) notFound();

  await connectDB();
  const result = await QuizResult.findOne({ _id: resultId, user: user.id }).lean();
  if (!result) notFound();

  const categoryId = result.category.toString();
  const [best, recent, categoryStillExists, leaderboard] = await Promise.all([
    getBestForCategory(user.id, categoryId),
    getRecentAttempts(user.id, categoryId, 5),
    Category.exists({ _id: categoryId }),
    showLeaderboard ? getLeaderboard(10) : Promise.resolve(null),
  ]);

  const answered = result.total - (result.skipped ?? 0);
  const accuracy = answered > 0 ? Math.round((result.score / answered) * 100) : 0;

  const stats = [
    { icon: "✅", label: "Correct", value: String(result.score) },
    { icon: "❌", label: "Wrong", value: String(result.wrong ?? result.total - result.score) },
    { icon: "⏭", label: "Skipped", value: String(result.skipped ?? 0) },
    { icon: "🎯", label: "Accuracy", value: `${accuracy}%`, hint: "of answered questions" },
    {
      icon: "⏱",
      label: "Time taken",
      value: formatDuration(result.timeTakenSeconds ?? 0),
      hint: result.timeLimitSeconds ? `of ${formatDuration(result.timeLimitSeconds)}` : undefined,
    },
    {
      icon: "🏆",
      label: "Best score",
      value: best ? `${best.percentage}%` : `${result.percentage}%`,
      hint: best ? `${best.score}/${best.total} · ${best.plays} ${best.plays === 1 ? "game" : "games"}` : undefined,
    },
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Score hero */}
      <section className="overflow-hidden rounded-3xl bg-primary-700 text-white shadow-xl shadow-primary-700/20">
        <div className="flex flex-col items-center gap-6 p-6 text-center sm:flex-row sm:p-8 sm:text-left">
          <div
            className="grid h-40 w-40 shrink-0 place-items-center rounded-full"
            style={{
              background: `conic-gradient(white ${result.percentage * 3.6}deg, rgb(255 255 255 / 0.2) 0deg)`,
            }}
          >
            <div className="grid h-32 w-32 place-items-center rounded-full bg-primary-700">
              <div className="text-center">
                <p className="text-4xl font-extrabold">{result.percentage}%</p>
                <p className="text-sm font-semibold text-primary-200">
                  {result.score}/{result.total}
                </p>
              </div>
            </div>
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold uppercase tracking-wider text-primary-200">
              Quiz complete · {result.categoryName || "Quiz"}
            </p>
            {result.isNewBest && (
              <p className="mt-2 inline-block rounded-full bg-white px-3 py-1 text-sm font-bold text-primary-800">
                {result.previousBest ? "🎉 New personal best!" : "🎯 Your first score in this category!"}
              </p>
            )}
            <p className="mt-3 text-2xl font-extrabold leading-snug">{result.message || "Well played!"}</p>
            {result.isNewBest && result.previousBest && (
              <p className="mt-1 text-sm text-primary-200">
                Previous best: {result.previousBest.score}/{result.previousBest.total} (
                {result.previousBest.percentage}%)
              </p>
            )}
            <p className="mt-1 text-sm text-primary-200">Played on {formatDate(result.createdAt.toISOString())}</p>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-2 bg-primary-800/60 px-6 py-4 sm:justify-start sm:px-8">
          {categoryStillExists && (
            // Starts a new game with 10 fresh random questions
            <Link
              href={`/quiz/${categoryId}`}
              className="rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-primary-800 transition-colors hover:bg-primary-50"
            >
              🔁 Play again
            </Link>
          )}
          <Link
            href="/quiz"
            className="rounded-xl bg-white/15 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-white/25"
          >
            📚 Other categories
          </Link>
        </div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-primary-100 bg-white p-4 shadow-sm">
            <p className="text-xs font-semibold text-slate-500">
              {stat.icon} {stat.label}
            </p>
            <p className="mt-1 text-2xl font-extrabold text-ink">{stat.value}</p>
            {stat.hint && <p className="text-[11px] text-slate-400">{stat.hint}</p>}
          </div>
        ))}
      </section>

      {/* Top 10 scores of all players: only right after finishing a quiz */}
      {leaderboard && <Leaderboard entries={leaderboard} currentUserId={user.id} />}

      {/* History */}
      {recent.length > 1 && (
        <section className="rounded-3xl border border-primary-100 bg-white p-5 shadow-sm">
          <h2 className="font-bold text-ink">Your recent attempts in {result.categoryName}</h2>
          <ul className="mt-3 divide-y divide-slate-100">
            {recent.map((attempt) => {
              const isThis = attempt.id === resultId;
              return (
                <li key={attempt.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                  <span className="text-slate-500">{formatDate(attempt.createdAt)}</span>
                  <span className="text-slate-500">⏱ {formatDuration(attempt.timeTakenSeconds)}</span>
                  <span className="font-semibold text-ink">
                    {attempt.score}/{attempt.total} ({attempt.percentage}%)
                  </span>
                  {isThis ? (
                    <span className="rounded-full bg-primary-100 px-2 py-0.5 text-xs font-bold text-primary-800">
                      This game
                    </span>
                  ) : (
                    <Link
                      href={`/quiz/results/${attempt.id}`}
                      className="font-semibold text-primary-700 hover:text-primary-800"
                    >
                      View
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <div className="text-center">
        <Link href="/dashboard" className={buttonClasses("secondary")}>
          Back to My Profile
        </Link>
      </div>
    </div>
  );
}
