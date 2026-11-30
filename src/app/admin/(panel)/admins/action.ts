"use server";

import { isValidObjectId } from "mongoose";
import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/db";
import { requireAdminId } from "@/lib/admin-session";
import { getErrorMessage } from "@/lib/errors";
import Admin from "@/models/Admin";
import type { FormState } from "@/types/form";

/** Delete another admin. An admin can't delete their own account. */
export async function deleteAdmin(adminId: string): Promise<FormState> {
  const currentAdminId = await requireAdminId();

  if (!isValidObjectId(adminId)) return { error: "Invalid admin id" };
  if (adminId === currentAdminId) return { error: "You can't delete your own account" };

  try {
    await connectDB();
    if ((await Admin.countDocuments()) <= 1) return { error: "You can't delete the last admin" };
    const deleted = await Admin.findByIdAndDelete(adminId);
    if (!deleted) return { error: "Admin not found (maybe already deleted)" };
  } catch (error) {
    return { error: getErrorMessage(error) };
  }

  revalidatePath("/admin/admins");
  return { success: "Admin deleted" };
}
