import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isValidObjectId } from "mongoose";
import { connectDB } from "@/lib/db";
import SettingsSection from "@/components/profile/SettingsSection";
import Category from "@/models/Category";
import Question from "@/models/Question";
import CategoryForm from "../components/CategoryForm";
import { updateCategory } from "./action";
import { requireAdmin } from "@/lib/admin-session";

export const metadata: Metadata = { title: "Edit Category | Admin | QuizApp" };

// /admin/categories/<id>: rename a category or change its description
export default async function EditCategoryPage({ params }: { params: Promise<{ categoryId: string }> }) {
  await requireAdmin();
  const { categoryId } = await params;
  if (!isValidObjectId(categoryId)) notFound();

  await connectDB();
  const [category, questionCount] = await Promise.all([
    Category.findById(categoryId).lean(),
    Question.countDocuments({ category: categoryId }),
  ]);
  if (!category) notFound();

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/categories" className="text-sm font-semibold text-primary-700 hover:text-primary-800">
          &larr; Back to categories
        </Link>
        <h1 className="mt-1 text-3xl font-extrabold text-ink">Edit category</h1>
        <p className="text-sm text-slate-500">
          {questionCount} {questionCount === 1 ? "question is" : "questions are"} in this category.{" "}
          <Link
            href={`/admin/questions?category=${categoryId}`}
            className="font-semibold text-primary-700 hover:text-primary-800"
          >
            View them
          </Link>
        </p>
      </div>

      <SettingsSection title="Category details" description="The name and description admins see.">
        <CategoryForm
          action={updateCategory.bind(null, categoryId)}
          initialName={category.name}
          initialDescription={category.description ?? ""}
          submitLabel="Save category"
        />
      </SettingsSection>
    </div>
  );
}
