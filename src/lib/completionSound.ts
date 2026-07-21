let ctx: AudioContext | null = null;

/**
 * Plays a short two-note chime when a session completes. Synthesized with an
 * oscillator so no audio file is required; kept separate from ambient audio.
 */
export function playCompletionChime(volume: number): void {
  if (typeof window === "undefined" || !("AudioContext" in window)) return;
  try {
    if (!ctx) ctx = new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
    const now = ctx.currentTime;
    const notes = [
      { frequency: 880, at: 0 },
      { frequency: 1318.5, at: 0.18 },
    ];
    for (const note of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = note.frequency;
      const start = now + note.at;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(volume * 0.4, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.7);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.75);
    }
  } catch {
    // Audio is a nicety; never let it break session completion.
  }
}
