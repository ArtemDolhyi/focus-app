import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEFAULT_SETTINGS, STORAGE_VERSION, storageKey } from "../lib/constants";
import { appStorage } from "../lib/storage";
import { sanitizeSettingsPatch } from "../lib/validation";
import type { SettingsValues } from "../types/settings";

interface SettingsState extends SettingsValues {
  update: (patch: Partial<SettingsValues>) => void;
  restoreDefaults: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,
      update: (patch) => set(sanitizeSettingsPatch(patch)),
      restoreDefaults: () => set({ ...DEFAULT_SETTINGS }),
    }),
    {
      name: storageKey("settings"),
      version: STORAGE_VERSION,
      storage: appStorage,
      partialize: (state) => {
        const values: Record<string, unknown> = { ...state };
        delete values.update;
        delete values.restoreDefaults;
        return values as unknown as SettingsValues;
      },
      merge: (persisted, current) => ({
        ...current,
        ...sanitizeSettingsPatch((persisted ?? {}) as Partial<SettingsValues>),
      }),
    },
  ),
);
