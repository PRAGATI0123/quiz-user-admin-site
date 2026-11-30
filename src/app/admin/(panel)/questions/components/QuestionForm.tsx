"use client";

import { useActionState } from "react";
import { fieldClassName } from "@/components/ui/Input";
import Alert from "@/components/ui/Alert";
import SubmitButton from "@/components/ui/SubmitButton";
import { OPTION_COUNT, OPTION_LETTERS } from "@/lib/quiz-constants";
import type { FormAction, FormState } from "@/types/form";
import type { CategoryOption } from "@/types/quiz";

type Initial = {
  text?: string;
  options?: string[];
  correctIndex?: number;
  categoryId?: string;
};

// Used by "Add question" and "Edit question".
// Fields: category, text, option0..option3, correctIndex (radio).
export default function QuestionForm({
  action,
  categories,
  initial = {},
  submitLabel,
}: {
  action: FormAction;
  categories: CategoryOption[];
  initial?: Initial;
  submitLabel: string;
}) {
  const [state, formAction] = useActionState<FormState, FormData>(action, {});

  // After a submit the server sends back what was typed (state.fields),
  // otherwise use the starting values.
  const value = (name: string, fallback = "") => state.fields?.[name] ?? fallback;
  const correct = value("correctIndex", initial.correctIndex === undefined ? "" : String(initial.correctIndex));

  return (
    <form action={formAction} className="space-y-5">
      {state.error && <Alert type="error">{state.error}</Alert>}
      {state.success && <Alert type="success">{state.success}</Alert>}

      <div>
        <label htmlFor="question-category" className="mb-1.5 block text-sm font-medium text-slate-700">
          Category
        </label>
        <select
          id="question-category"
          name="category"
          required
          defaultValue={value("category", initial.categoryId ?? "")}
          className={fieldClassName}
        >
          <option value="" disabled>
            Choose a category…
          </option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="question-text" className="mb-1.5 block text-sm font-medium text-slate-700">
          Question
        </label>
        <textarea
          id="question-text"
          name="text"
          rows={3}
          required
          minLength={5}
          maxLength={500}
          placeholder="e.g. What is the largest planet in our solar system?"
          defaultValue={value("text", initial.text ?? "")}
          className={fieldClassName}
        />
      </div>

      <fieldset>
        <legend className="mb-1.5 text-sm font-medium text-slate-700">
          Options <span className="font-normal text-slate-400">(select the correct answer)</span>
        </legend>
        <div className="space-y-2">
          {Array.from({ length: OPTION_COUNT }, (_, i) => (
            <div key={i} className="flex items-center gap-3">
              <label className="flex shrink-0 cursor-pointer items-center gap-2" title="Mark as correct answer">
                <input
                  type="radio"
                  name="correctIndex"
                  value={i}
                  required
                  defaultChecked={correct === String(i)}
                  aria-label={`Option ${OPTION_LETTERS[i]} is the correct answer`}
                  className="h-4 w-4 accent-primary-700"
                />
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-accent-100 text-sm font-bold text-accent-700">
                  {OPTION_LETTERS[i]}
                </span>
              </label>
              <input
                name={`option${i}`}
                required
                maxLength={200}
                aria-label={`Option ${OPTION_LETTERS[i]}`}
                placeholder={`Option ${OPTION_LETTERS[i]}`}
                defaultValue={value(`option${i}`, initial.options?.[i] ?? "")}
                className={fieldClassName}
              />
            </div>
          ))}
        </div>
      </fieldset>

      <SubmitButton>{submitLabel}</SubmitButton>
    </form>
  );
}
