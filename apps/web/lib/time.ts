// Relative times for the demo. Everything is "minutes ago", so nothing here reads the clock
// unless it is handed `now`.

export const HOUR = 60;
export const DAY = 24 * HOUR;

/** "now", "5m", "3h", "2d", "1w". */
export function ago(minutes: number) {
  if (minutes < 1) return "now";
  if (minutes < HOUR) return `${minutes}m`;
  if (minutes < DAY) return `${Math.floor(minutes / HOUR)}h`;
  if (minutes < 7 * DAY) return `${Math.floor(minutes / DAY)}d`;
  return `${Math.floor(minutes / (7 * DAY))}w`;
}

/** "Today", "Yesterday", "This week" or "Earlier", for something `minutes` before `now`. */
export function dayGroup(minutes: number, now: number) {
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const then = new Date(now - minutes * 60_000);
  then.setHours(0, 0, 0, 0);
  const days = Math.round((today.getTime() - then.getTime()) / (DAY * 60_000));
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  return days <= 6 ? "This week" : "Earlier";
}

/** "1 prompt", "3 prompts". */
export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
