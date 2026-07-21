import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resetStores } from "../../test/resetStores";
import { useSettingsStore } from "../settingsStore";
import { useStatisticsStore } from "../statisticsStore";
import { useTaskStore } from "../taskStore";
import { useTimerStore } from "../timerStore";

const MINUTE = 60_000;

function advance(ms: number) {
  vi.setSystemTime(new Date(Date.now() + ms));
}

beforeEach(() => {
  vi.useFakeTimers();
  resetStores();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("timer session flow", () => {
  it("completes a work session and moves to a short break without auto-start", () => {
    const timer = useTimerStore.getState();
    timer.start();
    advance(25 * MINUTE);
    useTimerStore.getState().tick();

    const state = useTimerStore.getState();
    expect(state.mode).toBe("shortBreak");
    expect(state.status).toBe("idle");
    expect(state.remainingSeconds).toBe(5 * 60);
    expect(state.cycleCount).toBe(1);
    expect(useStatisticsStore.getState().completedWorkSessions).toBe(1);
    expect(useStatisticsStore.getState().focusedSeconds).toBe(25 * 60);
  });

  it("selects a long break after the configured number of work sessions", () => {
    useSettingsStore.getState().update({ sessionsBeforeLongBreak: 2 });
    for (let i = 0; i < 2; i += 1) {
      useTimerStore.getState().setMode("work");
      useTimerStore.getState().start();
      advance(25 * MINUTE);
      useTimerStore.getState().tick();
    }
    expect(useTimerStore.getState().mode).toBe("longBreak");
    expect(useTimerStore.getState().cycleCount).toBe(2);
  });

  it("returns to work and resets the cycle after a long break completes", () => {
    useTimerStore.setState({ cycleCount: 4, mode: "longBreak", status: "idle" });
    useTimerStore.getState().start();
    advance(15 * MINUTE);
    useTimerStore.getState().tick();

    const state = useTimerStore.getState();
    expect(state.mode).toBe("work");
    expect(state.cycleCount).toBe(0);
    expect(useStatisticsStore.getState().completedLongBreaks).toBe(1);
    expect(useStatisticsStore.getState().focusedSeconds).toBe(0);
  });

  it("auto-starts the break when enabled", () => {
    useSettingsStore.getState().update({ autoStartBreaks: true });
    useTimerStore.getState().start();
    advance(25 * MINUTE);
    useTimerStore.getState().tick();

    const state = useTimerStore.getState();
    expect(state.mode).toBe("shortBreak");
    expect(state.status).toBe("running");
    expect(state.endAt).toBe(Date.now() + 5 * MINUTE);
  });
});

describe("pause and resume", () => {
  it("preserves remaining time across a pause of any length", () => {
    useTimerStore.getState().start();
    advance(5 * MINUTE);
    useTimerStore.getState().tick();
    useTimerStore.getState().pause();
    expect(useTimerStore.getState().remainingSeconds).toBe(20 * 60);

    advance(42 * MINUTE);
    useTimerStore.getState().start();
    expect(useTimerStore.getState().endAt).toBe(Date.now() + 20 * MINUTE);

    advance(20 * MINUTE);
    useTimerStore.getState().tick();
    expect(useStatisticsStore.getState().completedWorkSessions).toBe(1);
    // Focused time excludes the pause: 5 min + 20 min.
    expect(useStatisticsStore.getState().focusedSeconds).toBe(25 * 60);
  });
});

describe("duplicate completion prevention", () => {
  it("completes a due session exactly once across repeated ticks", () => {
    useTimerStore.getState().start();
    advance(26 * MINUTE);
    useTimerStore.getState().tick();
    useTimerStore.getState().tick();
    useTimerStore.getState().completeSession();
    expect(useStatisticsStore.getState().completedWorkSessions).toBe(1);
  });
});

describe("skip and reset", () => {
  it("skipping a work session completes nothing and breaks the streak", () => {
    useStatisticsStore.setState({ currentStreak: 3 });
    useTimerStore.getState().start();
    advance(10 * MINUTE);
    useTimerStore.getState().skip();

    const state = useTimerStore.getState();
    expect(state.mode).toBe("shortBreak");
    expect(state.cycleCount).toBe(0);
    expect(useStatisticsStore.getState().completedWorkSessions).toBe(0);
    expect(useStatisticsStore.getState().focusedSeconds).toBe(0);
    expect(useStatisticsStore.getState().currentStreak).toBe(0);
  });

  it("reset restores the full duration without touching statistics", () => {
    useTimerStore.getState().start();
    advance(10 * MINUTE);
    useTimerStore.getState().tick();
    useTimerStore.getState().reset();

    const state = useTimerStore.getState();
    expect(state.status).toBe("idle");
    expect(state.remainingSeconds).toBe(25 * 60);
    expect(useStatisticsStore.getState().focusedSeconds).toBe(0);
  });
});

describe("restoration from persisted timestamps", () => {
  it("resumes an in-flight session with the correct remaining time", () => {
    useTimerStore.setState({
      mode: "work",
      status: "running",
      endAt: Date.now() + 10 * MINUTE,
      remainingSeconds: 9999,
      segmentStart: Date.now() - 15 * MINUTE,
    });
    useTimerStore.getState().hydrate();
    expect(useTimerStore.getState().remainingSeconds).toBe(10 * 60);
    expect(useTimerStore.getState().status).toBe("running");
  });

  it("completes a session that expired while the page was closed, exactly once", () => {
    useTimerStore.setState({
      mode: "work",
      status: "running",
      endAt: Date.now() - 3 * MINUTE,
      remainingSeconds: 0,
      segments: [],
      segmentStart: Date.now() - 28 * MINUTE,
    });
    useTimerStore.getState().hydrate();
    useTimerStore.getState().hydrate();

    expect(useStatisticsStore.getState().completedWorkSessions).toBe(1);
    expect(useTimerStore.getState().mode).toBe("shortBreak");
    expect(useTimerStore.getState().status).toBe("idle");
  });

  it("marks a running session with no end timestamp as paused", () => {
    useTimerStore.setState({ status: "running", endAt: null, remainingSeconds: 300 });
    useTimerStore.getState().hydrate();
    expect(useTimerStore.getState().status).toBe("paused");
  });
});

describe("statistics integration", () => {
  it("allocates focused time across hour boundaries", () => {
    resetStores("2026-07-20T10:50:00");
    useTimerStore.getState().start();
    advance(25 * MINUTE);
    useTimerStore.getState().tick();

    expect(useStatisticsStore.getState().hourlyFocusSeconds).toEqual({
      "10": 600,
      "11": 900,
    });
  });

  it("increments the focus task's completed sessions", () => {
    useTaskStore.getState().addTask("Write report");
    const taskId = useTaskStore.getState().tasks[0].id;
    useTaskStore.getState().setFocusTask(taskId);

    useTimerStore.getState().start();
    advance(25 * MINUTE);
    useTimerStore.getState().tick();

    expect(useTaskStore.getState().tasks[0].completedSessions).toBe(1);
  });

  it("break completion counts the break but no focused time", () => {
    useTimerStore.getState().setMode("shortBreak");
    useTimerStore.getState().start();
    advance(5 * MINUTE);
    useTimerStore.getState().tick();

    const stats = useStatisticsStore.getState();
    expect(stats.completedShortBreaks).toBe(1);
    expect(stats.focusedSeconds).toBe(0);
    expect(useTimerStore.getState().mode).toBe("work");
  });
});
