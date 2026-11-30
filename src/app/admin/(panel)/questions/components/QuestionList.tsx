import Link from "next/link";
import ConfirmDeleteButton from "@/components/ui/ConfirmDeleteButton";
import { OPTION_LETTERS } from "@/lib/quiz-constants";
import type { QuestionItem } from "@/types/quiz";
import { deleteQuestion } from "../action";

// Compact list: one row per question, options side by side, correct one highlighted.
// `startNumber` keeps the numbering going across pages (page 2 starts at 21, ...).
export default function QuestionList({ questions, startNumber = 1 }: { questions: QuestionItem[]; startNumber?: number }) {
  if (questions.length === 0) {
    return (
      <div className="rounded-3xl border-2 border-dashed border-primary-200 bg-primary-50/60 p-10 text-center">
        <span className="text-3xl">❓</span>
        <p className="mt-2 font-bold text-primary-900">No questions here yet</p>
        <p className="text-sm text-slate-500">Use &ldquo;Add question&rdquo; to create one.</p>
      </div>
    );
  }

  return (
    <ol className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-primary-100 bg-white shadow-sm shadow-primary-100">
      {questions.map((question, index) => (
        <li key={question.id} className="flex gap-3 px-4 py-3 transition-colors hover:bg-primary-50/30">
          <span className="w-7 shrink-0 pt-0.5 text-right text-sm font-bold text-slate-400">
            {startNumber + index}.
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1.5">
              <p className="min-w-0 flex-1 text-sm font-semibold text-ink">
                {question.text}{" "}
                <span className="ml-1 inline-block rounded-full bg-accent-100 px-2 py-0.5 align-middle text-[11px] font-bold text-accent-700">
                  {question.categoryName}
                </span>
              </p>
              <div className="flex shrink-0 items-start gap-1.5">
                <Link
                  href={`/admin/questions/${question.id}`}
                  className="rounded-lg bg-primary-50 px-3 py-1.5 text-xs font-bold text-primary-700 transition-colors hover:bg-primary-700 hover:text-white"
                >
                  Edit
                </Link>
                <ConfirmDeleteButton
                  action={deleteQuestion.bind(null, question.id)}
                  confirmMessage={`Delete this question?\n\n"${question.text}"`}
                />
              </div>
            </div>

            <ul className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2 xl:grid-cols-4">
              {question.options.map((option, i) => {
                const isCorrect = i === question.correctIndex;
                return (
                  <li
                    key={i}
                    title={isCorrect ? "Correct answer" : undefined}
                    className={`flex items-center gap-1.5 rounded-lg border px-2 py-1 text-xs ${
                      isCorrect
                        ? "border-primary-300 bg-primary-50 font-semibold text-primary-800"
                        : "border-slate-100 text-slate-600"
                    }`}
                  >
                    <span className="font-bold">{OPTION_LETTERS[i]}.</span>
                    <span className="min-w-0 flex-1">{option}</span>
                    {isCorrect && (
                      <span className="font-bold" aria-label="Correct answer">
                        ✓
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </li>
      ))}
    </ol>
  );
}
