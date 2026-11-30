import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/admin-session";
import EditUsernameForm from "@/components/profile/EditUsernameForm";
import ChangePasswordForm from "@/components/profile/ChangePasswordForm";
import { changePassword, updateUsername } from "./action";

export const metadata: Metadata = { title: "Edit Admin Profile | QuizApp" };

export default async function AdminEditProfilePage() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/");

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/dashboard" className="text-sm font-semibold text-primary-700 hover:text-primary-800">
          &larr; Back to admin dashboard
        </Link>
        <h1 className="mt-1 text-3xl font-extrabold text-ink">Edit admin profile</h1>
        <p className="text-sm text-slate-500">Update your username or password.</p>
      </div>

      <EditUsernameForm currentUsername={admin.username} action={updateUsername} />
      <ChangePasswordForm action={changePassword} />
    </div>
  );
}
