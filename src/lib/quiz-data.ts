// Server-side loaders for the admin Categories and Questions pages
import { connectDB } from "@/lib/db";
import Category from "@/models/Category";
import Question from "@/models/Question";
import type { CategoryItem, QuestionItem } from "@/types/quiz";

/** All categories (A to Z) with how many questions each has. */
export async function getCategoriesWithCounts(): Promise<CategoryItem[]> {
  await connectDB();
  const [categories, counts] = await Promise.all([
    Category.find().collation({ locale: "en", strength: 2 }).sort({ name: 1 }).lean(),
    Question.aggregate<{ _id: unknown; count: number }>([{ $group: { _id: "$category", count: { $sum: 1 } } }]),
  ]);

  const countById = new Map(counts.map((c) => [String(c._id), c.count]));

  return categories.map((category) => ({
    id: category._id.toString(),
    name: category.name,
    description: category.description ?? "",
    questionCount: countById.get(category._id.toString()) ?? 0,
  }));
}

/**
 * One page of questions (newest first), optionally only from one category.
 * `page` is 1-based and is clamped to the last page if it is too high.
 */
export async function getQuestionsPage(
  categoryNames: Map<string, string>,
  { categoryId, page, pageSize }: { categoryId?: string; page: number; pageSize: number }
): Promise<{ questions: QuestionItem[]; total: number; page: number; totalPages: number }> {
  await connectDB();
  const filter = categoryId ? { category: categoryId } : {};

  const total = await Question.countDocuments(filter);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);

  const questions = await Question.find(filter)
    // _id breaks ties: questions imported together share almost the same createdAt,
    // and without it their order could change between pages
    .sort({ createdAt: -1, _id: -1 })
    .skip((currentPage - 1) * pageSize)
    .limit(pageSize)
    .lean();

  return {
    total,
    totalPages,
    page: currentPage,
    questions: questions.map((question) => ({
    id: question._id.toString(),
    text: question.text,
    options: question.options,
    correctIndex: question.correctIndex,
    categoryId: question.category.toString(),
    categoryName: categoryNames.get(question.category.toString()) ?? "Unknown category",
    })),
  };
}

/** Case-insensitive lookup, so "Science" and "science" count as the same category. */
export function findCategoryByName(name: string) {
  return Category.findOne({ name }).collation({ locale: "en", strength: 2 });
}
