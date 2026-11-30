import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { isValidObjectId } from "mongoose";
import { connectDB } from "@/lib/db";
import { getCurrentAdmin } from "@/lib/admin-session";
import { formatDate, formatDateTime } from "@/lib/format";
import Avatar from "@/components/ui/Avatar";
import EditUsernameForm from "@/components/profile/EditUsernameForm";
import Admin from "@/models/Admin";
import ResetPasswordForm from "./components/ResetPasswordForm";
import { resetAdminPassword, updateAdminUsername } from "./action";

export const metadata: Metadata = { title: "Edit Admin | Admin | QuizApp" };

// /admin/admins/<id>: edit another admin's username or password
export default async function EditAdminPage({ params }: { params: Promise<{ adminId: string }> }) {
  const { adminId } = await params;

  const me = await getCurrentAdmin();
  if (!me) redirect("/");
  if (adminId === me.id) redirect("/admin/dashboard/edit-profile"); // your own account
  if (!isValidObjectId(adminId)) notFound();

  await connectDB();
  const admin = await Admin.findById(adminId).lean();
  if (!admin) notFound();

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/admins" className="text-sm font-semibold text-primary-700 hover:text-primary-800">
          &larr; Back to admins
        </Link>
        <h1 className="mt-1 text-3xl font-extrabold text-ink">Edit admin</h1>
        <p className="text-sm text-slate-500">Change another admin&apos;s username or set a new password for them.</p>
      </div>

      <section className="flex flex-wrap items-center gap-4 rounded-2xl border border-primary-100 bg-white p-5 shadow-sm">
        <Avatar name={admin.username} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="font-bold text-ink">{admin.username}</p>
          <p className="text-xs text-slate-500">
            Admin since {formatDate(admin.createdAt.toISOString())} · Last login{" "}
            {formatDateTime(admin.lastLoginAt ? admin.lastLoginAt.toISOString() : null)}
          </p>
          <p className="font-mono text-[11px] text-slate-400">ID: {adminId}</p>
        </div>
      </section>

      <EditUsernameForm
        currentUsername={admin.username}
        action={updateAdminUsername.bind(null, adminId)}
        description="The name this admin logs in with. It must be unique."
      />
      <ResetPasswordForm action={resetAdminPassword.bind(null, adminId)} username={admin.username} />
    </div>
  );
}
