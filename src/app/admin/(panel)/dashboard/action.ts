"use server";

import { redirect } from "next/navigation";
import { deleteAdminSession } from "@/lib/admin-session";

// Used by the Logout button in the admin sidebar
export async function logout() {
  await deleteAdminSession();
  redirect("/admin/login");
}
