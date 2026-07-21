import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resetStores } from "../../test/resetStores";
import { useStatisticsStore } from "../statisticsStore";

beforeEach(() => {
  vi.useFakeTimers();
  resetStores();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("recordWorkSession", () => {
  it("accumulates focused seconds, session count, streak, and hourly buckets", () => {
    const start = new Date("2026-07-20T10:00:00").getTime();
    useStatisticsStore.getState().recordWorkSession([
      { start, end: start + 25 * 60_000 },
    ]);
    useStatisticsStore.getState().recordWorkSession([
      { start: start + 30 * 60_000, end: start + 55 * 60_000 },
    ]);

    const stats = useStatisticsStore.getState();
    expect(stats.focusedSeconds).toBe(50 * 60);
    expect(stats.completedWorkSessions).toBe(2);
    expect(stats.currentStreak).toBe(2);
    expect(stats.hourlyFocusSeconds).toEqual({ "10": 3000 });
  });
});

describe("recordBreak", () => {
  it("counts breaks without adding focused time", () => {
    useStatisticsStore.getState().recordBreak("shortBreak");
    useStatisticsStore.getState().recordBreak("longBreak");
    const stats = useStatisticsStore.getState();
    expect(stats.completedShortBreaks).toBe(1);
    expect(stats.completedLongBreaks).toBe(1);
    expect(stats.focusedSeconds).toBe(0);
  });
});

describe("completed tasks", () => {
  it("does not record the same task twice", () => {
    useStatisticsStore.getState().recordTaskCompleted("a");
    useStatisticsStore.getState().recordTaskCompleted("a");
    expect(useStatisticsStore.getState().completedTaskIds).toEqual(["a"]);
  });
});

describe("resetForToday", () => {
  it("clears everything and stamps the new date", () => {
    useStatisticsStore.setState({
      focusedSeconds: 100,
      completedWorkSessions: 4,
      currentStreak: 4,
      hourlyFocusSeconds: { "9": 100 },
      completedTaskIds: ["x"],
    });
    useStatisticsStore.getState().resetForToday("2026-07-21");
    const stats = useStatisticsStore.getState();
    expect(stats.date).toBe("2026-07-21");
    expect(stats.focusedSeconds).toBe(0);
    expect(stats.completedWorkSessions).toBe(0);
    expect(stats.currentStreak).toBe(0);
    expect(stats.hourlyFocusSeconds).toEqual({});
    expect(stats.completedTaskIds).toEqual([]);
  });
});
