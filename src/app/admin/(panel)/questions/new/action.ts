"use server";

import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/db";
import { requireAdminId } from "@/lib/admin-session";
import { getErrorMessage } from "@/lib/errors";
import { readQuestionForm } from "@/lib/question-form";
import Category from "@/models/Category";
import Question from "@/models/Question";
import type { FormState } from "@/types/form";

export async function createQuestion(_prevState: FormState, formData: FormData): Promise<FormState> {
  await requireAdminId();

  const { input, fields, error } = readQuestionForm(formData);
  if (error) return { error, fields };

  let categoryName = "";
  try {
    await connectDB();
    const category = await Category.findById(input.categoryId);
    if (!category) return { error: "That category no longer exists", fields };
    categoryName = category.name;

    await Question.create({
      text: input.text,
      options: input.options,
      correctIndex: input.correctIndex,
      category: category._id,
    });
  } catch (err) {
    return { error: getErrorMessage(err), fields };
  }

  revalidatePath("/admin", "layout");
  // Keep the same category selected so the next question is quick to add; clear the rest
  return { success: `Question added to "${categoryName}". Add another?`, fields: { category: input.categoryId } };
}
