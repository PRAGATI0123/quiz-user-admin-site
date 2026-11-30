import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import { ADMIN_COOKIE, sessionCookieOptions, signToken, verifyToken } from "@/lib/jwt";
import Admin from "@/models/Admin";
import type { PublicAdmin } from "@/types/admin";

export function toPublicAdmin(admin: {
  _id: { toString(): string };
  username: string;
  createdAt: Date;
}): PublicAdmin {
  return {
    id: admin._id.toString(),
    username: admin.username,
    createdAt: admin.createdAt.toISOString(),
  };
}

/** Log the admin in (separate cookie from normal users). */
export async function createAdminSession(adminId: string) {
  const token = await signToken(adminId, "admin");
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE, token, sessionCookieOptions);
}

/** Log the admin out. */
export async function deleteAdminSession() {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_COOKIE);
}

/** Id of the logged-in admin, or null. */
export async function getAdminSessionId(): Promise<string | null> {
  const cookieStore = await cookies();
  return verifyToken(cookieStore.get(ADMIN_COOKIE)?.value, "admin");
}

/**
 * For admin server actions: the admin's id, or send them home (keeps /admin/login hidden).
 * Also checks the account still exists, so a deleted admin's old cookie stops working at once.
 */
export async function requireAdminId(): Promise<string> {
  const adminId = await getAdminSessionId();
  if (!adminId) redirect("/");
  await connectDB();
  if (!(await Admin.exists({ _id: adminId }))) redirect("/");
  return adminId;
}

/** For admin pages: the logged-in admin, or send them home. */
export async function requireAdmin(): Promise<PublicAdmin> {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/");
  return admin;
}

/** The logged-in admin, or null. Cached per request like getCurrentUser(). */
export const getCurrentAdmin = cache(async (): Promise<PublicAdmin | null> => {
  const adminId = await getAdminSessionId();
  if (!adminId) return null;

  try {
    await connectDB();
    const admin = await Admin.findById(adminId);
    return admin ? toPublicAdmin(admin) : null;
  } catch (error) {
    console.error("Failed to load current admin:", error);
    return null;
  }
});
