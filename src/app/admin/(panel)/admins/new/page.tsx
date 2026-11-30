import type { Metadata } from "next";
import Link from "next/link";
import SettingsSection from "@/components/profile/SettingsSection";
import AddAdminForm from "./components/AddAdminForm";
import { requireAdmin } from "@/lib/admin-session";

export const metadata: Metadata = { title: "Add Admin | Admin | QuizApp" };

// /admin/admins/new  (the (panel) layout already checks that an admin is logged in)
export default async function AddAdminPage() {
  await requireAdmin();
  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/admins" className="text-sm font-semibold text-primary-700 hover:text-primary-800">
          &larr; Back to admins
        </Link>
        <h1 className="mt-1 text-3xl font-extrabold text-ink">Add admin</h1>
        <p className="text-sm text-slate-500">
          The new admin logs in at the admin login page with this username and password.
        </p>
      </div>

      <SettingsSection title="New admin" description="Share the username and password with them privately.">
        <AddAdminForm />
      </SettingsSection>
    </div>
  );
}
