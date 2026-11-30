import type { Metadata } from "next";
import Link from "next/link";
import SettingsSection from "@/components/profile/SettingsSection";
import CategoryForm from "../components/CategoryForm";
import { createCategory } from "./action";
import { requireAdmin } from "@/lib/admin-session";

export const metadata: Metadata = { title: "Add Category | Admin | QuizApp" };

// /admin/categories/new  (the (panel) layout already checks that an admin is logged in)
export default async function NewCategoryPage() {
  await requireAdmin();
  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/categories" className="text-sm font-semibold text-primary-700 hover:text-primary-800">
          &larr; Back to categories
        </Link>
        <h1 className="mt-1 text-3xl font-extrabold text-ink">Add category</h1>
        <p className="text-sm text-slate-500">Group your quiz questions by topic.</p>
      </div>

      <SettingsSection title="New category" description="Give it a short name, like Science, History or Sports.">
        <CategoryForm action={createCategory} submitLabel="Add category" cancelHref="/admin/categories" />
      </SettingsSection>
    </div>
  );
}
