"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Avatar from "@/components/ui/Avatar";
import LogoutButton from "@/components/LogoutButton";

// Add new admin pages here when they are built
const links = [
  { href: "/admin/dashboard", label: "Dashboard", icon: "🏠" },
  { href: "/admin/users", label: "Users", icon: "👥" },
  { href: "/admin/categories", label: "Categories", icon: "🗂️" },
  { href: "/admin/questions", label: "Questions", icon: "❓" },
  { href: "/admin/results", label: "Results", icon: "📊" },
  { href: "/admin/admins", label: "Admins", icon: "🛡️" },
];

// Left sidebar on desktop, a row of tabs on phones
export default function AdminSidebar({
  adminName,
  logoutAction,
}: {
  adminName: string;
  logoutAction: () => Promise<void>;
}) {
  const pathname = usePathname();

  return (
    <aside className="rounded-3xl border border-primary-100 bg-white p-4 shadow-lg shadow-primary-100/50 md:sticky md:top-24 md:w-60 md:shrink-0">
      <div className="flex items-center gap-3 border-b border-primary-50 pb-4">
        <Avatar name={adminName} size="sm" />
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-ink">{adminName}</p>
          <p className="text-xs font-semibold text-primary-800">Admin panel</p>
        </div>
      </div>

      <nav className="mt-4 grid grid-cols-2 gap-1 md:flex md:flex-col">
        {links.map((link) => {
          const active = pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${
                active
                  ? "bg-primary-700 font-bold text-white shadow-md shadow-primary-700/25"
                  : "font-medium text-slate-600 hover:bg-accent-50 hover:text-primary-800"
              }`}
            >
              <span>{link.icon}</span>
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-4 border-t border-primary-50 pt-4">
        <LogoutButton action={logoutAction} />
      </div>
    </aside>
  );
}
