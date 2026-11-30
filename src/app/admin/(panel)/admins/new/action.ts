"use server";

import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/db";
import { requireAdminId } from "@/lib/admin-session";
import { adminUsernameTakenError } from "@/lib/admin-data";
import { getErrorMessage } from "@/lib/errors";
import { validatePassword, validateUsername } from "@/lib/validation";
import Admin from "@/models/Admin";
import type { FormState } from "@/types/form";

export async function createAdmin(_prevState: FormState, formData: FormData): Promise<FormState> {
  await requireAdminId();

  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");
  const fields = { username };

  const validationError =
    validateUsername(username) ??
    validatePassword(password) ??
    (password !== confirmPassword ? "Passwords do not match" : null);
  if (validationError) return { error: validationError, fields };

  try {
    await connectDB();

    // Usernames are how admins log in, so they must be unique (ignoring case)
    const takenError = await adminUsernameTakenError(username);
    if (takenError) return { error: takenError, fields };

    await Admin.create({ username, password }); // password is hashed by the model
  } catch (error) {
    return { error: getErrorMessage(error), fields };
  }

  revalidatePath("/admin/admins");
  // No fields returned, so the form clears for the next admin
  return { success: `Admin "${username}" added. They can now log in at /admin/login.` };
}
