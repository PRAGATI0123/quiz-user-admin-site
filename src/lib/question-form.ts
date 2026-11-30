import { isValidObjectId } from "mongoose";
import { OPTION_COUNT } from "@/lib/quiz-constants";

export interface QuestionInput {
  text: string;
  options: string[];
  correctIndex: number;
  categoryId: string;
}

/**
 * Reads and validates the add/edit question form.
 * `fields` are the raw values, sent back so the form keeps them after an error.
 */
export function readQuestionForm(formData: FormData): {
  input: QuestionInput;
  fields: Record<string, string>;
  error: string | null;
} {
  const text = String(formData.get("text") ?? "").trim();
  const categoryId = String(formData.get("category") ?? "");
  const correctRaw = String(formData.get("correctIndex") ?? "");
  const options = Array.from({ length: OPTION_COUNT }, (_, i) => String(formData.get(`option${i}`) ?? "").trim());

  const fields: Record<string, string> = { text, category: categoryId, correctIndex: correctRaw };
  options.forEach((option, i) => (fields[`option${i}`] = option));

  const correctIndex = Number(correctRaw);
  const input = { text, options, correctIndex, categoryId };

  let error: string | null = null;
  if (!isValidObjectId(categoryId)) error = "Choose a category";
  else if (text.length < 5) error = "Question must be at least 5 characters";
  else if (text.length > 500) error = "Question must be at most 500 characters";
  else if (options.some((option) => !option)) error = `Fill in all ${OPTION_COUNT} options`;
  else if (options.some((option) => option.length > 200)) error = "Each option must be at most 200 characters";
  else if (new Set(options.map((option) => option.toLowerCase())).size !== OPTION_COUNT)
    error = "Options must all be different";
  else if (correctRaw === "" || !Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex >= OPTION_COUNT)
    error = "Choose the correct option";

  return { input, fields, error };
}
