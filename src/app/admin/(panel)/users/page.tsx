import type { Metadata } from "next";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import type { UserListItem } from "@/types/admin";
import UsersTable from "./components/UsersTable";
import { requireAdmin } from "@/lib/admin-session";

export const metadata: Metadata = { title: "Users | Admin | QuizApp" };

// The (panel) layout already checks that an admin is logged in
export default async function AdminUsersPage() {
  await requireAdmin();
  await connectDB();
  const userDocs = await User.find().sort({ createdAt: -1 }).lean();

  const users: UserListItem[] = userDocs.map((doc) => ({
    id: doc._id.toString(),
    username: doc.username,
    email: doc.email,
    createdAt: doc.createdAt.toISOString(),
    lastLoginAt: doc.lastLoginAt ? doc.lastLoginAt.toISOString() : null,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-ink">Users</h1>
          <p className="text-sm text-slate-500">Everyone who has signed up. You can delete any user.</p>
        </div>
        <span className="rounded-full bg-primary-100 px-3 py-1 text-sm font-bold text-primary-800">
          {users.length} {users.length === 1 ? "user" : "users"}
        </span>
      </div>

      <UsersTable users={users} />
    </div>
  );
}
