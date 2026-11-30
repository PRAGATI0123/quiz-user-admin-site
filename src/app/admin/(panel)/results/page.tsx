import type { Metadata } from "next";
import { isValidObjectId } from "mongoose";
import { connectDB } from "@/lib/db";
import Pagination from "@/components/ui/Pagination";
import { resolveRange } from "@/lib/date-range";
import { getGamesSummary, getResultsPage } from "@/lib/admin-stats";
import Category from "@/models/Category";
import User from "@/models/User";
import ResultsTable from "../components/ResultsTable";
import ResultsFilters from "./components/ResultsFilters";
import { requireAdmin } from "@/lib/admin-session";

export const metadata: Metadata = { title: "Quiz Results | Admin | QuizApp" };

const PAGE_SIZE = 20;

// /admin/results?user=<id>&category=<id>&range=week&page=2: every game played, with filters.
// The (panel) layout already checks that an admin is logged in.
export default async function QuizResultsPage({
  searchParams,
}: {
  searchParams: Promise<{ user?: string; category?: string; range?: string; page?: string }>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const range = resolveRange(params.range, "all");
  const userId = params.user && isValidObjectId(params.user) ? params.user : undefined;
  const categoryId = params.category && isValidObjectId(params.category) ? params.category : undefined;

  await connectDB();
  const [users, categories, results, summary] = await Promise.all([
    User.find().select({ username: 1 }).collation({ locale: "en", strength: 2 }).sort({ username: 1 }).lean(),
    Category.find().select({ name: 1 }).collation({ locale: "en", strength: 2 }).sort({ name: 1 }).lean(),
    getResultsPage({
      from: range.from,
      userId,
      categoryId,
      page: Number.parseInt(params.page ?? "1", 10) || 1,
      pageSize: PAGE_SIZE,
    }),
    getGamesSummary(range.from),
  ]);

  const firstShown = (results.page - 1) * PAGE_SIZE + 1;
  const lastShown = firstShown + results.rows.length - 1;
  const filtered = Boolean(userId || categoryId);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-extrabold text-ink">Quiz results</h1>
        <p className="text-sm text-slate-500">
          Every game played on QuizApp. {range.label}: {summary.games} {summary.games === 1 ? "game" : "games"} by{" "}
          {summary.players} {summary.players === 1 ? "player" : "players"}, average score {summary.averagePercentage}%.
        </p>
      </div>

      <ResultsFilters
        users={users.map((u) => ({ id: u._id.toString(), username: u.username }))}
        categories={categories.map((c) => ({ id: c._id.toString(), name: c.name }))}
        selected={{ user: userId, category: categoryId, range: range.key }}
      />

      <section className="overflow-hidden rounded-3xl border border-primary-100 bg-white shadow-sm">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-primary-50 px-5 py-4">
          <h2 className="font-bold text-ink">{filtered ? "Filtered games" : "All games"}</h2>
          <p className="text-xs text-slate-500">
            {results.total === 0
              ? "No games"
              : `Showing ${firstShown}–${lastShown} of ${results.total}`}
          </p>
        </div>
        <ResultsTable rows={results.rows} emptyText="No games match these filters." />
      </section>

      <Pagination
        basePath="/admin/results"
        params={{ user: userId, category: categoryId, range: range.key === "all" ? undefined : range.key }}
        page={results.page}
        totalPages={results.totalPages}
      />
    </div>
  );
}
