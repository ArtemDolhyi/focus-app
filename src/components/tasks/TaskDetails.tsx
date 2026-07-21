import { useState } from "react";
import { Trash2 } from "lucide-react";
import { LIMITS } from "../../lib/constants";
import { PRIORITY_LABELS, useTaskStore } from "../../stores/taskStore";
import type { Task, TaskPriority } from "../../types/task";

const PRIORITIES: TaskPriority[] = ["low", "medium", "high"];

/** Expandable editor for the optional task fields (hidden by default). */
export function TaskDetails({ task }: { task: Task }) {
  const updateTask = useTaskStore((state) => state.updateTask);
  const deleteTask = useTaskStore((state) => state.deleteTask);
  const [title, setTitle] = useState(task.title);

  const commitTitle = () => {
    if (title.trim() && title.trim() !== task.title) {
      updateTask(task.id, { title });
    } else {
      setTitle(task.title);
    }
  };

  return (
    <div className="mb-1 flex flex-col gap-3 rounded-md border border-edge p-3 text-sm">
      <input
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        onBlur={commitTitle}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.currentTarget.blur();
          if (event.key === "Escape") {
            setTitle(task.title);
            event.currentTarget.blur();
          }
        }}
        aria-label="Task title"
        className="border-b border-edge bg-transparent pb-1 text-sm focus:outline-none"
      />
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-muted">Priority</span>
        <div className="flex gap-1" role="radiogroup" aria-label="Priority">
          {PRIORITIES.map((priority) => (
            <button
              key={priority}
              type="button"
              role="radio"
              aria-checked={task.priority === priority}
              onClick={() => updateTask(task.id, { priority })}
              className={`rounded px-2 py-1 text-xs transition-colors ${
                task.priority === priority
                  ? "bg-foreground text-background"
                  : "text-muted hover:text-foreground"
              }`}
            >
              {PRIORITY_LABELS[priority]}
            </button>
          ))}
        </div>
      </div>
      <label className="flex items-center justify-between gap-2">
        <span className="text-xs text-muted">Deadline</span>
        <input
          type="date"
          value={task.deadline ?? ""}
          onChange={(event) =>
            updateTask(task.id, { deadline: event.target.value || undefined })
          }
          className="rounded border border-edge bg-transparent px-2 py-1 text-xs focus:outline-none"
        />
      </label>
      <label className="flex items-center justify-between gap-2">
        <span className="text-xs text-muted">Estimated sessions</span>
        <input
          type="number"
          min={LIMITS.estimatedSessions.min}
          max={LIMITS.estimatedSessions.max}
          value={task.estimatedSessions ?? ""}
          onChange={(event) => {
            const raw = event.target.value;
            updateTask(task.id, {
              estimatedSessions: raw === "" ? undefined : Number(raw),
            });
          }}
          className="w-16 rounded border border-edge bg-transparent px-2 py-1 text-right text-xs focus:outline-none"
        />
      </label>
      <button
        type="button"
        onClick={() => deleteTask(task.id)}
        className="flex items-center gap-1.5 self-start text-xs text-muted transition-colors hover:text-foreground"
      >
        <Trash2 size={13} />
        Delete task
      </button>
    </div>
  );
}
