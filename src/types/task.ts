export type TaskPriority = "low" | "medium" | "high";

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  priority: TaskPriority;
  deadline?: string;
  estimatedSessions?: number;
  completedSessions: number;
  createdAt: string;
  order: number;
}
