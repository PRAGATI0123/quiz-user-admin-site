import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import NavLink from "@/components/NavLink";
import Avatar from "@/components/ui/Avatar";
import { buttonClasses } from "@/components/ui/Button";

// Navbar for the user site (home, signup, login, dashboard).
// It only knows about users; an admin login never changes it.
export default async function Navbar() {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-20 border-b border-primary-100 bg-white/80 backdrop-blur">
      <nav className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4">
        <Link
          href="/"
          className="flex items-center gap-2 text-lg font-extrabold text-ink"
        >
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary-700 font-extrabold text-white shadow-md shadow-primary-700/30">
            Q
          </span>
          <span>
            Quiz<span className="text-primary-700">App</span>
          </span>
        </Link>

        <div className="flex items-center gap-1 sm:gap-2">
          {/* On phones the logo is the way home, which saves room for the other links */}
          <NavLink href="/" className={user ? "hidden sm:inline-block" : ""}>
            Home
          </NavLink>

          {user ? (
            <>
              <NavLink href="/quiz">Quiz</NavLink>
              <NavLink href="/dashboard">My Profile</NavLink>
              <Link href="/dashboard" className="ml-1 hidden sm:block" title={`${user.username} · My Profile`}>
                <Avatar name={user.username} size="sm" />
              </Link>
            </>
          ) : (
            <>
              <NavLink href="/login">Login</NavLink>
              <Link href="/signup" className={buttonClasses("primary", "sm")}>
                Sign up
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
