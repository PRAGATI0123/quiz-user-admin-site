import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import LogoutButton from "@/components/LogoutButton";
import { buttonClasses } from "@/components/ui/Button";
import { getGamesPage, getUserOverview } from "@/lib/user-stats";
import ProfileCard from "./components/ProfileCard";
import StatsOverview from "@/components/StatsOverview";
import GamesTable from "./components/GamesTable";
import { logout } from "./action";

export const metadata: Metadata = { title: "My Profile | QuizApp" };

const GAMES_PER_PAGE = 10;

// /dashboard?page=<n> ("My Profile"): your quiz stats, all your games, and your profile.
// The top 10 scores of all players are on the results page after each quiz.
export default async function MyProfilePage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { page } = await searchParams;
  const [overview, history] = await Promise.all([
    getUserOverview(user.id),
    getGamesPage(user.id, Number.parseInt(page ?? "1", 10) || 1, GAMES_PER_PAGE),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-ink">My Profile</h1>
          <p className="text-sm text-slate-500">
            Hi <span className="font-semibold text-primary-800">{user.username}</span>, here&apos;s how you&apos;re
            doing.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/quiz" className={buttonClasses("primary")}>
            Play a quiz
          </Link>
          <LogoutButton action={logout} />
        </div>
      </div>

      {overview.games === 0 ? (
        <section className="rounded-3xl border-2 border-dashed border-primary-200 bg-primary-50/60 p-10 text-center">
          <p className="text-4xl">📊</p>
          <h2 className="mt-2 text-xl font-bold text-ink">No games yet</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
            Play your first quiz and your stats and games will show up here.
          </p>
          <Link href="/quiz" className={buttonClasses("primary", "md", "mt-5")}>
            Play your first quiz
          </Link>
        </section>
      ) : (
        <>
          <StatsOverview stats={overview} />
          <GamesTable games={history.games} total={history.total} page={history.page} totalPages={history.totalPages} />
        </>
      )}

      <ProfileCard user={user} />
    </div>
  );
}
