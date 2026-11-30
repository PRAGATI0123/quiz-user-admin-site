// Server-side queries for scores across ALL players: the top-10 leaderboard
// and the top scorer of each category (shown with the player's name).
import type { PipelineStage, Types } from "mongoose";
import { connectDB } from "@/lib/db";
import QuizResult from "@/models/QuizResult";

export interface TopScore {
  username: string;
  userId: string;
  score: number;
  total: number;
  percentage: number;
  timeTakenSeconds: number | null; // null for games saved before time was recorded
  createdAt: string;
}

export interface LeaderboardEntry extends TopScore {
  rank: number;
  resultId: string;
  categoryName: string;
}

// Games saved before time was recorded count as the slowest when breaking ties
const WITH_SORT_TIME: PipelineStage = {
  $set: { sortTime: { $ifNull: ["$timeTakenSeconds", Number.MAX_SAFE_INTEGER] } },
};

// "Better" = higher %, then more correct answers, then faster, then whoever got it first
const BEST_FIRST: PipelineStage.Sort = {
  $sort: { percentage: -1, score: -1, sortTime: 1, createdAt: 1 },
};

// The category's current name (falls back to the name saved with the game, if any)
const WITH_CATEGORY_NAME = (categoryField: string): PipelineStage[] => [
  { $lookup: { from: "categories", localField: categoryField, foreignField: "_id", as: "cat" } },
  { $set: { categoryName: { $ifNull: [{ $arrayElemAt: ["$cat.name", 0] }, "$categoryName"] } } },
  { $unset: "cat" },
];

// Adds the player's username and nothing else from the user record.
// (Results of deleted users are deleted too, but $unwind also skips any leftovers.)
const WITH_USERNAME: PipelineStage[] = [
  { $lookup: { from: "users", localField: "user", foreignField: "_id", as: "player" } },
  { $unwind: "$player" },
  { $set: { username: "$player.username" } },
  { $unset: "player" },
];

type Row = {
  _id: unknown;
  resultId: Types.ObjectId;
  user: Types.ObjectId;
  username: string;
  categoryName: string | null;
  score: number;
  total: number;
  percentage: number;
  timeTakenSeconds: number | null;
  createdAt: Date;
};

const toTopScore = (row: Row): TopScore => ({
  username: row.username,
  userId: row.user.toString(),
  score: row.score,
  total: row.total,
  percentage: row.percentage,
  timeTakenSeconds: row.timeTakenSeconds ?? null,
  createdAt: row.createdAt.toISOString(),
});

const FIRST_OF_GROUP = {
  resultId: { $first: "$_id" },
  user: { $first: "$user" },
  categoryName: { $first: "$categoryName" },
  score: { $first: "$score" },
  total: { $first: "$total" },
  percentage: { $first: "$percentage" },
  timeTakenSeconds: { $first: "$timeTakenSeconds" },
  sortTime: { $first: "$sortTime" },
  createdAt: { $first: "$createdAt" },
};

/**
 * The 10 best scores across all players. Each player appears at most once per
 * category (with their best game there), so one person can't fill the whole board.
 */
export async function getLeaderboard(limit = 10): Promise<LeaderboardEntry[]> {
  await connectDB();
  const rows = await QuizResult.aggregate<Row>([
    WITH_SORT_TIME,
    BEST_FIRST,
    { $group: { _id: { user: "$user", category: "$category" }, ...FIRST_OF_GROUP } },
    BEST_FIRST,
    ...WITH_USERNAME,
    { $limit: limit },
    ...WITH_CATEGORY_NAME("_id.category"),
  ]);

  return rows.map((row, i) => ({
    ...toTopScore(row),
    rank: i + 1,
    resultId: row.resultId.toString(),
    categoryName: row.categoryName || "Quiz",
  }));
}

/** The best score ever in each category, by any player, keyed by category id. */
export async function getTopScoreByCategory(): Promise<Map<string, TopScore>> {
  await connectDB();
  const rows = await QuizResult.aggregate<Row & { _id: Types.ObjectId }>([
    WITH_SORT_TIME,
    BEST_FIRST,
    ...WITH_USERNAME,
    { $group: { _id: "$category", ...FIRST_OF_GROUP, username: { $first: "$username" } } },
  ]);
  return new Map(rows.map((row) => [row._id.toString(), toTopScore(row)]));
}
