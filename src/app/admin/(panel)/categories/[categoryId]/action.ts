"use server";

import { isValidObjectId } from "mongoose";
import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/db";
import { requireAdminId } from "@/lib/admin-session";
import { getErrorMessage } from "@/lib/errors";
import { findCategoryByName } from "@/lib/quiz-data";
import { validateCategory } from "@/lib/validation";
import Category from "@/models/Category";
import type { FormState } from "@/types/form";

// The page binds the id: updateCategory.bind(null, categoryId)
export async function updateCategory(
  categoryId: string,
  _prevState: FormState,
  formData: FormData
): Promise<FormState> {
  await requireAdminId();
  if (!isValidObjectId(categoryId)) return { error: "Invalid category id" };

  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const fields = { name, description };

  const validationError = validateCategory(name, description);
  if (validationError) return { error: validationError, fields };

  try {
    await connectDB();
    const category = await Category.findById(categoryId);
    if (!category) return { error: "Category not found (maybe deleted)", fields };

    const sameName = await findCategoryByName(name);
    if (sameName && !sameName._id.equals(category._id)) {
      return { error: `A category named "${name}" already exists`, fields };
    }

    category.name = name;
    category.description = description;
    await category.save();
  } catch (error) {
    return { error: getErrorMessage(error), fields };
  }

  revalidatePath("/admin", "layout");
  return { success: "Category saved", fields };
}
