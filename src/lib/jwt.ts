import { SignJWT, jwtVerify } from "jose";

// Kept free of database code so it can also run in src/proxy.ts
export const AUTH_COOKIE = "quiz_token"; // normal users
export const ADMIN_COOKIE = "quiz_admin_token"; // admins
export const TOKEN_MAX_AGE = 60 * 60 * 24 * 7; // 7 days, in seconds

export type Role = "user" | "admin";

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: TOKEN_MAX_AGE,
};

function getSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not set. Add it to .env.local");
  }
  return new TextEncoder().encode(secret);
}

export async function signToken(id: string, role: Role = "user") {
  return new SignJWT({ role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(id)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecret());
}

/**
 * Returns the id stored in the token, or null if it is missing, invalid, expired,
 * or belongs to a different role (a user token can never act as an admin token).
 */
export async function verifyToken(token: string | undefined, role: Role = "user"): Promise<string | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecret());
    if (payload.kind) return null; // a quiz game ticket is not a login token
    const tokenRole = (payload.role as Role | undefined) ?? "user";
    if (tokenRole !== role) return null;
    return payload.sub ?? null;
  } catch {
    return null;
  }
}
