import type { TimerMode } from "../types/timer";

export function notificationsSupported(): boolean {
  return typeof window !== "undefined" && "Notification" in window;
}

export function notificationPermission(): NotificationPermission | "unsupported" {
  return notificationsSupported() ? Notification.permission : "unsupported";
}

/** Asks for permission (only ever called from an explicit settings toggle). */
export async function requestNotificationPermission(): Promise<boolean> {
  if (!notificationsSupported()) return false;
  if (Notification.permission === "granted") return true;
  if (Notification.permission === "denied") return false;
  try {
    return (await Notification.requestPermission()) === "granted";
  } catch {
    return false;
  }
}

const MODE_LABELS: Record<TimerMode, string> = {
  work: "Work session",
  shortBreak: "Short break",
  longBreak: "Long break",
};

export function notifySessionComplete(completed: TimerMode, next: TimerMode): void {
  if (!notificationsSupported() || Notification.permission !== "granted") return;
  const title = `${MODE_LABELS[completed]} complete`;
  const body =
    next === "work"
      ? "Time to get back to work."
      : `Time for a ${MODE_LABELS[next].toLowerCase()}.`;
  try {
    new Notification(title, { body, silent: true });
  } catch {
    // Some platforms restrict constructing notifications; fail silently.
  }
}
