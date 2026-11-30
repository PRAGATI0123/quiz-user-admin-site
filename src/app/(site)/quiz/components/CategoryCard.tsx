import Link from "next/link";
import { QUESTIONS_PER_GAME, SECONDS_PER_QUESTION } from "@/lib/quiz-constants";
import type { TopScore } from "@/lib/leaderboard";
import type { CategoryItem } from "@/types/quiz";

// The whole card is the link: clicking anywhere on it starts a quiz in this category.
// Shows the best score anyone has got in this category, with the player's name.
export default function CategoryCard({
  category,
  top,
  currentUserId,
}: {
  category: CategoryItem;
  top: TopScore | null;
  currentUserId: string;
}) {
  const questionsInGame = Math.min(QUESTIONS_PER_GAME, category.questionCount);

  return (
    <li>
      <Link
        href={`/quiz/${category.id}`}
        aria-label={`Start a ${category.name} quiz`}
        className="group flex h-full flex-col rounded-2xl border border-primary-100 bg-white p-5 shadow-sm shadow-primary-100 transition-all hover:-translate-y-1 hover:border-primary-300 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
      >
        <h2 className="text-lg font-bold text-ink group-hover:text-primary-800">{category.name}</h2>
        {category.description && <p className="mt-1 text-sm text-slate-500">{category.description}</p>}

        <p className="mt-3 text-xs font-semibold text-slate-500">
          📝 {questionsInGame} questions · ⏱ {SECONDS_PER_QUESTION} sec each
        </p>

        <div className="mt-3 flex-1 rounded-xl bg-primary-50 px-3 py-2 text-sm">
          {top ? (
            <>
              <p className="font-semibold text-primary-800">
                🏆 Top score: {top.score}/{top.total} ({top.percentage}%)
              </p>
              <p className="text-xs text-slate-500">
                by <span className="font-semibold text-ink">{top.username}</span>
                {top.userId === currentUserId && " (you)"}
              </p>
            </>
          ) : (
            <p className="text-slate-500">No scores yet. Be the first!</p>
          )}
        </div>
      </Link>
    </li>
  );
}
