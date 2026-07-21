import { create } from "zustand";
import { persist } from "zustand/middleware";
import { STORAGE_VERSION, storageKey } from "../lib/constants";
import { todayKey } from "../lib/dates";
import { appStorage } from "../lib/storage";
import { allocateSegmentsHourly, totalSegmentSeconds } from "../lib/timer";
import type { DailyStats } from "../types/statistics";
import type { FocusSegment } from "../types/timer";

interface StatisticsState extends DailyStats {
  recordWorkSession: (segments: FocusSegment[]) => void;
  recordBreak: (mode: "shortBreak" | "longBreak") => void;
  recordTaskCompleted: (taskId: string) => void;
  recordTaskUncompleted: (taskId: string) => void;
  resetStreak: () => void;
  resetForToday: (date?: string) => void;
}

export function emptyDailyStats(date: string = todayKey()): DailyStats {
  return {
    date,
    focusedSeconds: 0,
    completedWorkSessions: 0,
    completedShortBreaks: 0,
    completedLongBreaks: 0,
    completedTaskIds: [],
    hourlyFocusSeconds: {},
    currentStreak: 0,
  };
}

export const useStatisticsStore = create<StatisticsState>()(
  persist(
    (set, get) => ({
      ...emptyDailyStats(),

      recordWorkSession: (segments) => {
        const seconds = totalSegmentSeconds(segments);
        const hourly = allocateSegmentsHourly(segments);
        set((state) => {
          const merged = { ...state.hourlyFocusSeconds };
          for (const [hour, value] of Object.entries(hourly)) {
            merged[hour] = (merged[hour] ?? 0) + value;
          }
          return {
            focusedSeconds: state.focusedSeconds + seconds,
            completedWorkSessions: state.completedWorkSessions + 1,
            currentStreak: state.currentStreak + 1,
            hourlyFocusSeconds: merged,
          };
        });
      },

      recordBreak: (mode) =>
        set((state) =>
          mode === "shortBreak"
            ? { completedShortBreaks: state.completedShortBreaks + 1 }
            : { completedLongBreaks: state.completedLongBreaks + 1 },
        ),

      recordTaskCompleted: (taskId) => {
        if (get().completedTaskIds.includes(taskId)) return;
        set((state) => ({ completedTaskIds: [...state.completedTaskIds, taskId] }));
      },

      recordTaskUncompleted: (taskId) =>
        set((state) => ({
          completedTaskIds: state.completedTaskIds.filter((id) => id !== taskId),
        })),

      resetStreak: () => set({ currentStreak: 0 }),

      resetForToday: (date = todayKey()) => set({ ...emptyDailyStats(date) }),
    }),
    {
      name: storageKey("stats"),
      version: STORAGE_VERSION,
      storage: appStorage,
      partialize: (state): DailyStats => ({
        date: state.date,
        focusedSeconds: state.focusedSeconds,
        completedWorkSessions: state.completedWorkSessions,
        completedShortBreaks: state.completedShortBreaks,
        completedLongBreaks: state.completedLongBreaks,
        completedTaskIds: state.completedTaskIds,
        hourlyFocusSeconds: state.hourlyFocusSeconds,
        currentStreak: state.currentStreak,
      }),
    },
  ),
);
