import { create } from "zustand";
import { persist } from "zustand/middleware";
import { LIMITS, STORAGE_VERSION, storageKey } from "../lib/constants";
import { appStorage } from "../lib/storage";
import { clampInt, sanitizeDeadline } from "../lib/validation";
import { useStatisticsStore } from "./statisticsStore";
import type { Task, TaskPriority } from "../types/task";

type TaskPatch = Partial<
  Pick<Task, "title" | "priority" | "deadline" | "estimatedSessions">
>;

interface TaskState {
  tasks: Task[];
  focusTaskId: string | null;
  addTask: (title: string) => boolean;
  updateTask: (id: string, patch: TaskPatch) => void;
  toggleCompleted: (id: string) => void;
  deleteTask: (id: string) => void;
  moveTask: (activeId: string, overId: string) => void;
  setFocusTask: (id: string | null) => void;
  clearCompleted: () => void;
  incrementFocusSession: () => void;
  resetForToday: () => void;
}

function createTask(title: string, order: number): Task {
  return {
    id: crypto.randomUUID(),
    title,
    completed: false,
    priority: "medium",
    completedSessions: 0,
    createdAt: new Date().toISOString(),
    order,
  };
}

function sanitizePatch(patch: TaskPatch): TaskPatch {
  const result: TaskPatch = { ...patch };
  if ("title" in result) {
    const title = (result.title ?? "").trim();
    if (!title) delete result.title;
    else result.title = title;
  }
  if ("deadline" in result) {
    result.deadline = sanitizeDeadline(result.deadline);
  }
  if ("estimatedSessions" in result && result.estimatedSessions !== undefined) {
    result.estimatedSessions = clampInt(
      result.estimatedSessions,
      LIMITS.estimatedSessions.min,
      LIMITS.estimatedSessions.max,
      1,
    );
  }
  return result;
}

export const useTaskStore = create<TaskState>()(
  persist(
    (set, get) => ({
      tasks: [],
      focusTaskId: null,

      addTask: (title) => {
        const trimmed = title.trim();
        if (!trimmed) return false;
        set((state) => {
          const maxOrder = state.tasks.reduce((max, task) => Math.max(max, task.order), 0);
          return { tasks: [...state.tasks, createTask(trimmed, maxOrder + 1)] };
        });
        return true;
      },

      updateTask: (id, patch) => {
        const clean = sanitizePatch(patch);
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id ? { ...task, ...clean } : task,
          ),
        }));
      },

      toggleCompleted: (id) => {
        const task = get().tasks.find((item) => item.id === id);
        if (!task) return;
        const completed = !task.completed;
        set((state) => ({
          tasks: state.tasks.map((item) =>
            item.id === id ? { ...item, completed } : item,
          ),
          focusTaskId:
            completed && state.focusTaskId === id ? null : state.focusTaskId,
        }));
        const stats = useStatisticsStore.getState();
        if (completed) stats.recordTaskCompleted(id);
        else stats.recordTaskUncompleted(id);
      },

      deleteTask: (id) =>
        set((state) => ({
          tasks: state.tasks.filter((task) => task.id !== id),
          focusTaskId: state.focusTaskId === id ? null : state.focusTaskId,
        })),

      moveTask: (activeId, overId) => {
        if (activeId === overId) return;
        set((state) => {
          const active = state.tasks.filter((task) => !task.completed);
          const fromIndex = active.findIndex((task) => task.id === activeId);
          const toIndex = active.findIndex((task) => task.id === overId);
          if (fromIndex < 0 || toIndex < 0) return state;
          const reordered = [...active];
          const [moved] = reordered.splice(fromIndex, 1);
          reordered.splice(toIndex, 0, moved);
          const orderById = new Map(reordered.map((task, index) => [task.id, index + 1]));
          return {
            tasks: state.tasks.map((task) =>
              orderById.has(task.id) ? { ...task, order: orderById.get(task.id)! } : task,
            ),
          };
        });
      },

      setFocusTask: (id) => set({ focusTaskId: id }),

      clearCompleted: () =>
        set((state) => ({ tasks: state.tasks.filter((task) => !task.completed) })),

      incrementFocusSession: () => {
        const { focusTaskId } = get();
        if (!focusTaskId) return;
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === focusTaskId
              ? { ...task, completedSessions: task.completedSessions + 1 }
              : task,
          ),
        }));
      },

      resetForToday: () => set({ tasks: [], focusTaskId: null }),
    }),
    {
      name: storageKey("tasks"),
      version: STORAGE_VERSION,
      storage: appStorage,
      partialize: (state) => ({ tasks: state.tasks, focusTaskId: state.focusTaskId }),
      merge: (persisted, current) => {
        const stored = (persisted ?? {}) as Partial<
          Pick<TaskState, "tasks" | "focusTaskId">
        >;
        const tasks = Array.isArray(stored.tasks) ? stored.tasks : [];
        return {
          ...current,
          tasks,
          focusTaskId:
            typeof stored.focusTaskId === "string" &&
            tasks.some((task) => task.id === stored.focusTaskId)
              ? stored.focusTaskId
              : null,
        };
      },
    },
  ),
);

export function sortedActiveTasks(tasks: Task[]): Task[] {
  return tasks.filter((task) => !task.completed).sort((a, b) => a.order - b.order);
}

export function sortedCompletedTasks(tasks: Task[]): Task[] {
  return tasks.filter((task) => task.completed).sort((a, b) => a.order - b.order);
}

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};
