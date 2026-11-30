// Server-side helpers for admin accounts
import Admin from "@/models/Admin";

/**
 * Finds an admin by username, ignoring upper/lower case, so "Pragati" and
 * "pragati" count as the same name. Usernames are how admins log in, so
 * they must be unique.
 */
export function findAdminByUsername(username: string) {
  return Admin.findOne({ username }).collation({ locale: "en", strength: 2 });
}

/** Error message if `username` is already used by an admin other than `exceptId`. */
export async function adminUsernameTakenError(username: string, exceptId?: string): Promise<string | null> {
  const existing = await findAdminByUsername(username);
  if (!existing || existing._id.toString() === exceptId) return null;
  return `The username "${existing.username}" is already taken. Admin usernames must be unique.`;
}
