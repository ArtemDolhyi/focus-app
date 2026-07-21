import { describe, expect, it } from "vitest";
import { SOUNDS } from "../constants";
import { renderSoundscape } from "../soundscapes";

// A low sample rate keeps rendering fast; the DSP is rate-independent.
const SAMPLE_RATE = 8000;

function rms(data: Float32Array): number {
  let sum = 0;
  for (let i = 0; i < data.length; i += 1) sum += data[i] * data[i];
  return Math.sqrt(sum / data.length);
}

describe("renderSoundscape", () => {
  it.each(SOUNDS.map((sound) => [sound.id]))(
    "renders a valid, audible stereo loop for %s",
    (id) => {
      const { left, right } = renderSoundscape(id, SAMPLE_RATE);
      expect(left.length).toBeGreaterThan(SAMPLE_RATE);
      expect(right.length).toBe(left.length);
      for (const channel of [left, right]) {
        for (let i = 0; i < channel.length; i += 1) {
          expect(Number.isFinite(channel[i])).toBe(true);
          expect(Math.abs(channel[i])).toBeLessThanOrEqual(1);
        }
        expect(rms(channel)).toBeGreaterThan(0.001);
      }
    },
  );

  it("keeps the binaural carriers offset between ears", () => {
    const { left, right } = renderSoundscape("binaural", SAMPLE_RATE);
    // Different carrier frequencies produce decorrelated channels.
    let diff = 0;
    for (let i = 0; i < left.length; i += 1) diff += Math.abs(left[i] - right[i]);
    expect(diff / left.length).toBeGreaterThan(0.01);
  });
});
