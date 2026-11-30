"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import { createSession } from "@/lib/session";
import { getErrorMessage } from "@/lib/errors";
import { validateEmail } from "@/lib/validation";
import User from "@/models/User";
import type { FormState } from "@/types/form";

export async function login(_prevState: FormState, formData: FormData): Promise<FormState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const fields = { email };

  const validationError = validateEmail(email) ?? (password ? null : "Password is required");
  if (validationError) return { error: validationError, fields };

  try {
    await connectDB();

    const user = await User.findOne({ email }).select("+password");
    const valid = user ? await bcrypt.compare(password, user.password) : false;
    if (!user || !valid) return { error: "Invalid email or password", fields };

    await User.updateOne({ _id: user._id }, { lastLoginAt: new Date() });
    await createSession(user._id.toString());
  } catch (error) {
    return { error: getErrorMessage(error), fields };
  }

  // redirect() throws, so it must stay outside the try/catch
  redirect("/dashboard");
}
