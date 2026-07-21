import { createJSONStorage, type StateStorage } from "zustand/middleware";
import { STORAGE_PREFIX } from "./constants";

/**
 * localStorage wrapper that never throws: corrupted JSON is discarded so
 * stores fall back to defaults, and quota/access errors degrade to an
 * in-memory map for the current session.
 */
const memoryFallback = new Map<string, string>();

const safeStorage: StateStorage = {
  getItem: (name) => {
    let raw: string | null = null;
    try {
      raw = localStorage.getItem(name);
    } catch {
      return memoryFallback.get(name) ?? null;
    }
    if (raw === null) return memoryFallback.get(name) ?? null;
    try {
      JSON.parse(raw);
      return raw;
    } catch {
      if (import.meta.env.DEV) {
        console.warn(`Discarding corrupted stored state for "${name}"`);
      }
      try {
        localStorage.removeItem(name);
      } catch {
        // Ignore: removal is best-effort.
      }
      return null;
    }
  },
  setItem: (name, value) => {
    try {
      localStorage.setItem(name, value);
    } catch {
      memoryFallback.set(name, value);
    }
  },
  removeItem: (name) => {
    memoryFallback.delete(name);
    try {
      localStorage.removeItem(name);
    } catch {
      // Ignore: removal is best-effort.
    }
  },
};

export const appStorage = createJSONStorage(() => safeStorage);

/** Removes every key belonging to this app. Used by "Clear all data". */
export function clearAllAppStorage(): void {
  memoryFallback.clear();
  try {
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (key?.startsWith(STORAGE_PREFIX)) keys.push(key);
    }
    keys.forEach((key) => localStorage.removeItem(key));
  } catch {
    // Storage unavailable; nothing to clear.
  }
}
