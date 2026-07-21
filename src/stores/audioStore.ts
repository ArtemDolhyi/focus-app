import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SOUNDS, STORAGE_VERSION, storageKey } from "../lib/constants";
import { appStorage } from "../lib/storage";
import { clampFraction } from "../lib/validation";
import type { SoundId } from "../types/audio";

interface AudioState {
  selected: SoundId | null;
  playing: boolean;
  volume: number;
  muted: boolean;
  /** Sounds whose files failed to load this session (not persisted). */
  unavailable: SoundId[];
  select: (id: SoundId) => void;
  togglePlay: () => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  markUnavailable: (id: SoundId) => void;
  stop: () => void;
  resetForToday: () => void;
}

export const useAudioStore = create<AudioState>()(
  persist(
    (set, get) => ({
      selected: null,
      playing: false,
      volume: 0.5,
      muted: false,
      unavailable: [],

      select: (id) => {
        if (get().unavailable.includes(id)) return;
        if (get().selected === id) {
          set({ playing: !get().playing });
        } else {
          set({ selected: id, playing: true });
        }
      },

      togglePlay: () => {
        if (!get().selected) return;
        set((state) => ({ playing: !state.playing }));
      },

      setVolume: (volume) => set({ volume: clampFraction(volume, 0.5) }),

      toggleMute: () => set((state) => ({ muted: !state.muted })),

      markUnavailable: (id) =>
        set((state) => ({
          unavailable: state.unavailable.includes(id)
            ? state.unavailable
            : [...state.unavailable, id],
          playing: state.selected === id ? false : state.playing,
        })),

      stop: () => set({ playing: false }),

      resetForToday: () => set({ selected: null, playing: false }),
    }),
    {
      name: storageKey("audio"),
      version: STORAGE_VERSION,
      storage: appStorage,
      // Playback never resumes on load: browsers require a user gesture first.
      partialize: (state) => ({
        selected: state.selected,
        volume: state.volume,
        muted: state.muted,
      }),
      merge: (persisted, current) => {
        const stored = (persisted ?? {}) as Partial<
          Pick<AudioState, "selected" | "volume" | "muted">
        >;
        return {
          ...current,
          // Drop selections for sounds that no longer exist (e.g. removed ids).
          selected: SOUNDS.some((sound) => sound.id === stored.selected)
            ? (stored.selected ?? null)
            : null,
          volume: clampFraction(stored.volume, current.volume),
          muted: stored.muted === true,
        };
      },
    },
  ),
);
