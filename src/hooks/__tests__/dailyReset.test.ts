import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { checkDailyReset } from "../useDailyReset";
import { resetStores } from "../../test/resetStores";
import { useSettingsStore } from "../../stores/settingsStore";
import { useStatisticsStore } from "../../stores/statisticsStore";
import { useTaskStore } from "../../stores/taskStore";
import { useTimerStore } from "../../stores/timerStore";

beforeEach(() => {
  vi.useFakeTimers();
  resetStores("2026-07-20T08:00:00");
});

afterEach(() => {
  vi.useRealTimers();
});

describe("checkDailyReset", () => {
  it("does nothing when the stored date is today", () => {
    useTaskStore.getState().addTask("Keep");
    useStatisticsStore.setState({ focusedSeconds: 500 });
    checkDailyReset();
    expect(useTaskStore.getState().tasks).toHaveLength(1);
    expect(useStatisticsStore.getState().focusedSeconds).toBe(500);
  });

  it("resets tasks, statistics, and the timer on a new day but keeps settings", () => {
    useSettingsStore.getState().update({ workMinutes: 50, accent: "blue" });
    useTaskStore.getState().addTask("Yesterday's task");
    useStatisticsStore.setState({
      date: "2026-07-19",
      focusedSeconds: 3600,
      completedWorkSessions: 3,
      currentStreak: 3,
    });
    useTimerStore.setState({ cycleCount: 3, mode: "shortBreak" });

    checkDailyReset();

    const stats = useStatisticsStore.getState();
    expect(stats.date).toBe("2026-07-20");
    expect(stats.focusedSeconds).toBe(0);
    expect(stats.completedWorkSessions).toBe(0);

    expect(useTaskStore.getState().tasks).toHaveLength(0);
    expect(useTaskStore.getState().focusTaskId).toBeNull();

    const timer = useTimerStore.getState();
    expect(timer.mode).toBe("work");
    expect(timer.cycleCount).toBe(0);
    // Preserved settings, including the changed work duration.
    expect(useSettingsStore.getState().workMinutes).toBe(50);
    expect(useSettingsStore.getState().accent).toBe("blue");
    expect(timer.remainingSeconds).toBe(50 * 60);
  });
});
