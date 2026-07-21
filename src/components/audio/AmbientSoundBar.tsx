import { Pause, Play, Settings } from "lucide-react";
import { IconButton } from "../common/IconButton";
import { useAudioStore } from "../../stores/audioStore";
import { useUiStore } from "../../stores/uiStore";
import { SoundSelector } from "./SoundSelector";
import { VolumeControl } from "./VolumeControl";

export function AmbientSoundBar() {
  const selected = useAudioStore((state) => state.selected);
  const playing = useAudioStore((state) => state.playing);
  const togglePlay = useAudioStore((state) => state.togglePlay);
  const openSettings = useUiStore((state) => state.setSettingsOpen);

  return (
    <footer className="flex h-16 shrink-0 items-center gap-2 border-t border-edge px-3 sm:gap-4 sm:px-4">
      <IconButton
        label={playing ? "Pause ambient sound" : "Play ambient sound"}
        onClick={togglePlay}
        disabled={!selected}
      >
        {playing ? <Pause size={16} /> : <Play size={16} />}
      </IconButton>
      <SoundSelector />
      <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
        <VolumeControl />
        <IconButton label="Open settings" onClick={() => openSettings(true)}>
          <Settings size={16} />
        </IconButton>
      </div>
    </footer>
  );
}
