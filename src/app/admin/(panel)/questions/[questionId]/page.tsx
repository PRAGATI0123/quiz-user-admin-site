import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isValidObjectId } from "mongoose";
import { connectDB } from "@/lib/db";
import SettingsSection from "@/components/profile/SettingsSection";
import { getCategoriesWithCounts } from "@/lib/quiz-data";
import Question from "@/models/Question";
import QuestionForm from "../components/QuestionForm";
import { updateQuestion } from "./action";
import { requireAdmin } from "@/lib/admin-session";

export const metadata: Metadata = { title: "Edit Question | Admin | QuizApp" };

// /admin/questions/<id>: change the text, options, correct answer or category
export default async function EditQuestionPage({ params }: { params: Promise<{ questionId: string }> }) {
  await requireAdmin();
  const { questionId } = await params;
  if (!isValidObjectId(questionId)) notFound();

  await connectDB();
  const [question, categories] = await Promise.all([
    Question.findById(questionId).lean(),
    getCategoriesWithCounts(),
  ]);
  if (!question) notFound();

  const categoryId = question.category.toString();

  return (
    <div className="space-y-6">
      <div>
        <Link
          href={`/admin/questions?category=${categoryId}`}
          className="text-sm font-semibold text-primary-700 hover:text-primary-800"
        >
          &larr; Back to questions
        </Link>
        <h1 className="mt-1 text-3xl font-extrabold text-ink">Edit question</h1>
        <p className="text-sm text-slate-500">Change the wording, options, correct answer or category.</p>
      </div>

      <SettingsSection title="Question" description="Pick a different category to move this question.">
        <QuestionForm
          action={updateQuestion.bind(null, questionId)}
          categories={categories.map(({ id, name }) => ({ id, name }))}
          initial={{
            text: question.text,
            options: question.options,
            correctIndex: question.correctIndex,
            categoryId,
          }}
          submitLabel="Save question"
        />
      </SettingsSection>
    </div>
  );
}
