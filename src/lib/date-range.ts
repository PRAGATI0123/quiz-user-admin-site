// Time periods used by the admin filters (Today / This week / This month / This year / All time).
// Pure date maths in the app time zone (see timezone.ts), no database imports.
import { zonedDate, zonedParts } from "@/lib/timezone";

export type RangeKey = "today" | "week" | "month" | "year" | "all";
export type Bucket = "hour" | "day" | "month";

export const RANGES: { key: RangeKey; label: string }[] = [
  { key: "today", label: "Today" },
  { key: "week", label: "This week" },
  { key: "month", label: "This month" },
  { key: "year", label: "This year" },
  { key: "all", label: "All time" },
];

export interface ResolvedRange {
  key: RangeKey;
  label: string;
  from: Date | null; // null = all time
  bucket: Bucket; // how the "over time" chart groups games and sign-ups
}

/** Turns ?range=week (etc.) into a start date. Unknown values use `fallback`. */
export function resolveRange(value: string | undefined, fallback: RangeKey = "month"): ResolvedRange {
  const key = (RANGES.some((r) => r.key === value) ? value : fallback) as RangeKey;
  const { year: y, month: m, day: d, weekday } = zonedParts(new Date());

  switch (key) {
    case "today":
      return { key, label: "Today", from: zonedDate(y, m, d), bucket: "hour" };
    case "week": {
      const daysSinceMonday = (weekday + 6) % 7; // weeks start on Monday
      return { key, label: "This week", from: zonedDate(y, m, d - daysSinceMonday), bucket: "day" };
    }
    case "month":
      return { key, label: "This month", from: zonedDate(y, m, 1), bucket: "day" };
    case "year":
      return { key, label: "This year", from: zonedDate(y, 0, 1), bucket: "month" };
    default:
      return { key: "all", label: "All time", from: null, bucket: "month" };
  }
}
