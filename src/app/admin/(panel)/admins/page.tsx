import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import { getCurrentAdmin } from "@/lib/admin-session";
import { buttonClasses } from "@/components/ui/Button";
import Admin from "@/models/Admin";
import type { AdminListItem } from "@/types/admin";
import AdminsList from "./components/AdminsList";

export const metadata: Metadata = { title: "Admins | Admin | QuizApp" };

// /admin/admins: everyone who can log in to the admin panel
export default async function AdminsPage() {
  const me = await getCurrentAdmin();
  if (!me) redirect("/");

  await connectDB();
  const docs = await Admin.find().sort({ createdAt: 1 }).lean();

  const admins: AdminListItem[] = docs.map((doc) => ({
    id: doc._id.toString(),
    username: doc.username,
    createdAt: doc.createdAt.toISOString(),
    lastLoginAt: doc.lastLoginAt ? doc.lastLoginAt.toISOString() : null,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-ink">Admins</h1>
          <p className="text-sm text-slate-500">Everyone who can log in to the admin panel.</p>
        </div>
        <Link href="/admin/admins/new" className={buttonClasses("primary")}>
          + Add admin
        </Link>
      </div>

      <AdminsList admins={admins} currentAdminId={me.id} />
    </div>
  );
}
