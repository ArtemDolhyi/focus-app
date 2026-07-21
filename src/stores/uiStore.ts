import { create } from "zustand";

interface UiState {
  settingsOpen: boolean;
  tasksDrawerOpen: boolean;
  statsDrawerOpen: boolean;
  setSettingsOpen: (open: boolean) => void;
  setTasksDrawerOpen: (open: boolean) => void;
  setStatsDrawerOpen: (open: boolean) => void;
  /** Closes the topmost open surface; returns false if nothing was open. */
  closeTop: () => boolean;
}

export const useUiStore = create<UiState>()((set, get) => ({
  settingsOpen: false,
  tasksDrawerOpen: false,
  statsDrawerOpen: false,
  setSettingsOpen: (open) => set({ settingsOpen: open }),
  setTasksDrawerOpen: (open) => set({ tasksDrawerOpen: open }),
  setStatsDrawerOpen: (open) => set({ statsDrawerOpen: open }),
  closeTop: () => {
    const state = get();
    if (state.settingsOpen) {
      set({ settingsOpen: false });
      return true;
    }
    if (state.tasksDrawerOpen || state.statsDrawerOpen) {
      set({ tasksDrawerOpen: false, statsDrawerOpen: false });
      return true;
    }
    return false;
  },
}));
