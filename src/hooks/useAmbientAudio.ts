import { useEffect } from "react";
import { ambientAudio } from "../lib/ambientAudio";
import { useAudioStore } from "../stores/audioStore";

/** Syncs the audio store's declarative state to the Web Audio engine. */
export function useAmbientAudio(): void {
  const selected = useAudioStore((state) => state.selected);
  const playing = useAudioStore((state) => state.playing);
  const volume = useAudioStore((state) => state.volume);
  const muted = useAudioStore((state) => state.muted);

  useEffect(() => {
    if (playing && selected) {
      const { volume: v, muted: m } = useAudioStore.getState();
      void ambientAudio.play(selected, m ? 0 : v).then((ok) => {
        if (!ok) useAudioStore.getState().markUnavailable(selected);
      });
    } else {
      ambientAudio.stop();
    }
  }, [playing, selected]);

  useEffect(() => {
    ambientAudio.setVolume(muted ? 0 : volume);
  }, [volume, muted]);

  useEffect(() => () => ambientAudio.stop(false), []);
}
