"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import { requireAdminId } from "@/lib/admin-session";
import { getErrorMessage } from "@/lib/errors";
import { findCategoryByName } from "@/lib/quiz-data";
import { validateCategory } from "@/lib/validation";
import Category from "@/models/Category";
import type { FormState } from "@/types/form";

export async function createCategory(_prevState: FormState, formData: FormData): Promise<FormState> {
  await requireAdminId();

  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const fields = { name, description };

  const validationError = validateCategory(name, description);
  if (validationError) return { error: validationError, fields };

  try {
    await connectDB();
    if (await findCategoryByName(name)) return { error: `A category named "${name}" already exists`, fields };
    await Category.create({ name, description });
  } catch (error) {
    return { error: getErrorMessage(error), fields };
  }

  revalidatePath("/admin", "layout");
  // Back to the list, where the new category now appears
  redirect("/admin/categories");
}
