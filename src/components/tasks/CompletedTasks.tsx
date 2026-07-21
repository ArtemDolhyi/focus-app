import { useState } from "react";
import { Check, ChevronRight, Trash2 } from "lucide-react";
import { sortedCompletedTasks, useTaskStore } from "../../stores/taskStore";

export function CompletedTasks() {
  const [open, setOpen] = useState(false);
  const tasks = useTaskStore((state) => state.tasks);
  const toggleCompleted = useTaskStore((state) => state.toggleCompleted);
  const deleteTask = useTaskStore((state) => state.deleteTask);
  const clearCompleted = useTaskStore((state) => state.clearCompleted);
  const completed = sortedCompletedTasks(tasks);

  if (completed.length === 0) return null;

  return (
    <div className="mt-4 border-t border-edge pt-3">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center gap-1.5 text-xs text-muted transition-colors hover:text-foreground"
      >
        <ChevronRight
          size={13}
          className={`transition-transform ${open ? "rotate-90" : ""}`}
        />
        Completed ({completed.length})
      </button>
      {open ? (
        <>
          <ul className="mt-2 flex flex-col">
            {completed.map((task) => (
              <li
                key={task.id}
                className="group flex items-center gap-2 rounded-md py-[var(--row-pad-y)] pl-2 pr-1"
              >
                <button
                  type="button"
                  role="checkbox"
                  aria-checked="true"
                  aria-label={`Restore "${task.title}"`}
                  title="Restore to active"
                  onClick={() => toggleCompleted(task.id)}
                  className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-muted text-background transition-colors hover:bg-foreground"
                >
                  <Check size={10} />
                </button>
                <span className="min-w-0 flex-1 truncate text-sm text-muted line-through">
                  {task.title}
                </span>
                <button
                  type="button"
                  aria-label={`Delete "${task.title}"`}
                  onClick={() => deleteTask(task.id)}
                  className="rounded p-1 text-muted opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 hover:text-foreground"
                >
                  <Trash2 size={13} />
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={clearCompleted}
            className="mt-2 text-xs text-muted underline-offset-2 transition-colors hover:text-foreground hover:underline"
          >
            Clear completed
          </button>
        </>
      ) : null}
    </div>
  );
}
