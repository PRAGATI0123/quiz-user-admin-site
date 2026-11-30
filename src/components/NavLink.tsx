"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function NavLink({
  href,
  children,
  className = "",
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  const pathname = usePathname();
  const active = href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <Link
      href={href}
      className={`whitespace-nowrap rounded-xl px-3 py-2 text-sm font-medium transition-colors ${className} ${
        active
          ? "bg-primary-100 text-primary-800"
          : "text-slate-600 hover:bg-primary-50 hover:text-primary-800"
      }`}
    >
      {children}
    </Link>
  );
}
