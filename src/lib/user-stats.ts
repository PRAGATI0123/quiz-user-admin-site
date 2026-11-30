// Server-side queries for the My Profile page: the user's overall quiz totals and game history
import { Types } from "mongoose";
import { connectDB } from "@/lib/db";
import Category from "@/models/Category";
import QuizResult from "@/models/QuizResult";

export interface UserOverview {
  games: number;
  averagePercentage: number;
  bestPercentage: number;
  correct: number; // correct answers across all games
  answered: number; // questions answered (not skipped)
  questions: number; // questions seen
  accuracy: number; // correct / answered, %
  timeSeconds: number;
  categoriesPlayed: number;
  categoriesTotal: number;
}

export interface GameRow {
  id: string;
  categoryName: string;
  score: number;
  total: number;
  percentage: number;
  timeTakenSeconds: number | null; // null for games saved before time was recorded
  createdAt: string;
}

const asUser = (userId: string) => ({ user: new Types.ObjectId(userId) });

/** One page of the user's games, newest first. */
export async function getGamesPage(
  userId: string,
  page: number,
  pageSize: number
): Promise<{ games: GameRow[]; total: number; page: number; totalPages: number }> {
  await connectDB();
  const total = await QuizResult.countDocuments(asUser(userId));
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);

  const docs = await QuizResult.find(asUser(userId))
    .sort({ createdAt: -1, _id: -1 })
    .skip((currentPage - 1) * pageSize)
    .limit(pageSize)
    .select({ category: 1, categoryName: 1, score: 1, total: 1, percentage: 1, timeTakenSeconds: 1, createdAt: 1 })
    .lean();

  // Current category names (older games didn't store the name)
  const categories = await Category.find({ _id: { $in: docs.map((d) => d.category) } })
    .select({ name: 1 })
    .lean();
  const names = new Map(categories.map((c) => [c._id.toString(), c.name]));

  return {
    total,
    totalPages,
    page: currentPage,
    games: docs.map((doc) => ({
      id: doc._id.toString(),
      categoryName: names.get(doc.category.toString()) ?? (doc.categoryName || "Deleted category"),
      score: doc.score,
      total: doc.total,
      percentage: doc.percentage,
      timeTakenSeconds: doc.timeTakenSeconds ?? null,
      createdAt: doc.createdAt.toISOString(),
    })),
  };
}

export async function getUserOverview(userId: string): Promise<UserOverview> {
  await connectDB();
  const [[totals], categoriesTotal] = await Promise.all([
    QuizResult.aggregate<{
      games: number;
      avg: number;
      best: number;
      correct: number;
      questions: number;
      skipped: number;
      time: number;
      categories: unknown[];
    }>([
      { $match: asUser(userId) },
      {
        $group: {
          _id: null,
          games: { $sum: 1 },
          avg: { $avg: "$percentage" },
          best: { $max: "$percentage" },
          correct: { $sum: "$score" },
          questions: { $sum: "$total" },
          skipped: { $sum: { $ifNull: ["$skipped", 0] } },
          time: { $sum: { $ifNull: ["$timeTakenSeconds", 0] } },
          categories: { $addToSet: "$category" },
        },
      },
    ]),
    Category.countDocuments(),
  ]);

  if (!totals) {
    return {
      games: 0,
      averagePercentage: 0,
      bestPercentage: 0,
      correct: 0,
      answered: 0,
      questions: 0,
      accuracy: 0,
      timeSeconds: 0,
      categoriesPlayed: 0,
      categoriesTotal,
    };
  }

  const answered = totals.questions - totals.skipped;
  return {
    games: totals.games,
    averagePercentage: Math.round(totals.avg),
    bestPercentage: totals.best,
    correct: totals.correct,
    answered,
    questions: totals.questions,
    accuracy: answered > 0 ? Math.round((totals.correct / answered) * 100) : 0,
    timeSeconds: totals.time,
    categoriesPlayed: totals.categories.length,
    categoriesTotal,
  };
}
