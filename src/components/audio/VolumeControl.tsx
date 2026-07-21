import { Volume2, VolumeX } from "lucide-react";
import { IconButton } from "../common/IconButton";
import { useAudioStore } from "../../stores/audioStore";

export function VolumeControl() {
  const volume = useAudioStore((state) => state.volume);
  const muted = useAudioStore((state) => state.muted);
  const setVolume = useAudioStore((state) => state.setVolume);
  const toggleMute = useAudioStore((state) => state.toggleMute);

  return (
    <div className="flex items-center gap-2">
      <IconButton label={muted ? "Unmute" : "Mute"} onClick={toggleMute}>
        {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
      </IconButton>
      <input
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={muted ? 0 : volume}
        onChange={(event) => {
          const value = Number(event.target.value);
          setVolume(value);
          if (muted && value > 0) toggleMute();
        }}
        aria-label="Ambient volume"
        className="w-20 sm:w-24"
      />
    </div>
  );
}
