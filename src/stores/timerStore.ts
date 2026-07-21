import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEFAULT_SETTINGS, STORAGE_VERSION, storageKey } from "../lib/constants";
import { playCompletionChime } from "../lib/completionSound";
import { notifySessionComplete } from "../lib/notifications";
import { appStorage } from "../lib/storage";
import { modeAfterWork, remainingSecondsAt } from "../lib/timer";
import { useSettingsStore } from "./settingsStore";
import { useStatisticsStore } from "./statisticsStore";
import { useTaskStore } from "./taskStore";
import type { FocusSegment, TimerMode, TimerStatus } from "../types/timer";

export const MODE_LABELS: Record<TimerMode, string> = {
  work: "Work",
  shortBreak: "Short Break",
  longBreak: "Long Break",
};

export function durationSecondsFor(mode: TimerMode): number {
  const settings = useSettingsStore.getState();
  switch (mode) {
    case "work":
      return settings.workMinutes * 60;
    case "shortBreak":
      return settings.shortBreakMinutes * 60;
    case "longBreak":
      return settings.longBreakMinutes * 60;
  }
}

interface TimerState {
  mode: TimerMode;
  status: TimerStatus;
  /** Epoch ms when the running session ends; null unless running. */
  endAt: number | null;
  remainingSeconds: number;
  /** Completed work sessions since the last long break. */
  cycleCount: number;
  /** Focused stretches of the in-progress work session. */
  segments: FocusSegment[];
  segmentStart: number | null;
  /** Screen-reader announcement for session transitions (not persisted). */
  announcement: string;
  setMode: (mode: TimerMode) => void;
  start: () => void;
  pause: () => void;
  reset: () => void;
  skip: () => void;
  /** Recomputes remaining time; completes the session exactly once when due. */
  tick: (now?: number) => void;
  completeSession: (endedAt?: number) => void;
  /** Restores a persisted timer after reload, completing overdue sessions. */
  hydrate: () => void;
  resetAll: () => void;
}

export const useTimerStore = create<TimerState>()(
  persist(
    (set, get) => ({
      mode: "work",
      status: "idle",
      endAt: null,
      remainingSeconds: DEFAULT_SETTINGS.workMinutes * 60,
      cycleCount: 0,
      segments: [],
      segmentStart: null,
      announcement: "",

      setMode: (mode) =>
        set({
          mode,
          status: "idle",
          endAt: null,
          remainingSeconds: durationSecondsFor(mode),
          segments: [],
          segmentStart: null,
        }),

      start: () => {
        const state = get();
        if (state.status === "running") return;
        const now = Date.now();
        const remaining =
          state.status === "paused" && state.remainingSeconds > 0
            ? state.remainingSeconds
            : durationSecondsFor(state.mode);
        set({
          status: "running",
          endAt: now + remaining * 1000,
          remainingSeconds: remaining,
          segmentStart: state.mode === "work" ? now : null,
        });
      },

      pause: () => {
        const state = get();
        if (state.status !== "running" || state.endAt === null) return;
        const now = Date.now();
        const segments =
          state.mode === "work" && state.segmentStart !== null
            ? [...state.segments, { start: state.segmentStart, end: now }]
            : state.segments;
        set({
          status: "paused",
          endAt: null,
          remainingSeconds: remainingSecondsAt(state.endAt, now),
          segments,
          segmentStart: null,
        });
      },

      reset: () =>
        set((state) => ({
          status: "idle",
          endAt: null,
          remainingSeconds: durationSecondsFor(state.mode),
          segments: [],
          segmentStart: null,
        })),

      skip: () => {
        const state = get();
        let next: TimerMode;
        if (state.mode === "work") {
          // A skipped work session breaks the streak and completes nothing.
          useStatisticsStore.getState().resetStreak();
          next = "shortBreak";
        } else {
          next = "work";
        }
        set({
          mode: next,
          status: "idle",
          endAt: null,
          remainingSeconds: durationSecondsFor(next),
          cycleCount: state.mode === "longBreak" ? 0 : state.cycleCount,
          segments: [],
          segmentStart: null,
          announcement: `Skipped. ${MODE_LABELS[next]} is next.`,
        });
      },

      tick: (now = Date.now()) => {
        const state = get();
        if (state.status !== "running" || state.endAt === null) return;
        if (now >= state.endAt) {
          get().completeSession(state.endAt);
          return;
        }
        const remaining = remainingSecondsAt(state.endAt, now);
        if (remaining !== state.remainingSeconds) {
          set({ remainingSeconds: remaining });
        }
      },

      completeSession: (endedAt = Date.now()) => {
        const state = get();
        // Guard against duplicate completion (interval + visibility races).
        if (state.status !== "running") return;

        const settings = useSettingsStore.getState();
        const stats = useStatisticsStore.getState();
        let next: TimerMode;
        let cycleCount = state.cycleCount;

        if (state.mode === "work") {
          const segments =
            state.segmentStart !== null
              ? [...state.segments, { start: state.segmentStart, end: endedAt }]
              : state.segments;
          stats.recordWorkSession(segments);
          useTaskStore.getState().incrementFocusSession();
          cycleCount += 1;
          next = modeAfterWork(cycleCount, settings.sessionsBeforeLongBreak);
        } else {
          stats.recordBreak(state.mode);
          next = "work";
          if (state.mode === "longBreak") cycleCount = 0;
        }

        if (settings.notificationsEnabled) notifySessionComplete(state.mode, next);
        if (settings.completionSoundEnabled) {
          playCompletionChime(settings.completionVolume);
        }

        const autoStart =
          next === "work" ? settings.autoStartWork : settings.autoStartBreaks;
        const duration = durationSecondsFor(next);
        set({
          mode: next,
          cycleCount,
          status: autoStart ? "running" : "idle",
          endAt: autoStart ? endedAt + duration * 1000 : null,
          remainingSeconds: duration,
          segments: [],
          segmentStart: autoStart && next === "work" ? endedAt : null,
          announcement: `${MODE_LABELS[state.mode]} session complete. ${MODE_LABELS[next]} is next.`,
        });
      },

      hydrate: () => {
        const now = Date.now();
        let state = get();
        if (state.status === "running" && state.endAt === null) {
          set({ status: "paused" });
          state = get();
        }
        // Complete any sessions that elapsed while the page was closed.
        let guard = 0;
        while (
          get().status === "running" &&
          get().endAt !== null &&
          get().endAt! <= now &&
          guard < 100
        ) {
          get().completeSession(get().endAt!);
          guard += 1;
        }
        const current = get();
        if (current.status === "idle") {
          set({ remainingSeconds: durationSecondsFor(current.mode) });
        } else if (current.status === "running" && current.endAt !== null) {
          set({ remainingSeconds: remainingSecondsAt(current.endAt, now) });
        }
      },

      resetAll: () =>
        set({
          mode: "work",
          status: "idle",
          endAt: null,
          remainingSeconds: durationSecondsFor("work"),
          cycleCount: 0,
          segments: [],
          segmentStart: null,
          announcement: "",
        }),
    }),
    {
      name: storageKey("timer"),
      version: STORAGE_VERSION,
      storage: appStorage,
      partialize: (state) => ({
        mode: state.mode,
        status: state.status,
        endAt: state.endAt,
        remainingSeconds: state.remainingSeconds,
        cycleCount: state.cycleCount,
        segments: state.segments,
        segmentStart: state.segmentStart,
      }),
    },
  ),
);

// Keep the idle display in sync when durations change in settings.
useSettingsStore.subscribe((settings, previous) => {
  if (
    settings.workMinutes === previous.workMinutes &&
    settings.shortBreakMinutes === previous.shortBreakMinutes &&
    settings.longBreakMinutes === previous.longBreakMinutes
  ) {
    return;
  }
  const timer = useTimerStore.getState();
  if (timer.status === "idle") {
    useTimerStore.setState({ remainingSeconds: durationSecondsFor(timer.mode) });
  }
});
