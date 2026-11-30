import Link from "next/link";
import Avatar from "@/components/ui/Avatar";
import ConfirmDeleteButton from "@/components/ui/ConfirmDeleteButton";
import { formatDate, formatDateTime } from "@/lib/format";
import type { UserListItem } from "@/types/admin";
import { deleteUser } from "../action";

export default function UsersTable({ users }: { users: UserListItem[] }) {
  if (users.length === 0) {
    return (
      <div className="rounded-3xl border-2 border-dashed border-primary-200 bg-primary-50/60 p-10 text-center">
        <span className="text-3xl">👥</span>
        <p className="mt-2 font-bold text-primary-900">No users yet</p>
        <p className="text-sm text-primary-800/70">Users appear here as soon as they sign up.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-primary-100 bg-white shadow-lg shadow-primary-100/50">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-primary-50 text-xs font-bold uppercase tracking-wide text-primary-800">
            <tr>
              <th className="px-5 py-3">User</th>
              <th className="px-5 py-3">Joined</th>
              <th className="px-5 py-3">Last login</th>
              <th className="px-5 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((user) => (
              <tr key={user.id} className="transition-colors hover:bg-primary-50/40">
                <td className="px-5 py-3">
                  <Link href={`/admin/users/${user.id}`} className="group flex items-center gap-3">
                    <Avatar name={user.username} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-ink group-hover:text-primary-700">{user.username}</p>
                      <p className="truncate text-xs text-slate-500">{user.email}</p>
                    </div>
                  </Link>
                </td>
                <td className="whitespace-nowrap px-5 py-3 text-slate-600">{formatDate(user.createdAt)}</td>
                <td className="whitespace-nowrap px-5 py-3">
                  {user.lastLoginAt ? (
                    <span className="text-slate-600">{formatDateTime(user.lastLoginAt)}</span>
                  ) : (
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-500">
                      Never
                    </span>
                  )}
                </td>
                <td className="px-5 py-3">
                  <div className="flex items-start justify-end gap-2">
                    <Link
                      href={`/admin/users/${user.id}`}
                      className="rounded-lg bg-primary-50 px-3 py-1.5 text-xs font-bold text-primary-700 transition-colors hover:bg-primary-700 hover:text-white"
                    >
                      Details
                    </Link>
                    <ConfirmDeleteButton
                      action={deleteUser.bind(null, user.id)}
                      confirmMessage={`Delete user "${user.username}" (${user.email})? This can't be undone.`}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
