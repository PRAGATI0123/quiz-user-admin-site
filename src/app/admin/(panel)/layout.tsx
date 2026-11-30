import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/admin-session";
import AdminSidebar from "./components/AdminSidebar";
import { logout } from "./dashboard/action";

// Wraps every admin page except /admin/login: checks the admin and adds the sidebar.
// "(panel)" is a route group, so it is not part of the URL.
export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/");

  return (
    <div className="flex flex-col gap-6 md:flex-row md:items-start">
      <AdminSidebar adminName={admin.username} logoutAction={logout} />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
