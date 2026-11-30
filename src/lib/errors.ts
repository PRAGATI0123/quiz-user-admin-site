import mongoose from "mongoose";

/** Turns an error thrown in a server action into a message safe to show the user. */
export function getErrorMessage(error: unknown): string {
  if (error instanceof mongoose.Error.ValidationError) {
    return Object.values(error.errors)[0]?.message ?? "Invalid data";
  }

  // Duplicate key (unique username / email)
  if (typeof error === "object" && error !== null && (error as { code?: number }).code === 11000) {
    const keyValue = (error as { keyValue?: Record<string, unknown> }).keyValue ?? {};
    const field = Object.keys(keyValue)[0] ?? "value";
    return `That ${field} is already taken`;
  }

  console.error(error);

  const text = error instanceof Error ? `${error.name} ${error.message}` : "";
  if (/MongooseServerSelectionError|ECONNREFUSED|MONGODB_URI/.test(text)) {
    return "Could not connect to the database. Is MongoDB running?";
  }

  return "Something went wrong. Please try again.";
}
