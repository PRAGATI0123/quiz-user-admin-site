import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import LogoutButton from "@/components/LogoutButton";
import EditUsernameForm from "@/components/profile/EditUsernameForm";
import ChangePasswordForm from "@/components/profile/ChangePasswordForm";
import EditEmailForm from "./components/EditEmailForm";
import { changePassword, logout, updateUsername } from "./action";

export const metadata: Metadata = { title: "Edit Profile | QuizApp" };

export default async function EditProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/dashboard"
            className="text-sm font-semibold text-primary-700 hover:text-primary-800"
          >
            &larr; Back to My Profile
          </Link>
          <h1 className="mt-1 text-3xl font-extrabold text-ink">
            Edit profile
          </h1>
          <p className="text-sm text-slate-500">
            Update your username, email or password.
          </p>
        </div>
        <LogoutButton action={logout} />
      </div>

      <EditUsernameForm
        currentUsername={user.username}
        action={updateUsername}
      />
      <EditEmailForm currentEmail={user.email} />
      <ChangePasswordForm action={changePassword} />
    </div>
  );
}
