import { useEffect } from "react";
import { todayKey } from "../lib/dates";
import { useAudioStore } from "../stores/audioStore";
import { useStatisticsStore } from "../stores/statisticsStore";
import { useTaskStore } from "../stores/taskStore";
import { useTimerStore } from "../stores/timerStore";

/**
 * Clears the previous day's tasks, statistics, and timer session state the
 * first time the app runs on a new local date. Settings, volume, fonts, and
 * accent color are stores of their own and are untouched.
 */
export function checkDailyReset(): void {
  const today = todayKey();
  if (useStatisticsStore.getState().date === today) return;
  useStatisticsStore.getState().resetForToday(today);
  useTaskStore.getState().resetForToday();
  useTimerStore.getState().resetAll();
  useAudioStore.getState().resetForToday();
}

export function useDailyReset(): void {
  useEffect(() => {
    checkDailyReset();
    const onVisible = () => {
      if (!document.hidden) checkDailyReset();
    };
    const interval = window.setInterval(checkDailyReset, 60_000);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);
}
