import Link from "next/link";
import Avatar from "@/components/ui/Avatar";
import ConfirmDeleteButton from "@/components/ui/ConfirmDeleteButton";
import { formatDate, formatDateTime } from "@/lib/format";
import type { AdminListItem } from "@/types/admin";
import { deleteAdmin } from "../action";

export default function AdminsList({ admins, currentAdminId }: { admins: AdminListItem[]; currentAdminId: string }) {
  return (
    <section className="rounded-3xl border border-primary-100 bg-white shadow-lg shadow-primary-100/50">
      <div className="border-b border-primary-50 px-6 py-4">
        <h2 className="font-bold text-ink">All admins</h2>
        <p className="text-sm text-slate-500">You can edit or delete any admin except yourself.</p>
      </div>

      <ul className="divide-y divide-slate-100">
        {admins.map((admin) => {
          const isMe = admin.id === currentAdminId;
          return (
            <li key={admin.id} className="flex flex-wrap items-center gap-4 px-6 py-4">
              <Avatar name={admin.username} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 truncate font-semibold text-ink">
                  {admin.username}
                  {isMe && (
                    <span className="rounded-full bg-primary-100 px-2 py-0.5 text-[10px] font-bold uppercase text-primary-700">
                      You
                    </span>
                  )}
                </p>
                <p className="text-xs text-slate-500">
                  Admin since {formatDate(admin.createdAt)} · Last login {formatDateTime(admin.lastLoginAt)}
                </p>
                <p className="font-mono text-[11px] text-slate-400">ID: {admin.id}</p>
              </div>
              {!isMe && (
                <div className="flex items-start gap-2">
                  <Link
                    href={`/admin/admins/${admin.id}`}
                    className="rounded-lg bg-primary-50 px-3 py-1.5 text-xs font-bold text-primary-700 transition-colors hover:bg-primary-700 hover:text-white"
                  >
                    Edit
                  </Link>
                  <ConfirmDeleteButton
                    action={deleteAdmin.bind(null, admin.id)}
                    confirmMessage={`Delete admin "${admin.username}"? They will no longer be able to log in.`}
                  />
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
