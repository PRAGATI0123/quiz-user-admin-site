import Link from "next/link";

type Counts = { userCount: number; categoryCount: number; questionCount: number; gameCount: number };

// All-time totals (not affected by the period filter)
export default function StatsCards({ userCount, categoryCount, questionCount, gameCount }: Counts) {
  const stats = [
    {
      label: "Games played",
      value: gameCount,
      icon: "🎮",
      href: "/admin/results",
      colors: "bg-primary-700 shadow-primary-700/25",
    },
    { label: "Users", value: userCount, icon: "👥", href: "/admin/users", colors: "bg-primary-500 shadow-primary-500/25" },
    {
      label: "Categories",
      value: categoryCount,
      icon: "🗂️",
      href: "/admin/categories",
      colors: "bg-accent-700 shadow-accent-700/25",
    },
    {
      label: "Questions",
      value: questionCount,
      icon: "❓",
      href: "/admin/questions",
      colors: "bg-accent-500 shadow-accent-500/25",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {stats.map((stat) => (
        <Link
          key={stat.label}
          href={stat.href}
          className={`block rounded-2xl p-4 text-white shadow-md transition-transform hover:-translate-y-0.5 ${stat.colors}`}
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-white/85">{stat.label}</span>
            <span className="text-xl">{stat.icon}</span>
          </div>
          <p className="mt-2 text-3xl font-extrabold">{stat.value.toLocaleString("en-US")}</p>
          <p className="text-xs text-white/70">all time</p>
        </Link>
      ))}
    </div>
  );
}
