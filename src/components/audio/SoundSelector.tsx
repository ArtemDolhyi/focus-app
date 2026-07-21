import { SOUNDS } from "../../lib/constants";
import { useAudioStore } from "../../stores/audioStore";
import type { SoundCategory } from "../../types/audio";

const CATEGORY_LABELS: Record<SoundCategory, string> = {
  focus: "Focus",
  beats: "Beats",
  space: "Space",
  instruments: "Instruments",
  nature: "Nature",
  noise: "Noise",
};

const CATEGORY_ORDER: SoundCategory[] = [
  "focus",
  "beats",
  "space",
  "instruments",
  "nature",
  "noise",
];

export function SoundSelector() {
  const selected = useAudioStore((state) => state.selected);
  const playing = useAudioStore((state) => state.playing);
  const unavailable = useAudioStore((state) => state.unavailable);
  const select = useAudioStore((state) => state.select);

  return (
    <div className="flex min-w-0 items-center gap-3 overflow-x-auto [scrollbar-width:none]">
      {CATEGORY_ORDER.map((category, index) => (
        <div
          key={category}
          role="group"
          aria-label={`${CATEGORY_LABELS[category]} sounds`}
          className={`flex shrink-0 items-center gap-1 ${
            index > 0 ? "border-l border-edge pl-3" : ""
          }`}
        >
          <span
            aria-hidden="true"
            className="mr-1 text-[9px] uppercase tracking-[0.2em] text-muted/60"
          >
            {CATEGORY_LABELS[category]}
          </span>
          {SOUNDS.filter((sound) => sound.category === category).map((sound) => {
            const isSelected = selected === sound.id;
            const isUnavailable = unavailable.includes(sound.id);
            return (
              <button
                key={sound.id}
                type="button"
                onClick={() => select(sound.id)}
                disabled={isUnavailable}
                aria-pressed={isSelected}
                title={
                  isUnavailable ? `${sound.label} — audio unavailable` : sound.label
                }
                className={`shrink-0 whitespace-nowrap rounded-md px-2 py-1.5 text-xs transition-colors ${
                  isUnavailable
                    ? "cursor-not-allowed text-muted/40 line-through"
                    : isSelected
                      ? "text-foreground"
                      : "text-muted hover:text-foreground"
                }`}
              >
                {sound.label}
                <span
                  aria-hidden="true"
                  className={`mx-auto mt-0.5 block h-px w-4 ${
                    isSelected ? (playing ? "bg-accent" : "bg-muted") : ""
                  }`}
                />
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
