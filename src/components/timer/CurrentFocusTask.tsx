import { useTaskStore } from "../../stores/taskStore";

export function CurrentFocusTask() {
  const focusTask = useTaskStore((state) =>
    state.tasks.find((task) => task.id === state.focusTaskId),
  );

  if (!focusTask) {
    return <p className="text-sm text-muted">No task selected</p>;
  }
  return (
    <div className="flex max-w-md flex-col items-center gap-1 text-center">
      <span className="text-[11px] uppercase tracking-[0.25em] text-muted">
        Focusing on
      </span>
      <span className="truncate text-sm text-foreground sm:text-base">
        {focusTask.title}
      </span>
    </div>
  );
}
