// Server-side queries for the admin Dashboard, Quiz Results and User Details pages
import { Types, type PipelineStage } from "mongoose";
import { connectDB } from "@/lib/db";
import type { Bucket, ResolvedRange } from "@/lib/date-range";
import { APP_TIME_ZONE, zonedParts } from "@/lib/timezone";
import QuizResult from "@/models/QuizResult";
import User from "@/models/User";

// ---------- Types ----------

export interface GamesSummary {
  games: number;
  players: number;
  averagePercentage: number;
  questions: number;
  correct: number;
  newUsers: number;
}

export interface TimelinePoint {
  key: string;
  label: string; // short label for the axis
  fullLabel: string; // longer label for the tooltip
  count: number;
}

export interface CategoryStat {
  categoryId: string;
  name: string;
  games: number;
  averagePercentage: number;
}

export interface PlayerStat {
  userId: string;
  username: string;
  games: number;
  averagePercentage: number;
  bestPercentage: number;
}

export interface ResultRow {
  id: string;
  userId: string;
  username: string;
  categoryName: string;
  score: number;
  total: number;
  percentage: number;
  timeTakenSeconds: number | null;
  createdAt: string;
}

export interface UserCategoryStat {
  categoryId: string;
  name: string;
  games: number;
  bestPercentage: number;
  averagePercentage: number;
  lastPlayed: string;
}

// ---------- Helpers ----------

const since = (from: Date | null) => (from ? { createdAt: { $gte: from } } : {});

/** The category's current name, falling back to the name saved with the game. */
const withCategoryName = (localField: string): PipelineStage[] => [
  { $lookup: { from: "categories", localField, foreignField: "_id", as: "cat" } },
  {
    $set: {
      categoryName: { $ifNull: [{ $arrayElemAt: ["$cat.name", 0] }, { $ifNull: ["$categoryName", "Deleted category"] }] },
    },
  },
  { $unset: "cat" },
];

/** Only the username from the user record (never email or password). */
const withUsername = (localField: string): PipelineStage[] => [
  { $lookup: { from: "users", localField, foreignField: "_id", as: "player" } },
  { $set: { username: { $ifNull: [{ $arrayElemAt: ["$player.username", 0] }, "Deleted user"] } } },
  { $unset: "player" },
];

// ---------- Dashboard ----------

export async function getGamesSummary(from: Date | null): Promise<GamesSummary> {
  await connectDB();
  const [[totals], newUsers] = await Promise.all([
    QuizResult.aggregate<{ games: number; players: unknown[]; avg: number; questions: number; correct: number }>([
      { $match: since(from) },
      {
        $group: {
          _id: null,
          games: { $sum: 1 },
          players: { $addToSet: "$user" },
          avg: { $avg: "$percentage" },
          questions: { $sum: "$total" },
          correct: { $sum: "$score" },
        },
      },
    ]),
    User.countDocuments(since(from)),
  ]);

  return {
    games: totals?.games ?? 0,
    players: totals?.players.length ?? 0,
    averagePercentage: totals ? Math.round(totals.avg) : 0,
    questions: totals?.questions ?? 0,
    correct: totals?.correct ?? 0,
    newUsers,
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

// The chart slots are walked as "wall clock" times of the app time zone, stored in a Date's
// UTC fields (so stepping a day/month never depends on the server's own time zone).
const wallLabel = (wall: Date, options: Intl.DateTimeFormatOptions) =>
  wall.toLocaleDateString("en-US", { ...options, timeZone: "UTC" });

function bucketKey(wall: Date, bucket: Bucket) {
  const ym = `${wall.getUTCFullYear()}-${pad(wall.getUTCMonth() + 1)}`;
  if (bucket === "month") return ym;
  if (bucket === "day") return `${ym}-${pad(wall.getUTCDate())}`;
  return `${ym}-${pad(wall.getUTCDate())}T${pad(wall.getUTCHours())}`;
}

function bucketLabels(wall: Date, range: ResolvedRange): { label: string; fullLabel: string } {
  if (range.bucket === "hour") {
    const h = wall.getUTCHours();
    const label = `${h % 12 || 12} ${h < 12 ? "AM" : "PM"}`;
    return { label, fullLabel: `Today, ${label}` };
  }
  if (range.bucket === "day") {
    const fullLabel = wallLabel(wall, { weekday: "short", month: "short", day: "numeric" });
    const label =
      range.key === "week" ? wallLabel(wall, { weekday: "short" }) : wallLabel(wall, { month: "short", day: "numeric" });
    return { label, fullLabel };
  }
  const fullLabel = wallLabel(wall, { month: "long", year: "numeric" });
  const label =
    range.key === "year" ? wallLabel(wall, { month: "short" }) : wallLabel(wall, { month: "short", year: "2-digit" });
  return { label, fullLabel };
}

/** Wall-clock start of the first slot and the (exclusive) end of the period. */
function periodWall(range: ResolvedRange, start: Date): { from: Date; to: Date } {
  const { year: y, month: m, day: d } = zonedParts(start);
  const from = new Date(Date.UTC(y, m, d));
  switch (range.key) {
    case "today":
      return { from, to: new Date(Date.UTC(y, m, d + 1)) };
    case "week":
      return { from, to: new Date(Date.UTC(y, m, d + 7)) };
    case "month":
      return { from, to: new Date(Date.UTC(y, m + 1, 1)) };
    case "year":
      return { from, to: new Date(Date.UTC(y + 1, 0, 1)) };
    default: {
      const now = zonedParts(new Date());
      // from the month of the first activity through the current month
      return { from: new Date(Date.UTC(y, m, 1)), to: new Date(Date.UTC(now.year, now.month + 1, 1)) };
    }
  }
}

/** How many documents were created in each hour / day / month bucket (in the app time zone). */
async function countPerBucket(
  model: typeof QuizResult | typeof User,
  range: ResolvedRange
): Promise<Map<string, number>> {
  const timezone = APP_TIME_ZONE;
  const format = range.bucket === "month" ? "%Y-%m" : range.bucket === "day" ? "%Y-%m-%d" : "%Y-%m-%dT%H";
  const rows = await (model as typeof QuizResult).aggregate<{ _id: string; count: number }>([
    { $match: since(range.from) },
    { $group: { _id: { $dateToString: { format, date: "$createdAt", timezone } }, count: { $sum: 1 } } },
  ]);
  return new Map(rows.map((r) => [r._id, r.count]));
}

/**
 * Games played and new users per hour / day / month, for the two dashboard charts.
 * Both use the same time slots so they line up; empty slots are 0.
 */
export async function getTimelines(range: ResolvedRange): Promise<{ games: TimelinePoint[]; users: TimelinePoint[] }> {
  await connectDB();
  const [gameCounts, userCounts] = await Promise.all([countPerBucket(QuizResult, range), countPerBucket(User, range)]);

  // "All time" starts at the month of the very first game or sign-up
  let start = range.from;
  if (!start) {
    const [firstGame, firstUser] = await Promise.all([
      QuizResult.findOne().sort({ createdAt: 1 }).select({ createdAt: 1 }).lean(),
      User.findOne().sort({ createdAt: 1 }).select({ createdAt: 1 }).lean(),
    ]);
    const firsts = [firstGame?.createdAt, firstUser?.createdAt].filter((d): d is Date => Boolean(d));
    if (firsts.length === 0) return { games: [], users: [] };
    start = new Date(Math.min(...firsts.map((d) => d.getTime())));
  }

  // Cover the WHOLE period (e.g. Mon-Sun, every day of the month), with future slots empty,
  // so the charts always have the same shape. "All time" runs through the current month.
  const { from, to } = periodWall(range, start);

  const games: TimelinePoint[] = [];
  const users: TimelinePoint[] = [];
  const cursor = new Date(from);
  while (cursor < to && games.length < 400) {
    const key = bucketKey(cursor, range.bucket);
    const labels = bucketLabels(cursor, range);
    games.push({ key, ...labels, count: gameCounts.get(key) ?? 0 });
    users.push({ key, ...labels, count: userCounts.get(key) ?? 0 });
    if (range.bucket === "hour") cursor.setUTCHours(cursor.getUTCHours() + 1);
    else if (range.bucket === "day") cursor.setUTCDate(cursor.getUTCDate() + 1);
    else cursor.setUTCMonth(cursor.getUTCMonth() + 1);
  }
  return { games, users };
}

/** Most played categories in the period. */
export async function getPopularCategories(from: Date | null, limit = 6): Promise<CategoryStat[]> {
  await connectDB();
  const rows = await QuizResult.aggregate<{ _id: Types.ObjectId; games: number; avg: number; categoryName: string }>([
    { $match: since(from) },
    { $sort: { createdAt: -1 } },
    { $group: { _id: "$category", games: { $sum: 1 }, avg: { $avg: "$percentage" }, categoryName: { $first: "$categoryName" } } },
    { $sort: { games: -1, avg: -1 } },
    { $limit: limit },
    ...withCategoryName("_id"),
  ]);
  return rows.map((r) => ({
    categoryId: r._id.toString(),
    name: r.categoryName,
    games: r.games,
    averagePercentage: Math.round(r.avg),
  }));
}

/** Best players in the period: highest best score, then highest average, then most games. */
export async function getTopPlayers(from: Date | null, limit = 5): Promise<PlayerStat[]> {
  await connectDB();
  const rows = await QuizResult.aggregate<{ _id: Types.ObjectId; games: number; avg: number; best: number; username: string }>([
    { $match: since(from) },
    { $group: { _id: "$user", games: { $sum: 1 }, avg: { $avg: "$percentage" }, best: { $max: "$percentage" } } },
    ...withUsername("_id"),
    { $match: { username: { $ne: "Deleted user" } } },
    { $sort: { best: -1, avg: -1, games: -1 } },
    { $limit: limit },
  ]);
  return rows.map((r) => ({
    userId: r._id.toString(),
    username: r.username,
    games: r.games,
    averagePercentage: Math.round(r.avg),
    bestPercentage: r.best,
  }));
}

export interface CategoryTopPlayers {
  categoryId: string;
  name: string;
  players: PlayerStat[];
}

/** The top players of each category in the period (best score, then average, then games). */
export async function getTopPlayersByCategory(from: Date | null, perCategory = 3): Promise<CategoryTopPlayers[]> {
  await connectDB();
  const rows = await QuizResult.aggregate<{
    _id: Types.ObjectId;
    categoryName: string;
    players: { userId: Types.ObjectId; username: string; games: number; avg: number; best: number }[];
  }>([
    { $match: since(from) },
    { $sort: { createdAt: -1 } },
    {
      $group: {
        _id: { category: "$category", user: "$user" },
        games: { $sum: 1 },
        avg: { $avg: "$percentage" },
        best: { $max: "$percentage" },
        categoryName: { $first: "$categoryName" },
      },
    },
    ...withUsername("_id.user"),
    { $match: { username: { $ne: "Deleted user" } } },
    { $sort: { best: -1, avg: -1, games: -1 } },
    {
      $group: {
        _id: "$_id.category",
        categoryName: { $first: "$categoryName" },
        players: { $push: { userId: "$_id.user", username: "$username", games: "$games", avg: "$avg", best: "$best" } },
      },
    },
    { $set: { players: { $slice: ["$players", perCategory] } } },
    ...withCategoryName("_id"),
    { $sort: { categoryName: 1 } },
  ]);

  return rows.map((row) => ({
    categoryId: row._id.toString(),
    name: row.categoryName,
    players: row.players.map((p) => ({
      userId: p.userId.toString(),
      username: p.username,
      games: p.games,
      averagePercentage: Math.round(p.avg),
      bestPercentage: p.best,
    })),
  }));
}

// ---------- Quiz results (all games) ----------

export async function getResultsPage({
  from,
  userId,
  categoryId,
  page,
  pageSize,
}: {
  from: Date | null;
  userId?: string;
  categoryId?: string;
  page: number;
  pageSize: number;
}): Promise<{ rows: ResultRow[]; total: number; page: number; totalPages: number }> {
  await connectDB();
  const filter: Record<string, unknown> = { ...since(from) };
  if (userId) filter.user = new Types.ObjectId(userId);
  if (categoryId) filter.category = new Types.ObjectId(categoryId);

  const total = await QuizResult.countDocuments(filter);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);

  const docs = await QuizResult.aggregate<{
    _id: Types.ObjectId;
    user: Types.ObjectId;
    username: string;
    categoryName: string;
    score: number;
    total: number;
    percentage: number;
    timeTakenSeconds?: number | null;
    createdAt: Date;
  }>([
    { $match: filter },
    { $sort: { createdAt: -1, _id: -1 } },
    { $skip: (currentPage - 1) * pageSize },
    { $limit: pageSize },
    { $project: { user: 1, category: 1, categoryName: 1, score: 1, total: 1, percentage: 1, timeTakenSeconds: 1, createdAt: 1 } },
    ...withUsername("user"),
    ...withCategoryName("category"),
  ]);

  return {
    total,
    totalPages,
    page: currentPage,
    rows: docs.map((d) => ({
      id: d._id.toString(),
      userId: d.user.toString(),
      username: d.username,
      categoryName: d.categoryName,
      score: d.score,
      total: d.total,
      percentage: d.percentage,
      timeTakenSeconds: d.timeTakenSeconds ?? null,
      createdAt: d.createdAt.toISOString(),
    })),
  };
}

// ---------- User details ----------

/** One user's results per category, most played first. */
export async function getUserCategoryStats(userId: string): Promise<UserCategoryStat[]> {
  await connectDB();
  const rows = await QuizResult.aggregate<{
    _id: Types.ObjectId;
    games: number;
    best: number;
    avg: number;
    last: Date;
    categoryName: string;
  }>([
    { $match: { user: new Types.ObjectId(userId) } },
    { $sort: { createdAt: -1 } },
    {
      $group: {
        _id: "$category",
        games: { $sum: 1 },
        best: { $max: "$percentage" },
        avg: { $avg: "$percentage" },
        last: { $max: "$createdAt" },
        categoryName: { $first: "$categoryName" },
      },
    },
    { $sort: { games: -1, best: -1 } },
    ...withCategoryName("_id"),
  ]);
  return rows.map((r) => ({
    categoryId: r._id.toString(),
    name: r.categoryName,
    games: r.games,
    bestPercentage: r.best,
    averagePercentage: Math.round(r.avg),
    lastPlayed: r.last.toISOString(),
  }));
}
