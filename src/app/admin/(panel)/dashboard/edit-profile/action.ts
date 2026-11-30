"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/db";
import { requireAdminId } from "@/lib/admin-session";
import { adminUsernameTakenError } from "@/lib/admin-data";
import { getErrorMessage } from "@/lib/errors";
import { validatePassword, validateUsername } from "@/lib/validation";
import Admin from "@/models/Admin";
import type { FormState } from "@/types/form";

export async function updateUsername(_prevState: FormState, formData: FormData): Promise<FormState> {
  const adminId = await requireAdminId();
  const username = String(formData.get("username") ?? "").trim();
  const fields = { username };

  const validationError = validateUsername(username);
  if (validationError) return { error: validationError, fields };

  try {
    await connectDB();
    const admin = await Admin.findById(adminId);
    if (!admin) return { error: "Admin not found", fields };
    if (admin.username === username) return { error: "That is already your username", fields };

    const takenError = await adminUsernameTakenError(username, adminId);
    if (takenError) return { error: takenError, fields };

    admin.username = username;
    await admin.save();
  } catch (error) {
    return { error: getErrorMessage(error), fields };
  }

  revalidatePath("/", "layout"); // refresh the navbar, dashboard and this page
  return { success: "Username updated", fields };
}

export async function changePassword(_prevState: FormState, formData: FormData): Promise<FormState> {
  const adminId = await requireAdminId();
  const currentPassword = String(formData.get("currentPassword") ?? "");
  const newPassword = String(formData.get("newPassword") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  const validationError =
    (currentPassword ? null : "Current password is required") ??
    validatePassword(newPassword)?.replace("Password", "New password") ??
    (newPassword !== confirmPassword ? "New passwords do not match" : null);
  if (validationError) return { error: validationError };

  try {
    await connectDB();
    const admin = await Admin.findById(adminId).select("+password");
    if (!admin) return { error: "Admin not found" };

    const valid = await bcrypt.compare(currentPassword, admin.password);
    if (!valid) return { error: "Current password is incorrect" };

    admin.password = newPassword; // hashed by the model's pre-save hook
    await admin.save();
  } catch (error) {
    return { error: getErrorMessage(error) };
  }

  return { success: "Password updated" };
}
