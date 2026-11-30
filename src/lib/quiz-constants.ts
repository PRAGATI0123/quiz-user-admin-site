// Safe to import from both browser and server code (no database imports here)

/** Every question has exactly this many answer options */
export const OPTION_COUNT = 4;

/** Labels shown next to the options: A, B, C, D */
export const OPTION_LETTERS = ["A", "B", "C", "D"];

/** Every game has this many random questions (fewer if the category is smaller) */
export const QUESTIONS_PER_GAME = 10;

/** Each question has its own countdown; at 0 the quiz moves to the next question */
export const SECONDS_PER_QUESTION = 15;

/** "4:05" or "1:02:05" */
export function formatDuration(totalSeconds: number) {
  const s = Math.max(0, Math.round(totalSeconds));
  const hours = Math.floor(s / 3600);
  const minutes = Math.floor((s % 3600) / 60);
  const seconds = String(s % 60).padStart(2, "0");
  return hours > 0 ? `${hours}:${String(minutes).padStart(2, "0")}:${seconds}` : `${minutes}:${seconds}`;
}
