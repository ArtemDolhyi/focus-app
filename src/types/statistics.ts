export interface DailyStats {
  /** Local date key, e.g. "2026-07-20". */
  date: string;
  focusedSeconds: number;
  completedWorkSessions: number;
  completedShortBreaks: number;
  completedLongBreaks: number;
  completedTaskIds: string[];
  /** Focused seconds keyed by local hour "0".."23". */
  hourlyFocusSeconds: Record<string, number>;
  /** Consecutive completed work sessions (broken by skipping a work session). */
  currentStreak: number;
}
