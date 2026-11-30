"use server";

import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import { getErrorMessage } from "@/lib/errors";
import { validateEmail, validatePassword, validateUsername } from "@/lib/validation";
import User from "@/models/User";
import type { FormState } from "@/types/form";

export async function signup(_prevState: FormState, formData: FormData): Promise<FormState> {
  const username = String(formData.get("username") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");
  const fields = { username, email };

  const validationError =
    validateUsername(username) ??
    validateEmail(email) ??
    validatePassword(password) ??
    (password !== confirmPassword ? "Passwords do not match" : null);
  if (validationError) return { error: validationError, fields };

  try {
    await connectDB();

    // "Bob" and "bob" count as the same username (emails are stored lower-case)
    const existing = await User.findOne({ $or: [{ username }, { email }] }).collation({ locale: "en", strength: 2 });
    if (existing) {
      return {
        error: existing.email.toLowerCase() === email ? "This email is already registered" : "This username is already taken",
        fields,
      };
    }

    await User.create({ username, email, password }); // password is hashed in the model
  } catch (error) {
    return { error: getErrorMessage(error), fields };
  }

  // After signing up, go to the login page
  redirect("/login?registered=1");
}
