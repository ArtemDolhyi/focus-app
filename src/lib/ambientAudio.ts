import { SOUNDS } from "./constants";
import { renderSoundscape } from "./soundscapes";
import type { SoundId } from "../types/audio";

const FADE_SECONDS = 0.4;

/**
 * Single-voice ambient audio engine built on the Web Audio API.
 * Sounds that declare a file are fetched and decoded from /sounds; when the
 * file is missing (or the sound is synthesis-only, like the focus category)
 * a procedural version is rendered locally, so every sound works without
 * audio assets. All playback loops and fades in/out; play() resolves false
 * instead of throwing when a sound cannot be produced at all.
 */
class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private source: AudioBufferSourceNode | null = null;
  private gain: GainNode | null = null;
  private buffers = new Map<SoundId, AudioBuffer>();
  private playToken = 0;

  private getContext(): AudioContext | null {
    if (typeof window === "undefined" || !("AudioContext" in window)) return null;
    if (!this.ctx) this.ctx = new AudioContext();
    return this.ctx;
  }

  private synthesize(ctx: AudioContext, id: SoundId): AudioBuffer {
    const { left, right } = renderSoundscape(id, ctx.sampleRate);
    const buffer = ctx.createBuffer(2, left.length, ctx.sampleRate);
    buffer.copyToChannel(left, 0);
    buffer.copyToChannel(right, 1);
    return buffer;
  }

  private async loadBuffer(id: SoundId): Promise<AudioBuffer> {
    const cached = this.buffers.get(id);
    if (cached) return cached;
    const ctx = this.getContext();
    if (!ctx) throw new Error("Web Audio unavailable");
    const definition = SOUNDS.find((sound) => sound.id === id);
    if (!definition) throw new Error(`Unknown sound: ${id}`);

    let buffer: AudioBuffer | null = null;
    if (definition.file) {
      // A real recording takes precedence over the synthesized version.
      try {
        const url = `${import.meta.env.BASE_URL}sounds/${definition.file}`;
        const response = await fetch(url);
        if (response.ok) {
          buffer = await ctx.decodeAudioData(await response.arrayBuffer());
        }
      } catch {
        buffer = null;
      }
    }
    buffer ??= this.synthesize(ctx, id);
    this.buffers.set(id, buffer);
    return buffer;
  }

  private stopCurrentSource(fade: boolean): void {
    const { ctx, source, gain } = this;
    this.source = null;
    this.gain = null;
    if (!ctx || !source || !gain) return;
    const stopAt = fade ? ctx.currentTime + FADE_SECONDS : ctx.currentTime;
    try {
      gain.gain.cancelScheduledValues(ctx.currentTime);
      gain.gain.setValueAtTime(gain.gain.value, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0, stopAt);
      source.stop(stopAt + 0.05);
    } catch {
      // Source may already be stopped.
    }
  }

  /** Starts (or switches to) a sound. Resolves false if it cannot be played. */
  async play(id: SoundId, volume: number): Promise<boolean> {
    const token = ++this.playToken;
    const ctx = this.getContext();
    if (!ctx) return false;
    if (ctx.state === "suspended") {
      try {
        await ctx.resume();
      } catch {
        return false;
      }
    }
    let buffer: AudioBuffer;
    try {
      buffer = await this.loadBuffer(id);
    } catch {
      return false;
    }
    // A newer play()/stop() superseded this request while the file decoded.
    if (token !== this.playToken) return true;

    this.stopCurrentSource(true);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + FADE_SECONDS);
    source.connect(gain);
    gain.connect(ctx.destination);
    source.start();
    this.source = source;
    this.gain = gain;
    return true;
  }

  setVolume(volume: number): void {
    if (!this.ctx || !this.gain) return;
    this.gain.gain.setTargetAtTime(Math.max(0, volume), this.ctx.currentTime, 0.05);
  }

  stop(fade = true): void {
    this.playToken += 1;
    this.stopCurrentSource(fade);
  }
}

export const ambientAudio = new AmbientAudioEngine();
