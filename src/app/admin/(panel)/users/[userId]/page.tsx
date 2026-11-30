import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isValidObjectId } from "mongoose";
import { connectDB } from "@/lib/db";
import Avatar from "@/components/ui/Avatar";
import ConfirmDeleteButton from "@/components/ui/ConfirmDeleteButton";
import Pagination from "@/components/ui/Pagination";
import StatsOverview from "@/components/StatsOverview";
import { formatDate, formatDateTime } from "@/lib/format";
import { getUserOverview } from "@/lib/user-stats";
import { getResultsPage, getUserCategoryStats } from "@/lib/admin-stats";
import User from "@/models/User";
import ResultsTable from "../../components/ResultsTable";
import UserCategoryTable from "./components/UserCategoryTable";
import { deleteUserFromDetails } from "./action";
import { requireAdmin } from "@/lib/admin-session";

export const metadata: Metadata = { title: "User Details | Admin | QuizApp" };

const GAMES_PER_PAGE = 10;

// /admin/users/<userId>?page=2: one user's profile, stats, per-category results and games
export default async function UserDetailsPage({
  params,
  searchParams,
}: {
  params: Promise<{ userId: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  await requireAdmin();
  const [{ userId }, { page }] = await Promise.all([params, searchParams]);
  if (!isValidObjectId(userId)) notFound();

  await connectDB();
  const user = await User.findById(userId).select({ username: 1, email: 1, createdAt: 1, lastLoginAt: 1 }).lean();
  if (!user) notFound();

  const [overview, categories, games] = await Promise.all([
    getUserOverview(userId),
    getUserCategoryStats(userId),
    getResultsPage({ from: null, userId, page: Number.parseInt(page ?? "1", 10) || 1, pageSize: GAMES_PER_PAGE }),
  ]);

  return (
    <div className="space-y-6">
      <Link href="/admin/users" className="text-sm font-semibold text-primary-700 hover:text-primary-800">
        &larr; Back to users
      </Link>

      {/* Profile */}
      <section className="flex flex-wrap items-center gap-5 rounded-3xl border border-primary-100 bg-white p-6 shadow-sm">
        <Avatar name={user.username} size="lg" />
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-2xl font-extrabold text-ink">{user.username}</h1>
          <p className="truncate text-sm text-slate-500">{user.email}</p>
          <p className="mt-1 text-xs text-slate-400">
            Joined {formatDate(user.createdAt.toISOString())} · Last login{" "}
            {formatDateTime(user.lastLoginAt ? user.lastLoginAt.toISOString() : null)}
          </p>
        </div>
        <div className="flex flex-wrap items-start gap-2">
          <Link
            href={`/admin/results?user=${userId}`}
            className="rounded-lg bg-primary-50 px-3 py-1.5 text-xs font-bold text-primary-700 transition-colors hover:bg-primary-700 hover:text-white"
          >
            View in Quiz results
          </Link>
          <ConfirmDeleteButton
            action={deleteUserFromDetails.bind(null, userId)}
            confirmMessage={`Delete user "${user.username}" and all their scores? This can't be undone.`}
            label="Delete user"
          />
        </div>
      </section>

      {overview.games === 0 ? (
        <p className="rounded-3xl border-2 border-dashed border-primary-200 bg-primary-50/60 p-8 text-center text-sm text-slate-500">
          {user.username} hasn&apos;t played any quizzes yet.
        </p>
      ) : (
        <>
          <StatsOverview stats={overview} />
          <UserCategoryTable rows={categories} />

          <section className="overflow-hidden rounded-3xl border border-primary-100 bg-white shadow-sm" id="games">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-primary-50 px-5 py-4">
              <h2 className="font-bold text-ink">All games</h2>
              <p className="text-xs text-slate-500">
                {games.total} {games.total === 1 ? "game" : "games"} · page {games.page} of {games.totalPages}
              </p>
            </div>
            <ResultsTable rows={games.rows} showPlayer={false} />
          </section>
          <Pagination basePath={`/admin/users/${userId}`} page={games.page} totalPages={games.totalPages} anchor="games" />
        </>
      )}
    </div>
  );
}
