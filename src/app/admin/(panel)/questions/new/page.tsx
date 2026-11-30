import type { Metadata } from "next";
import Link from "next/link";
import { buttonClasses } from "@/components/ui/Button";
import SettingsSection from "@/components/profile/SettingsSection";
import { getCategoriesWithCounts } from "@/lib/quiz-data";
import QuestionForm from "../components/QuestionForm";
import { createQuestion } from "./action";
import { requireAdmin } from "@/lib/admin-session";

export const metadata: Metadata = { title: "Add Question | Admin | QuizApp" };

// /admin/questions/new?category=<id>  (category is optional, it just preselects one)
export default async function NewQuestionPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  await requireAdmin();
  const { category } = await searchParams;
  const categories = await getCategoriesWithCounts();
  const preselected = categories.find((c) => c.id === category)?.id;

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/questions" className="text-sm font-semibold text-primary-700 hover:text-primary-800">
          &larr; Back to questions
        </Link>
        <h1 className="mt-1 text-3xl font-extrabold text-ink">Add question</h1>
        <p className="text-sm text-slate-500">Write a question, add four options and mark the correct one.</p>
      </div>

      {categories.length === 0 ? (
        <div className="rounded-3xl border-2 border-dashed border-primary-200 bg-primary-50/60 p-10 text-center">
          <p className="font-bold text-primary-900">Create a category first</p>
          <Link href="/admin/categories" className={buttonClasses("primary", "md", "mt-4")}>
            Go to categories
          </Link>
        </div>
      ) : (
        <SettingsSection title="New question" description="It will be added to the category you choose.">
          <QuestionForm
            action={createQuestion}
            categories={categories.map(({ id, name }) => ({ id, name }))}
            initial={{ categoryId: preselected }}
            submitLabel="Add question"
          />
        </SettingsSection>
      )}
    </div>
  );
}
