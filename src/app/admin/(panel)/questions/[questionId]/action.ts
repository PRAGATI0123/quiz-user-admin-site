"use server";

import { isValidObjectId } from "mongoose";
import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/db";
import { requireAdminId } from "@/lib/admin-session";
import { getErrorMessage } from "@/lib/errors";
import { readQuestionForm } from "@/lib/question-form";
import Category from "@/models/Category";
import Question from "@/models/Question";
import type { FormState } from "@/types/form";

// The page binds the id: updateQuestion.bind(null, questionId)
export async function updateQuestion(
  questionId: string,
  _prevState: FormState,
  formData: FormData
): Promise<FormState> {
  await requireAdminId();
  if (!isValidObjectId(questionId)) return { error: "Invalid question id" };

  const { input, fields, error } = readQuestionForm(formData);
  if (error) return { error, fields };

  try {
    await connectDB();
    const [question, category] = await Promise.all([
      Question.findById(questionId),
      Category.findById(input.categoryId),
    ]);
    if (!question) return { error: "Question not found (maybe deleted)", fields };
    if (!category) return { error: "That category no longer exists", fields };

    question.text = input.text;
    question.options = input.options;
    question.correctIndex = input.correctIndex;
    question.category = category._id; // moving a question to another category is allowed
    await question.save();
  } catch (err) {
    return { error: getErrorMessage(err), fields };
  }

  revalidatePath("/admin", "layout");
  return { success: "Question saved", fields };
}
