"use server";

import { isValidObjectId } from "mongoose";
import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/db";
import { requireAdminId } from "@/lib/admin-session";
import { getErrorMessage } from "@/lib/errors";
import Question from "@/models/Question";
import type { FormState } from "@/types/form";

export async function deleteQuestion(questionId: string): Promise<FormState> {
  await requireAdminId();
  if (!isValidObjectId(questionId)) return { error: "Invalid question id" };

  try {
    await connectDB();
    const deleted = await Question.findByIdAndDelete(questionId);
    if (!deleted) return { error: "Question not found (maybe already deleted)" };
  } catch (error) {
    return { error: getErrorMessage(error) };
  }

  revalidatePath("/admin", "layout"); // question list + category counts
  return { success: "Question deleted" };
}
