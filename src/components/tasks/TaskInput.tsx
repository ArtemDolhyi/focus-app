import { useState } from "react";
import { Plus } from "lucide-react";
import { NEW_TASK_INPUT_ID } from "../../hooks/useKeyboardShortcuts";
import { useTaskStore } from "../../stores/taskStore";

export function TaskInput() {
  const [title, setTitle] = useState("");
  const addTask = useTaskStore((state) => state.addTask);

  const submit = () => {
    if (addTask(title)) setTitle("");
  };

  return (
    <form
      className="flex items-center gap-2 border-b border-edge pb-3"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <input
        id={NEW_TASK_INPUT_ID}
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            setTitle("");
            event.currentTarget.blur();
          }
        }}
        placeholder="Add a task"
        aria-label="New task title"
        autoComplete="off"
        className="min-w-0 flex-1 bg-transparent py-1.5 text-sm placeholder:text-muted focus:outline-none"
      />
      <button
        type="submit"
        aria-label="Add task"
        disabled={!title.trim()}
        className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted transition-colors hover:text-foreground disabled:opacity-30"
      >
        <Plus size={16} />
      </button>
    </form>
  );
}
