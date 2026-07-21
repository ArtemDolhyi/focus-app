import { sortedActiveTasks, useTaskStore } from "../../stores/taskStore";
import { CompletedTasks } from "./CompletedTasks";
import { TaskInput } from "./TaskInput";
import { TaskList } from "./TaskList";

export function TaskPanel() {
  const activeCount = useTaskStore((state) => sortedActiveTasks(state.tasks).length);

  return (
    <section
      aria-label="Tasks"
      className="flex h-full w-full flex-col p-[var(--panel-pad)]"
    >
      <header className="mb-4 flex items-baseline justify-between">
        <h2 className="text-xs uppercase tracking-[0.25em] text-muted">Tasks</h2>
        {activeCount > 0 ? (
          <span className="text-xs text-muted">{activeCount}</span>
        ) : null}
      </header>
      <TaskInput />
      <div className="min-h-0 flex-1 overflow-y-auto pt-2">
        <TaskList />
        <CompletedTasks />
      </div>
    </section>
  );
}
