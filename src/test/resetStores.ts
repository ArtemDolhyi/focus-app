import { vi } from "vitest";
import { useSettingsStore } from "../stores/settingsStore";
import { useStatisticsStore } from "../stores/statisticsStore";
import { useTaskStore } from "../stores/taskStore";
import { useTimerStore } from "../stores/timerStore";

/** Puts every store and the fake clock into a known state for a test. */
export function resetStores(at: string = "2026-07-20T10:00:00"): void {
  vi.setSystemTime(new Date(at));
  localStorage.clear();
  useSettingsStore.getState().restoreDefaults();
  useStatisticsStore.getState().resetForToday();
  useTaskStore.setState({ tasks: [], focusTaskId: null });
  useTimerStore.getState().resetAll();
}
