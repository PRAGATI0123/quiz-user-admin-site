import { cache } from "react";
import { cookies } from "next/headers";
import { connectDB } from "@/lib/db";
import { AUTH_COOKIE, sessionCookieOptions, signToken, verifyToken } from "@/lib/jwt";
import User from "@/models/User";
import type { PublicUser } from "@/types/user";

export function toPublicUser(user: {
  _id: { toString(): string };
  username: string;
  email: string;
  createdAt: Date;
}): PublicUser {
  return {
    id: user._id.toString(),
    username: user.username,
    email: user.email,
    createdAt: user.createdAt.toISOString(),
  };
}

/** Log the user in: store a signed token in an httpOnly cookie. */
export async function createSession(userId: string) {
  const token = await signToken(userId);
  const cookieStore = await cookies();
  cookieStore.set(AUTH_COOKIE, token, sessionCookieOptions);
}

/** Log the user out. */
export async function deleteSession() {
  const cookieStore = await cookies();
  cookieStore.delete(AUTH_COOKIE);
}

/** Id of the logged-in user from the auth cookie, or null. */
export async function getSessionUserId(): Promise<string | null> {
  const cookieStore = await cookies();
  return verifyToken(cookieStore.get(AUTH_COOKIE)?.value);
}

/**
 * The logged-in user, or null when logged out.
 * Wrapped in React cache() so the navbar and the page share one lookup per request.
 */
export const getCurrentUser = cache(async (): Promise<PublicUser | null> => {
  const userId = await getSessionUserId();
  if (!userId) return null;

  try {
    await connectDB();
    const user = await User.findById(userId);
    return user ? toPublicUser(user) : null;
  } catch (error) {
    console.error("Failed to load current user:", error);
    return null;
  }
});
