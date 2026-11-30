import Link from "next/link";
import { getCurrentUser } from "@/lib/session";
import { buttonClasses } from "@/components/ui/Button";

const features = [
  {
    icon: "⚡",
    title: "Quick quizzes",
    text: "Short rounds you can finish in a few minutes.",
    card: "border-primary-100 hover:border-primary-200",
    chip: "bg-primary-100 text-primary-800",
  },
  {
    icon: "📈",
    title: "Track progress",
    text: "See how your scores improve over time.",
    card: "border-accent-100 hover:border-accent-200",
    chip: "bg-accent-100 text-accent-700",
  },
  {
    icon: "👤",
    title: "Your profile",
    text: "Keep your account details up to date.",
    card: "border-primary-100 hover:border-primary-200",
    chip: "bg-primary-100 text-primary-800",
  },
];

const bigButton = "px-7 py-3 text-base";

export default async function HomePage() {
  // Only users matter here; an admin login never changes the public home page
  const user = await getCurrentUser();

  return (
    <div className="flex flex-col items-center py-10 text-center sm:py-16">
      <span className="rounded-full bg-accent-100 px-3 py-1 text-xs font-bold uppercase tracking-wide text-accent-700">
        ✨ Welcome to QuizApp
      </span>

      {/* leading-tight + a separate line for the highlight, so the highlight
          never overlaps the letters on the line above */}
      <h1 className="mt-5 max-w-2xl text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-5xl">
        Test your knowledge,
        <span className="mt-2 block">
          <span className="inline-block rounded-xl bg-primary-100 px-3 py-1 text-primary-700">
            one quiz at a time
          </span>
        </span>
      </h1>

      {user ? (
        <>
          <p className="mt-4 max-w-xl text-lg text-slate-600">
            Welcome back,{" "}
            <span className="font-semibold text-primary-800">
              {user.username}
            </span>
            !
          </p>
          <div className="mt-8">
            <Link href="/quiz" className={buttonClasses("primary", "md", bigButton)}>
              Play a quiz
            </Link>
          </div>
        </>
      ) : (
        <>
          <p className="mt-4 max-w-xl text-lg text-slate-600">
            Create a free account to start taking quizzes and tracking your
            scores.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/signup"
              className={buttonClasses("primary", "md", bigButton)}
            >
              Sign up
            </Link>
            <Link
              href="/login"
              className={buttonClasses("secondary", "md", bigButton)}
            >
              Login
            </Link>
          </div>
        </>
      )}

      <div className="mt-16 grid w-full gap-4 sm:grid-cols-3">
        {features.map((feature) => (
          <div
            key={feature.title}
            className={`rounded-2xl border bg-white p-5 text-left shadow-sm transition-colors ${feature.card}`}
          >
            <span
              className={`grid h-10 w-10 place-items-center rounded-xl text-lg ${feature.chip}`}
            >
              {feature.icon}
            </span>
            <h2 className="mt-3 font-bold text-ink">{feature.title}</h2>
            <p className="mt-1 text-sm text-slate-600">{feature.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
