// The app shows dates and builds "Today / This week..." in ONE fixed time zone, so the site
// behaves the same on a laptop and on a host that runs in UTC (e.g. Vercel).
// Change it with NEXT_PUBLIC_APP_TIME_ZONE (an IANA name such as "Asia/Kolkata"); used on server and client.
export const APP_TIME_ZONE = process.env.NEXT_PUBLIC_APP_TIME_ZONE || "Asia/Kolkata";

const partsFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: APP_TIME_ZONE,
  hourCycle: "h23",
  year: "numeric",
  month: "numeric",
  day: "numeric",
  hour: "numeric",
  minute: "numeric",
  second: "numeric",
  weekday: "short",
});

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export interface ZonedParts {
  year: number;
  month: number; // 0-11, like Date#getMonth
  day: number;
  hour: number;
  minute: number;
  second: number;
  weekday: number; // 0 = Sunday, like Date#getDay
}

/** The wall-clock date and time of `date` in the app time zone. */
export function zonedParts(date: Date): ZonedParts {
  const parts = Object.fromEntries(partsFormat.formatToParts(date).map((p) => [p.type, p.value]));
  return {
    year: Number(parts.year),
    month: Number(parts.month) - 1,
    day: Number(parts.day),
    hour: Number(parts.hour) % 24,
    minute: Number(parts.minute),
    second: Number(parts.second),
    weekday: WEEKDAYS.indexOf(parts.weekday),
  };
}

/** Milliseconds the app time zone is ahead of UTC at that moment (e.g. +5:30 for India). */
function offsetAt(ms: number) {
  const p = zonedParts(new Date(ms));
  return Date.UTC(p.year, p.month, p.day, p.hour, p.minute, p.second) - Math.floor(ms / 1000) * 1000;
}

/**
 * The real moment when the app time zone's clock shows year-month-day hour:00.
 * Fields may overflow like the Date constructor (day 0, month 12...).
 */
export function zonedDate(year: number, month: number, day = 1, hour = 0): Date {
  const wall = Date.UTC(year, month, day, hour);
  let ms = wall - offsetAt(wall);
  const corrected = wall - offsetAt(ms); // handles daylight-saving changes in zones that have them
  if (corrected !== ms) ms = corrected;
  return new Date(ms);
}
