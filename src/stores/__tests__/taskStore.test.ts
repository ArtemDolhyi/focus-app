import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resetStores } from "../../test/resetStores";
import { useStatisticsStore } from "../statisticsStore";
import { sortedActiveTasks, useTaskStore } from "../taskStore";

beforeEach(() => {
  vi.useFakeTimers();
  resetStores();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("task creation", () => {
  it("adds a trimmed task and rejects empty titles", () => {
    expect(useTaskStore.getState().addTask("  Write tests  ")).toBe(true);
    expect(useTaskStore.getState().addTask("   ")).toBe(false);
    const { tasks } = useTaskStore.getState();
    expect(tasks).toHaveLength(1);
    expect(tasks[0].title).toBe("Write tests");
    expect(tasks[0].completed).toBe(false);
    expect(tasks[0].completedSessions).toBe(0);
  });
});

describe("completion", () => {
  it("records the task in today's statistics and clears its focus", () => {
    useTaskStore.getState().addTask("A");
    const id = useTaskStore.getState().tasks[0].id;
    useTaskStore.getState().setFocusTask(id);
    useTaskStore.getState().toggleCompleted(id);

    expect(useTaskStore.getState().tasks[0].completed).toBe(true);
    expect(useTaskStore.getState().focusTaskId).toBeNull();
    expect(useStatisticsStore.getState().completedTaskIds).toEqual([id]);
  });

  it("restoring a task removes it from today's completed count", () => {
    useTaskStore.getState().addTask("A");
    const id = useTaskStore.getState().tasks[0].id;
    useTaskStore.getState().toggleCompleted(id);
    useTaskStore.getState().toggleCompleted(id);

    expect(useTaskStore.getState().tasks[0].completed).toBe(false);
    expect(useStatisticsStore.getState().completedTaskIds).toEqual([]);
  });
});

describe("editing and validation", () => {
  it("updates fields and sanitizes invalid input", () => {
    useTaskStore.getState().addTask("A");
    const id = useTaskStore.getState().tasks[0].id;
    useTaskStore.getState().updateTask(id, {
      title: "  Renamed  ",
      priority: "high",
      deadline: "not-a-date",
      estimatedSessions: 999,
    });
    const task = useTaskStore.getState().tasks[0];
    expect(task.title).toBe("Renamed");
    expect(task.priority).toBe("high");
    expect(task.deadline).toBeUndefined();
    expect(task.estimatedSessions).toBe(24);
  });

  it("ignores attempts to blank the title", () => {
    useTaskStore.getState().addTask("Keep me");
    const id = useTaskStore.getState().tasks[0].id;
    useTaskStore.getState().updateTask(id, { title: "   " });
    expect(useTaskStore.getState().tasks[0].title).toBe("Keep me");
  });
});

describe("reordering", () => {
  it("moves a task and keeps a stable order", () => {
    const store = useTaskStore.getState();
    store.addTask("One");
    store.addTask("Two");
    store.addTask("Three");
    const [a, , c] = useTaskStore.getState().tasks;

    useTaskStore.getState().moveTask(c.id, a.id);
    const titles = sortedActiveTasks(useTaskStore.getState().tasks).map((t) => t.title);
    expect(titles).toEqual(["Three", "One", "Two"]);
  });
});

describe("clear completed and delete", () => {
  it("clearCompleted removes only completed tasks", () => {
    useTaskStore.getState().addTask("Done");
    useTaskStore.getState().addTask("Open");
    const done = useTaskStore.getState().tasks[0].id;
    useTaskStore.getState().toggleCompleted(done);
    useTaskStore.getState().clearCompleted();
    expect(useTaskStore.getState().tasks.map((t) => t.title)).toEqual(["Open"]);
  });

  it("deleting the focus task clears the focus", () => {
    useTaskStore.getState().addTask("A");
    const id = useTaskStore.getState().tasks[0].id;
    useTaskStore.getState().setFocusTask(id);
    useTaskStore.getState().deleteTask(id);
    expect(useTaskStore.getState().tasks).toHaveLength(0);
    expect(useTaskStore.getState().focusTaskId).toBeNull();
  });
});
