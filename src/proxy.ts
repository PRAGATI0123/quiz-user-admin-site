import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, AUTH_COOKIE, verifyToken } from "@/lib/jwt";

// Fast check before protected pages render. The pages themselves still load
// the user/admin from MongoDB.
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Admin pages need an admin token. Send everyone else home so the
  // hidden /admin/login URL is never revealed by a redirect.
  if (pathname.startsWith("/admin")) {
    const adminId = await verifyToken(request.cookies.get(ADMIN_COOKIE)?.value, "admin");
    if (!adminId) return NextResponse.redirect(new URL("/", request.url));
    return NextResponse.next();
  }

  // User pages need a user token
  const userId = await verifyToken(request.cookies.get(AUTH_COOKIE)?.value, "user");
  if (!userId) return NextResponse.redirect(new URL("/login", request.url));

  return NextResponse.next();
}

export const config = {
  // User pages, plus every admin page except /admin/login
  // (add new admin pages here when they are built)
  matcher: [
    "/dashboard/:path*",
    "/admin/dashboard/:path*",
    "/admin/users/:path*",
    "/admin/categories/:path*",
    "/admin/questions/:path*",
    "/admin/admins/:path*",
    "/admin/results/:path*",
    "/quiz/:path*",
  ],
};
