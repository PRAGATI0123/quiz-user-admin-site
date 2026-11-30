"use server";

import { isValidObjectId } from "mongoose";
import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/db";
import { requireAdminId } from "@/lib/admin-session";
import { getErrorMessage } from "@/lib/errors";
import User from "@/models/User";
import QuizResult from "@/models/QuizResult";
import type { FormState } from "@/types/form";

/** Delete a user account. They are logged out the next time they load a page. */
export async function deleteUser(userId: string): Promise<FormState> {
  await requireAdminId();

  if (!isValidObjectId(userId)) return { error: "Invalid user id" };

  try {
    await connectDB();
    const deleted = await User.findByIdAndDelete(userId);
    if (!deleted) return { error: "User not found (maybe already deleted)" };
    await QuizResult.deleteMany({ user: userId }); // their quiz scores
  } catch (error) {
    return { error: getErrorMessage(error) };
  }

  revalidatePath("/admin/users");
  revalidatePath("/admin/dashboard"); // user count
  return { success: "User deleted" };
}
