import { useEffect } from "react";
import { useAudioStore } from "../stores/audioStore";
import { useTimerStore } from "../stores/timerStore";
import { useUiStore } from "../stores/uiStore";

export const NEW_TASK_INPUT_ID = "new-task-input";

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable
  );
}

export function useKeyboardShortcuts(): void {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      if (event.key === "Escape") {
        if (isTypingTarget(event.target)) return;
        if (useUiStore.getState().closeTop()) event.preventDefault();
        return;
      }
      if (isTypingTarget(event.target)) return;

      const timer = useTimerStore.getState();
      switch (event.key) {
        case " ":
          event.preventDefault();
          if (timer.status === "running") timer.pause();
          else timer.start();
          break;
        case "r":
        case "R":
          timer.reset();
          break;
        case "s":
        case "S":
          timer.skip();
          break;
        case "n":
        case "N": {
          event.preventDefault();
          // On small screens the input lives in the tasks drawer.
          const input = document.getElementById(NEW_TASK_INPUT_ID);
          if (input) {
            input.focus();
          } else {
            useUiStore.getState().setTasksDrawerOpen(true);
            window.setTimeout(
              () => document.getElementById(NEW_TASK_INPUT_ID)?.focus(),
              50,
            );
          }
          break;
        }
        case "1":
          timer.setMode("work");
          break;
        case "2":
          timer.setMode("shortBreak");
          break;
        case "3":
          timer.setMode("longBreak");
          break;
        case "m":
        case "M":
          useAudioStore.getState().toggleMute();
          break;
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
}
