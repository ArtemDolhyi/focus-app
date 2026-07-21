import type { FocusSegment, TimerMode } from "../types/timer";

/**
 * The mode that follows a completed work session. `completedInCycle` is the
 * count of completed work sessions including the one that just finished.
 */
export function modeAfterWork(
  completedInCycle: number,
  sessionsBeforeLongBreak: number,
): TimerMode {
  if (sessionsBeforeLongBreak <= 0) return "shortBreak";
  return completedInCycle % sessionsBeforeLongBreak === 0 ? "longBreak" : "shortBreak";
}

export function remainingSecondsAt(endAt: number, now: number): number {
  return Math.max(0, Math.ceil((endAt - now) / 1000));
}

/**
 * Splits a time range into focused seconds per local hour ("0".."23").
 * A session from 10:50 to 11:15 yields 600s for "10" and 900s for "11".
 */
export function allocateHourly(startMs: number, endMs: number): Record<string, number> {
  const result: Record<string, number> = {};
  let cursor = Math.min(startMs, endMs);
  while (cursor < endMs) {
    const hourStart = new Date(cursor);
    hourStart.setMinutes(0, 0, 0);
    const hourEnd = hourStart.getTime() + 3_600_000;
    const sliceEnd = Math.min(hourEnd, endMs);
    const key = String(new Date(cursor).getHours());
    result[key] = (result[key] ?? 0) + (sliceEnd - cursor) / 1000;
    cursor = sliceEnd;
  }
  for (const key of Object.keys(result)) {
    result[key] = Math.round(result[key]);
  }
  return result;
}

export function allocateSegmentsHourly(segments: FocusSegment[]): Record<string, number> {
  const merged: Record<string, number> = {};
  for (const segment of segments) {
    const slice = allocateHourly(segment.start, segment.end);
    for (const [hour, seconds] of Object.entries(slice)) {
      merged[hour] = (merged[hour] ?? 0) + seconds;
    }
  }
  return merged;
}

export function totalSegmentSeconds(segments: FocusSegment[]): number {
  return Math.round(
    segments.reduce((sum, segment) => sum + Math.max(0, segment.end - segment.start), 0) / 1000,
  );
}
