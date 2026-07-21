import { useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Check, ChevronDown, GripVertical } from "lucide-react";
import { format, isBefore, startOfDay } from "date-fns";
import { PRIORITY_LABELS, useTaskStore } from "../../stores/taskStore";
import { TaskDetails } from "./TaskDetails";
import type { Task, TaskPriority } from "../../types/task";

const PRIORITY_BARS: Record<TaskPriority, number> = { low: 1, medium: 2, high: 3 };

function PriorityIndicator({ priority }: { priority: TaskPriority }) {
  return (
    <span
      className="flex items-end gap-px"
      role="img"
      aria-label={`${PRIORITY_LABELS[priority]} priority`}
      title={`${PRIORITY_LABELS[priority]} priority`}
    >
      {[1, 2, 3].map((bar) => (
        <span
          key={bar}
          className={`w-0.5 rounded-full ${
            bar <= PRIORITY_BARS[priority] ? "bg-accent" : "bg-edge"
          }`}
          style={{ height: `${bar * 3 + 2}px` }}
        />
      ))}
    </span>
  );
}

export function TaskItem({ task }: { task: Task }) {
  const [expanded, setExpanded] = useState(false);
  const focusTaskId = useTaskStore((state) => state.focusTaskId);
  const toggleCompleted = useTaskStore((state) => state.toggleCompleted);
  const setFocusTask = useTaskStore((state) => state.setFocusTask);
  const isFocus = focusTaskId === task.id;

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: task.id });

  const deadlineOverdue =
    task.deadline !== undefined &&
    isBefore(new Date(`${task.deadline}T00:00:00`), startOfDay(new Date()));

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={isDragging ? "z-10 opacity-70" : ""}
    >
      <div
        className={`group flex items-center gap-2 rounded-md py-[var(--row-pad-y)] pr-1 pl-2 ${
          isFocus ? "border-l-2 border-accent bg-surface" : "border-l-2 border-transparent"
        }`}
      >
        <button
          type="button"
          aria-label={`Drag to reorder "${task.title}"`}
          className="cursor-grab touch-none text-muted opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
          {...attributes}
          {...listeners}
        >
          <GripVertical size={14} />
        </button>
        <button
          type="button"
          role="checkbox"
          aria-checked={task.completed}
          aria-label={`Mark "${task.title}" as done`}
          onClick={() => toggleCompleted(task.id)}
          className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-muted text-transparent transition-colors hover:border-foreground"
        >
          <Check size={10} />
        </button>
        <button
          type="button"
          onClick={() => setFocusTask(isFocus ? null : task.id)}
          aria-pressed={isFocus}
          title={isFocus ? "Unset focus task" : "Set as focus task"}
          className="flex min-w-0 flex-1 items-center gap-2 text-left"
        >
          <span
            className={`truncate text-sm ${isFocus ? "text-foreground" : "text-foreground/90"}`}
          >
            {task.title}
          </span>
          <PriorityIndicator priority={task.priority} />
        </button>
        <span className="flex shrink-0 items-center gap-2 text-[10px] text-muted">
          {task.estimatedSessions ? (
            <span title="Completed / estimated sessions">
              {task.completedSessions}/{task.estimatedSessions}
            </span>
          ) : task.completedSessions > 0 ? (
            <span title="Completed sessions">{task.completedSessions}</span>
          ) : null}
          {task.deadline ? (
            <span
              title={deadlineOverdue ? "Deadline passed" : "Deadline"}
              className={deadlineOverdue ? "text-foreground underline" : ""}
            >
              {format(new Date(`${task.deadline}T00:00:00`), "MMM d")}
            </span>
          ) : null}
        </span>
        <button
          type="button"
          aria-label={`${expanded ? "Hide" : "Show"} details for "${task.title}"`}
          aria-expanded={expanded}
          onClick={() => setExpanded((value) => !value)}
          className="rounded p-1 text-muted opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 hover:text-foreground"
        >
          <ChevronDown
            size={14}
            className={`transition-transform ${expanded ? "rotate-180" : ""}`}
          />
        </button>
      </div>
      {expanded ? <TaskDetails task={task} /> : null}
    </li>
  );
}
