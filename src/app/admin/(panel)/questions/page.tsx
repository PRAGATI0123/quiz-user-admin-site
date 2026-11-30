import type { Metadata } from "next";
import Link from "next/link";
import { buttonClasses } from "@/components/ui/Button";
import Pagination from "@/components/ui/Pagination";
import { getCategoriesWithCounts, getQuestionsPage } from "@/lib/quiz-data";
import QuestionList from "./components/QuestionList";
import { requireAdmin } from "@/lib/admin-session";

export const metadata: Metadata = { title: "Questions | Admin | QuizApp" };

const PAGE_SIZE = 20;

const chip = "shrink-0 rounded-full px-3 py-1 text-sm font-semibold transition-colors";
const chipActive = "bg-primary-700 text-white shadow-sm";
const chipIdle = "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-primary-50 hover:text-primary-800";

// /admin/questions?category=<id>&page=<n>  (no category = all questions)
export default async function AdminQuestionsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; page?: string }>;
}) {
  await requireAdmin();
  const { category, page: pageParam } = await searchParams;
  const categories = await getCategoriesWithCounts();

  // Ignore unknown category ids in the URL and just show everything
  const activeCategory = categories.find((c) => c.id === category);
  const names = new Map(categories.map((c) => [c.id, c.name]));
  const { questions, total, page, totalPages } = await getQuestionsPage(names, {
    categoryId: activeCategory?.id,
    page: Number.parseInt(pageParam ?? "1", 10) || 1,
    pageSize: PAGE_SIZE,
  });
  const totalQuestions = categories.reduce((sum, c) => sum + c.questionCount, 0);
  const firstShown = (page - 1) * PAGE_SIZE + 1;
  const lastShown = firstShown + questions.length - 1;

  const addHref = activeCategory ? `/admin/questions/new?category=${activeCategory.id}` : "/admin/questions/new";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-ink">Questions</h1>
          <p className="text-sm text-slate-500">
            {total === 0
              ? activeCategory
                ? `No questions in "${activeCategory.name}" yet.`
                : "No questions yet."
              : `Showing ${firstShown}–${lastShown} of ${total} ${activeCategory ? `in "${activeCategory.name}"` : `questions across ${categories.length} categories`}.`}
          </p>
        </div>
        {categories.length > 0 && (
          <Link href={addHref} className={buttonClasses("primary")}>
            + Add question
          </Link>
        )}
      </div>

      {categories.length === 0 ? (
        <div className="rounded-3xl border-2 border-dashed border-primary-200 bg-primary-50/60 p-10 text-center">
          <span className="text-3xl">🗂️</span>
          <p className="mt-2 font-bold text-primary-900">Create a category first</p>
          <p className="text-sm text-slate-500">Every question belongs to a category.</p>
          <Link href="/admin/categories" className={buttonClasses("primary", "md", "mt-4")}>
            Go to categories
          </Link>
        </div>
      ) : (
        <>
          {/* Filter by category */}
          <nav className="flex gap-2 overflow-x-auto pb-1" aria-label="Filter by category">
            <Link href="/admin/questions" className={`${chip} ${activeCategory ? chipIdle : chipActive}`}>
              All ({totalQuestions})
            </Link>
            {categories.map((c) => (
              <Link
                key={c.id}
                href={`/admin/questions?category=${c.id}`}
                className={`${chip} ${activeCategory?.id === c.id ? chipActive : chipIdle}`}
              >
                {c.name} ({c.questionCount})
              </Link>
            ))}
          </nav>

          <QuestionList questions={questions} startNumber={firstShown} />

          <Pagination
            basePath="/admin/questions"
            params={{ category: activeCategory?.id }}
            page={page}
            totalPages={totalPages}
          />
        </>
      )}
    </div>
  );
}
