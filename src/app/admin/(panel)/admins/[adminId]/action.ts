"use server";

import { isValidObjectId } from "mongoose";
import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/db";
import { requireAdminId } from "@/lib/admin-session";
import { adminUsernameTakenError } from "@/lib/admin-data";
import { getErrorMessage } from "@/lib/errors";
import { validatePassword, validateUsername } from "@/lib/validation";
import Admin from "@/models/Admin";
import type { FormState } from "@/types/form";

// Actions for editing ANOTHER admin's account from the Admins page.
// The page binds the admin's id: updateAdminUsername.bind(null, adminId)

export async function updateAdminUsername(
  adminId: string,
  _prevState: FormState,
  formData: FormData
): Promise<FormState> {
  await requireAdminId();
  if (!isValidObjectId(adminId)) return { error: "Invalid admin id" };

  const username = String(formData.get("username") ?? "").trim();
  const fields = { username };

  const validationError = validateUsername(username);
  if (validationError) return { error: validationError, fields };

  try {
    await connectDB();
    const admin = await Admin.findById(adminId);
    if (!admin) return { error: "Admin not found (maybe deleted)", fields };
    if (admin.username === username) return { error: "That is already their username", fields };

    const takenError = await adminUsernameTakenError(username, adminId);
    if (takenError) return { error: takenError, fields };

    admin.username = username;
    await admin.save();
  } catch (error) {
    return { error: getErrorMessage(error), fields };
  }

  revalidatePath("/admin", "layout"); // admins list, this page, sidebar
  return { success: `Username changed to "${username}"`, fields };
}

/** Set a new password for another admin (their old password is not needed). */
export async function resetAdminPassword(
  adminId: string,
  _prevState: FormState,
  formData: FormData
): Promise<FormState> {
  await requireAdminId();
  if (!isValidObjectId(adminId)) return { error: "Invalid admin id" };

  const newPassword = String(formData.get("newPassword") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  const validationError =
    validatePassword(newPassword)?.replace("Password", "New password") ??
    (newPassword !== confirmPassword ? "Passwords do not match" : null);
  if (validationError) return { error: validationError };

  try {
    await connectDB();
    const admin = await Admin.findById(adminId);
    if (!admin) return { error: "Admin not found (maybe deleted)" };

    admin.password = newPassword; // hashed by the model's pre-save hook
    await admin.save();
  } catch (error) {
    return { error: getErrorMessage(error) };
  }

  return { success: "Password updated. They must use the new password next time they log in." };
}
