import Link from "next/link";
import Avatar from "@/components/ui/Avatar";
import { buttonClasses } from "@/components/ui/Button";
import { formatLongDate } from "@/lib/format";
import type { PublicUser } from "@/types/user";

export default function ProfileCard({ user }: { user: PublicUser }) {
  const joined = formatLongDate(user.createdAt);

  const details = [
    {
      label: "Username",
      value: user.username,
      tile: "bg-primary-50 text-primary-700",
    },
    { label: "Email", value: user.email, tile: "bg-accent-50 text-accent-700" },
    {
      label: "Member since",
      value: joined,
      tile: "bg-accent-50 text-accent-700",
    },
  ];

  return (
    <section className="overflow-hidden rounded-3xl border border-primary-100 bg-white shadow-lg shadow-primary-100/60">
      <div className="h-2 bg-linear-to-r from-primary-500 to-accent-300" />
      <div className="flex flex-col gap-6 p-6 sm:flex-row sm:items-center">
        <Avatar name={user.username} size="lg" />

        <div className="min-w-0 flex-1">
          <h2 className="text-xs font-bold uppercase tracking-wider text-primary-700">
            Your profile
          </h2>
          <dl className="mt-3 grid gap-3 sm:grid-cols-3">
            {details.map((item) => (
              <div
                key={item.label}
                className={`min-w-0 rounded-xl px-3 py-2 ${item.tile}`}
              >
                <dt className="text-xs font-semibold">{item.label}</dt>
                <dd className="truncate text-sm font-bold text-ink">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <Link
          href="/dashboard/edit-profile"
          className={buttonClasses(
            "secondary",
            "md",
            "self-start sm:self-center",
          )}
        >
          Edit profile
        </Link>
      </div>
    </section>
  );
}
