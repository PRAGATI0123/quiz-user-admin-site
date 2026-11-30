"use server";

import { isValidObjectId } from "mongoose";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import { requireAdminId } from "@/lib/admin-session";
import { getErrorMessage } from "@/lib/errors";
import QuizResult from "@/models/QuizResult";
import User from "@/models/User";
import type { FormState } from "@/types/form";

/** Delete this user (and their quiz scores), then go back to the Users list. */
export async function deleteUserFromDetails(userId: string): Promise<FormState> {
  await requireAdminId();
  if (!isValidObjectId(userId)) return { error: "Invalid user id" };

  try {
    await connectDB();
    const deleted = await User.findByIdAndDelete(userId);
    if (!deleted) return { error: "User not found (maybe already deleted)" };
    await QuizResult.deleteMany({ user: userId });
  } catch (error) {
    return { error: getErrorMessage(error) };
  }

  revalidatePath("/admin", "layout");
  redirect("/admin/users");
}
