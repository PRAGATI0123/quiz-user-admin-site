import type { Metadata } from "next";
import Link from "next/link";
import { buttonClasses } from "@/components/ui/Button";
import { getCategoriesWithCounts } from "@/lib/quiz-data";
import CategoryList from "./components/CategoryList";
import { requireAdmin } from "@/lib/admin-session";

export const metadata: Metadata = { title: "Categories | Admin | QuizApp" };

// The (panel) layout already checks that an admin is logged in
export default async function AdminCategoriesPage() {
  await requireAdmin();
  const categories = await getCategoriesWithCounts();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-ink">Categories</h1>
          <p className="text-sm text-slate-500">
            Group your quiz questions by topic. {categories.length}{" "}
            {categories.length === 1 ? "category" : "categories"}.
          </p>
        </div>
        <Link href="/admin/categories/new" className={buttonClasses("primary")}>
          + Add category
        </Link>
      </div>

      <CategoryList categories={categories} />
    </div>
  );
}
