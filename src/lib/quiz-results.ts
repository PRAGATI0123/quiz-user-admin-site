// Server-side helpers for the user quiz: random questions and best scores
import { Types } from "mongoose";
import { connectDB } from "@/lib/db";
import Question from "@/models/Question";
import QuizResult from "@/models/QuizResult";
import type { AttemptSummary, BestScore, PlayQuestion } from "@/types/quiz";

/** `count` random questions from a category in random order, WITHOUT the correct answers. */
export async function getRandomQuestions(categoryId: string, count: number): Promise<PlayQuestion[]> {
  await connectDB();
  const docs = await Question.aggregate<{ _id: Types.ObjectId; text: string; options: string[] }>([
    { $match: { category: new Types.ObjectId(categoryId) } },
    { $sample: { size: count } },
    { $project: { text: 1, options: 1 } }, // correctIndex is deliberately left out
  ]);
  return docs.map((doc) => ({ id: doc._id.toString(), text: doc.text, options: doc.options }));
}

/** The user's best game per category (highest %, then most correct), keyed by category id. */
export async function getBestScores(userId: string): Promise<Map<string, BestScore>> {
  await connectDB();
  const rows = await QuizResult.aggregate<{
    _id: Types.ObjectId;
    score: number;
    total: number;
    percentage: number;
    plays: number;
  }>([
    { $match: { user: new Types.ObjectId(userId) } },
    { $sort: { percentage: -1, score: -1, createdAt: 1 } },
    {
      $group: {
        _id: "$category",
        score: { $first: "$score" },
        total: { $first: "$total" },
        percentage: { $first: "$percentage" },
        plays: { $sum: 1 },
      },
    },
  ]);

  return new Map(
    rows.map((row) => [
      row._id.toString(),
      { score: row.score, total: row.total, percentage: row.percentage, plays: row.plays },
    ])
  );
}

/** The user's best game in one category, or null if they haven't played it yet. */
export async function getBestForCategory(userId: string, categoryId: string): Promise<BestScore | null> {
  const all = await getBestScores(userId);
  return all.get(categoryId) ?? null;
}

/** The user's latest games in one category (newest first). */
export async function getRecentAttempts(userId: string, categoryId: string, limit = 5): Promise<AttemptSummary[]> {
  await connectDB();
  const docs = await QuizResult.find({ user: userId, category: categoryId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .select({ score: 1, total: 1, percentage: 1, timeTakenSeconds: 1, createdAt: 1 })
    .lean();
  return docs.map((doc) => ({
    id: doc._id.toString(),
    score: doc.score,
    total: doc.total,
    percentage: doc.percentage,
    timeTakenSeconds: doc.timeTakenSeconds ?? 0,
    createdAt: doc.createdAt.toISOString(),
  }));
}

/** "9/10 (90%)" */
export function formatScore(score: { score: number; total: number; percentage: number }) {
  return `${score.score}/${score.total} (${score.percentage}%)`;
}
