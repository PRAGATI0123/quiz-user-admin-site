"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import { deleteSession, getSessionUserId } from "@/lib/session";
import { getErrorMessage } from "@/lib/errors";
import { validateEmail, validatePassword, validateUsername } from "@/lib/validation";
import User from "@/models/User";
import type { FormState } from "@/types/form";

/** Id of the logged-in user, or send them to /login. */
async function requireUserId() {
  const userId = await getSessionUserId();
  if (!userId) redirect("/login");
  return userId;
}

export async function updateUsername(_prevState: FormState, formData: FormData): Promise<FormState> {
  const userId = await requireUserId();
  const username = String(formData.get("username") ?? "").trim();
  const fields = { username };

  const validationError = validateUsername(username);
  if (validationError) return { error: validationError, fields };

  try {
    await connectDB();
    const user = await User.findById(userId);
    if (!user) return { error: "User not found", fields };
    if (user.username === username) return { error: "That is already your username", fields };

    // "Bob" and "bob" count as the same username
    const taken = await User.exists({ username, _id: { $ne: user._id } }).collation({ locale: "en", strength: 2 });
    if (taken) return { error: "This username is already taken", fields };

    user.username = username;
    await user.save();
  } catch (error) {
    return { error: getErrorMessage(error), fields };
  }

  revalidatePath("/", "layout"); // refresh the navbar, dashboard and this page
  return { success: "Username updated", fields };
}

export async function updateEmail(_prevState: FormState, formData: FormData): Promise<FormState> {
  const userId = await requireUserId();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const fields = { email };

  const validationError = validateEmail(email);
  if (validationError) return { error: validationError, fields };

  try {
    await connectDB();
    const user = await User.findById(userId);
    if (!user) return { error: "User not found", fields };
    if (user.email === email) return { error: "That is already your email", fields };

    const taken = await User.exists({ email, _id: { $ne: user._id } }).collation({ locale: "en", strength: 2 });
    if (taken) return { error: "This email is already registered", fields };

    user.email = email;
    await user.save();
  } catch (error) {
    return { error: getErrorMessage(error), fields };
  }

  revalidatePath("/", "layout");
  return { success: "Email updated. Use it the next time you log in.", fields };
}

export async function changePassword(_prevState: FormState, formData: FormData): Promise<FormState> {
  const userId = await requireUserId();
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
    const user = await User.findById(userId).select("+password");
    if (!user) return { error: "User not found" };

    const valid = await bcrypt.compare(currentPassword, user.password);
    if (!valid) return { error: "Current password is incorrect" };

    user.password = newPassword; // hashed by the model's pre-save hook
    await user.save();
  } catch (error) {
    return { error: getErrorMessage(error) };
  }

  return { success: "Password updated" };
}

export async function logout() {
  await deleteSession();
  redirect("/");
}
