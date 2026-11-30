import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import { getCurrentAdmin } from "@/lib/admin-session";
import { resolveRange } from "@/lib/date-range";
import {
  getGamesSummary,
  getPopularCategories,
  getResultsPage,
  getTimelines,
  getTopPlayers,
  getTopPlayersByCategory,
} from "@/lib/admin-stats";
import User from "@/models/User";
import Category from "@/models/Category";
import Question from "@/models/Question";
import QuizResult from "@/models/QuizResult";
import ResultsTable from "../components/ResultsTable";
import AdminProfileCard from "./components/AdminProfileCard";
import StatsCards from "./components/StatsCards";
import RangeFilter from "./components/RangeFilter";
import PeriodStats from "./components/PeriodStats";
import TimelineChart from "./components/TimelineChart";
import PopularCategories from "./components/PopularCategories";
import TopPlayers from "./components/TopPlayers";
import TopPlayersByCategory from "./components/TopPlayersByCategory";

export const metadata: Metadata = { title: "Admin Dashboard | QuizApp" };

// /admin/dashboard?range=today|week|month|year|all (default: this month).
// The period filter controls everything below it; the totals above it are all-time.
export default async function AdminDashboardPage({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/");

  const range = resolveRange((await searchParams).range, "month");

  await connectDB();
  const [userCount, categoryCount, questionCount, gameCount, summary, timelines, categories, players, categoryPlayers, recent] =
    await Promise.all([
      User.countDocuments(),
      Category.countDocuments(),
      Question.countDocuments(),
      QuizResult.countDocuments(),
      getGamesSummary(range.from),
      getTimelines(range),
      getPopularCategories(range.from),
      getTopPlayers(range.from),
      getTopPlayersByCategory(range.from),
      getResultsPage({ from: range.from, page: 1, pageSize: 8 }),
    ]);

  const chartPeriod =
    range.bucket === "hour" ? "Today, by hour" : range.bucket === "day" ? `${range.label}, by day` : `${range.label}, by month`;

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-3xl font-extrabold text-ink">Admin Dashboard</h1>
          <span className="rounded-full bg-primary-100 px-2.5 py-0.5 text-xs font-bold text-primary-800">Admin</span>
        </div>
        <p className="text-sm text-slate-500">
          Hi <span className="font-semibold text-primary-800">{admin.username}</span>, here is an overview of QuizApp.
        </p>
      </div>

      {/* All-time totals */}
      <StatsCards userCount={userCount} categoryCount={categoryCount} questionCount={questionCount} gameCount={gameCount} />

      {/* Everything below follows the selected period */}
      <section className="space-y-4 border-t border-primary-100 pt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-extrabold text-ink">Activity · {range.label}</h2>
          <RangeFilter current={range.key} />
        </div>

        <PeriodStats summary={summary} />

        <TimelineChart
          title="Games played & new users"
          periodLabel={chartPeriod}
          series={[
            { label: "Games played", unit: { one: "game", many: "games" }, color: "blue", points: timelines.games },
            { label: "New users", unit: { one: "new user", many: "new users" }, color: "grey", points: timelines.users },
          ]}
        />

        <div className="grid gap-4 lg:grid-cols-2">
          <TopPlayers rows={players} />
          <PopularCategories rows={categories} />
        </div>

        <TopPlayersByCategory rows={categoryPlayers} />

        <section className="overflow-hidden rounded-3xl border border-primary-100 bg-white shadow-sm">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-primary-50 px-5 py-4">
            <h2 className="font-bold text-ink">Latest games</h2>
            <Link
              href={range.key === "all" ? "/admin/results" : `/admin/results?range=${range.key}`}
              className="text-sm font-semibold text-primary-700 hover:text-primary-800"
            >
              View all {recent.total} →
            </Link>
          </div>
          <ResultsTable rows={recent.rows} emptyText="No games in this period." />
        </section>
      </section>

      <AdminProfileCard admin={admin} />
    </div>
  );
}
