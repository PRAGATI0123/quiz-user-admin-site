import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { getCategoriesWithCounts } from "@/lib/quiz-data";
import { getTopScoreByCategory } from "@/lib/leaderboard";
import CategoryCard from "./components/CategoryCard";

export const metadata: Metadata = { title: "Play a Quiz | QuizApp" };

// /quiz: choose a category to play
export default async function QuizCategoriesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [categories, topScores] = await Promise.all([getCategoriesWithCounts(), getTopScoreByCategory()]);
  const playable = categories.filter((c) => c.questionCount > 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold text-ink">Choose a category</h1>
        <p className="text-sm text-slate-500">
          Click a category to start. You&apos;ll get 10 random questions with 15 seconds for each. Can you beat
          the top score?
        </p>
      </div>

      {playable.length === 0 ? (
        <div className="rounded-3xl border-2 border-dashed border-primary-200 bg-primary-50/60 p-10 text-center">
          <span className="text-3xl">🧠</span>
          <p className="mt-2 font-bold text-primary-900">No quizzes yet</p>
          <p className="text-sm text-slate-500">Check back soon. New questions are on the way!</p>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {playable.map((category) => (
            <CategoryCard
              key={category.id}
              category={category}
              top={topScores.get(category.id) ?? null}
              currentUserId={user.id}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
