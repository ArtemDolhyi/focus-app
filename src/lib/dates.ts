import { format } from "date-fns";

/** Local date key used to detect day changes, e.g. "2026-07-20". */
export function todayKey(date: Date = new Date()): string {
  return format(date, "yyyy-MM-dd");
}

/** Formats whole seconds as "MM:SS" (minutes can exceed two digits). */
export function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function formatMinutes(totalSeconds: number): number {
  return Math.floor(Math.max(0, totalSeconds) / 60);
}
