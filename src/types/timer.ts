export type TimerMode = "work" | "shortBreak" | "longBreak";

export type TimerStatus = "idle" | "running" | "paused";

/** A continuous stretch of focused time within a work session, in epoch ms. */
export interface FocusSegment {
  start: number;
  end: number;
}
