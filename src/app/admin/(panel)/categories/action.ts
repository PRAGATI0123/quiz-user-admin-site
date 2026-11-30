"use server";

import { isValidObjectId } from "mongoose";
import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/db";
import { requireAdminId } from "@/lib/admin-session";
import { getErrorMessage } from "@/lib/errors";
import Category from "@/models/Category";
import Question from "@/models/Question";
import QuizResult from "@/models/QuizResult";
import type { FormState } from "@/types/form";

// Adding a category lives in ./new/action.ts

/** Deletes a category AND all of its questions. */
export async function deleteCategory(categoryId: string): Promise<FormState> {
  await requireAdminId();
  if (!isValidObjectId(categoryId)) return { error: "Invalid category id" };

  try {
    await connectDB();
    const deleted = await Category.findByIdAndDelete(categoryId);
    if (!deleted) return { error: "Category not found (maybe already deleted)" };
    await Question.deleteMany({ category: categoryId });
    await QuizResult.deleteMany({ category: categoryId }); // users' scores for this category
  } catch (error) {
    return { error: getErrorMessage(error) };
  }

  revalidatePath("/admin", "layout");
  return { success: "Category deleted" };
}
