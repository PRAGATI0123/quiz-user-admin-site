import Link from "next/link";
import ConfirmDeleteButton from "@/components/ui/ConfirmDeleteButton";
import type { CategoryItem } from "@/types/quiz";
import { deleteCategory } from "../action";

const smallLink =
  "rounded-lg bg-primary-50 px-3 py-1.5 text-xs font-bold text-primary-700 transition-colors hover:bg-primary-700 hover:text-white";

export default function CategoryList({ categories }: { categories: CategoryItem[] }) {
  if (categories.length === 0) {
    return (
      <div className="rounded-3xl border-2 border-dashed border-primary-200 bg-primary-50/60 p-10 text-center">
        <span className="text-3xl">🗂️</span>
        <p className="mt-2 font-bold text-primary-900">No categories yet</p>
        <p className="text-sm text-slate-500">
          Use &ldquo;+ Add category&rdquo; to create your first one, then add questions to it.
        </p>
      </div>
    );
  }

  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {categories.map((category) => (
        <li
          key={category.id}
          className="flex flex-col rounded-2xl border border-primary-100 bg-white p-5 shadow-sm shadow-primary-100"
        >
          <div className="flex items-start justify-between gap-3">
            <h3 className="min-w-0 truncate text-lg font-bold text-ink">{category.name}</h3>
            <span className="shrink-0 rounded-full bg-accent-100 px-2.5 py-0.5 text-xs font-bold text-accent-700">
              {category.questionCount} {category.questionCount === 1 ? "question" : "questions"}
            </span>
          </div>
          <p className="mt-1 flex-1 text-sm text-slate-500">{category.description || "No description"}</p>

          <div className="mt-4 flex flex-wrap items-start gap-2">
            <Link href={`/admin/questions?category=${category.id}`} className={smallLink}>
              View questions
            </Link>
            <Link href={`/admin/questions/new?category=${category.id}`} className={smallLink}>
              + Add question
            </Link>
            <Link href={`/admin/categories/${category.id}`} className={smallLink}>
              Edit
            </Link>
            <ConfirmDeleteButton
              action={deleteCategory.bind(null, category.id)}
              confirmMessage={
                category.questionCount > 0
                  ? `Delete "${category.name}" and its ${category.questionCount} question(s)? This can't be undone.`
                  : `Delete the category "${category.name}"?`
              }
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
