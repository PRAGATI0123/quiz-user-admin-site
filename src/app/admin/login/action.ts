"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import { createAdminSession } from "@/lib/admin-session";
import { getErrorMessage } from "@/lib/errors";
import { findAdminByUsername } from "@/lib/admin-data";
import Admin from "@/models/Admin";
import type { FormState } from "@/types/form";

export async function adminLogin(_prevState: FormState, formData: FormData): Promise<FormState> {
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const fields = { username };

  if (!username || !password) return { error: "Username and password are required", fields };

  try {
    await connectDB();

    // Usernames are unique ignoring case, so "Pragati" and "pragati" log in to the same account
    const admin = await findAdminByUsername(username).select("+password");
    const valid = admin ? await bcrypt.compare(password, admin.password) : false;
    if (!admin || !valid) return { error: "Invalid username or password", fields };

    await Admin.updateOne({ _id: admin._id }, { lastLoginAt: new Date() });
    await createAdminSession(admin._id.toString());
  } catch (error) {
    return { error: getErrorMessage(error), fields };
  }

  redirect("/admin/dashboard");
}
