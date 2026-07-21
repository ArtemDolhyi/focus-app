import { useEffect } from "react";
import { useTimerStore } from "../stores/timerStore";

/**
 * Drives the timestamp-based timer: restores persisted state on mount, ticks
 * on an interval, and resyncs immediately when the tab regains visibility so
 * throttled timers and sleep never drift the clock.
 */
export function useTimer(): void {
  useEffect(() => {
    useTimerStore.getState().hydrate();
    const interval = window.setInterval(() => {
      useTimerStore.getState().tick();
    }, 500);
    const resync = () => useTimerStore.getState().tick();
    document.addEventListener("visibilitychange", resync);
    window.addEventListener("focus", resync);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", resync);
      window.removeEventListener("focus", resync);
    };
  }, []);
}
