import type { SoundId } from "../types/audio";

/**
 * Procedural soundscape synthesis. Every ambient sound in the app can be
 * rendered locally as a seamless stereo loop, so the app needs no audio
 * files at all. Real recordings in /public/sounds override these.
 *
 * Techniques: filtered noise beds (one-pole filters), grain events written
 * with loop wraparound (rain droplets, fire crackles, bird chirps), and for
 * the focus category, chords whose oscillator and LFO frequencies are
 * quantized to whole cycles per loop so the loop point is inaudible.
 */

export interface StereoData {
  left: Float32Array;
  right: Float32Array;
}

const rand = (min: number, max: number) => min + Math.random() * (max - min);

/** One-pole lowpass; highpass is taken as input minus lowpass. */
class Lowpass {
  private y = 0;
  private readonly a: number;
  constructor(cutoffHz: number, sampleRate: number) {
    this.a = 1 - Math.exp((-2 * Math.PI * cutoffHz) / sampleRate);
  }
  process(x: number): number {
    this.y += this.a * (x - this.y);
    return this.y;
  }
}

function makeBrown(): () => number {
  let last = 0;
  return () => {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    return last * 3.5;
  };
}

/** Paul Kellet's economy pink noise filter. */
function makePink(): () => number {
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  return () => {
    const white = Math.random() * 2 - 1;
    b0 = 0.99765 * b0 + white * 0.099046;
    b1 = 0.963 * b1 + white * 0.2965164;
    b2 = 0.57 * b2 + white * 1.0526913;
    return (b0 + b1 + b2 + white * 0.1848) * 0.28;
  };
}

/**
 * Renders `loop + fade` samples of a continuous texture, then crossfades the
 * tail into the head so filtered-noise loops have no seam.
 */
function renderFolded(
  loopSamples: number,
  fadeSamples: number,
  fill: (write: (i: number, value: number) => void, total: number) => void,
): Float32Array {
  const total = loopSamples + fadeSamples;
  const data = new Float32Array(total);
  fill((i, value) => {
    data[i] = value;
  }, total);
  const out = new Float32Array(loopSamples);
  out.set(data.subarray(0, loopSamples));
  for (let i = 0; i < fadeSamples; i += 1) {
    const w = i / fadeSamples;
    out[i] = out[i] * w + data[loopSamples + i] * (1 - w);
  }
  return out;
}

/** Adds a short grain into a loop, wrapping around the loop boundary. */
function addGrain(
  target: Float32Array,
  startSample: number,
  length: number,
  sampleAt: (i: number) => number,
): void {
  for (let i = 0; i < length; i += 1) {
    target[(startSample + i) % target.length] += sampleAt(i);
  }
}

function normalize(channels: Float32Array[], ceiling = 0.9): void {
  let peak = 0;
  for (const data of channels) {
    for (let i = 0; i < data.length; i += 1) {
      const v = Math.abs(data[i]);
      if (v > peak) peak = v;
    }
  }
  if (peak > ceiling && peak > 0) {
    const scale = ceiling / peak;
    for (const data of channels) {
      for (let i = 0; i < data.length; i += 1) data[i] *= scale;
    }
  }
}

// --- Nature -----------------------------------------------------------------

function rainChannel(fs: number, seconds: number, brightness: number): Float32Array {
  const loop = Math.round(seconds * fs);
  const fade = Math.round(0.15 * fs);
  const out = renderFolded(loop, fade, (write, total) => {
    const lpHigh = new Lowpass(5200 * brightness, fs);
    const lpLow = new Lowpass(320, fs);
    for (let i = 0; i < total; i += 1) {
      const white = Math.random() * 2 - 1;
      const band = lpHigh.process(white);
      write(i, (band - lpLow.process(band)) * 0.19);
    }
  });
  const droplets = Math.round(seconds * 110);
  for (let d = 0; d < droplets; d += 1) {
    const freq = rand(1800, 6800);
    const dur = rand(0.003, 0.012);
    const length = Math.round(dur * fs);
    const amp = rand(0.015, 0.06);
    const tau = dur / 4;
    addGrain(out, Math.floor(Math.random() * loop), length, (i) => {
      const t = i / fs;
      return Math.sin(2 * Math.PI * freq * t) * Math.exp(-t / tau) * amp;
    });
  }
  return out;
}

function renderRain(fs: number): StereoData {
  return { left: rainChannel(fs, 12, 1), right: rainChannel(fs, 12, 1) };
}

function campfireChannel(fs: number, seconds: number): Float32Array {
  const loop = Math.round(seconds * fs);
  const fade = Math.round(0.15 * fs);
  const out = renderFolded(loop, fade, (write, total) => {
    const brown = makeBrown();
    const lp = new Lowpass(340, fs);
    for (let i = 0; i < total; i += 1) {
      write(i, lp.process(brown()) * 0.35);
    }
  });
  const crackles = Math.round(seconds * 7);
  for (let c = 0; c < crackles; c += 1) {
    const dur = rand(0.004, 0.025);
    const length = Math.round(dur * fs);
    const amp = rand(0.06, 0.22);
    const tau = dur / 3;
    const lp = new Lowpass(1100, fs);
    addGrain(out, Math.floor(Math.random() * loop), length, (i) => {
      const t = i / fs;
      const white = Math.random() * 2 - 1;
      return (white - lp.process(white)) * Math.exp(-t / tau) * amp;
    });
  }
  const pops = Math.round(seconds * 1.1);
  for (let p = 0; p < pops; p += 1) {
    const freq = rand(120, 320);
    const dur = rand(0.02, 0.06);
    const length = Math.round(dur * fs);
    const amp = rand(0.08, 0.18);
    addGrain(out, Math.floor(Math.random() * loop), length, (i) => {
      const t = i / fs;
      return Math.sin(2 * Math.PI * freq * t) * Math.exp(-t / (dur / 3)) * amp;
    });
  }
  return out;
}

function renderCampfire(fs: number): StereoData {
  return { left: campfireChannel(fs, 12), right: campfireChannel(fs, 12) };
}

function oceanChannel(fs: number, seconds: number, phase: number): Float32Array {
  const loop = Math.round(seconds * fs);
  const fade = Math.round(0.2 * fs);
  return renderFolded(loop, fade, (write, total) => {
    const brown = makeBrown();
    const lpDeep = new Lowpass(620, fs);
    const lpWash = new Lowpass(1900, fs);
    for (let i = 0; i < total; i += 1) {
      const t = i / fs;
      // Wave periods divide the 24s loop exactly (3 and 2 cycles).
      const env = Math.max(
        0,
        0.35 +
          0.3 * Math.sin((2 * Math.PI * t) / 8 + phase) +
          0.35 * Math.sin((2 * Math.PI * t) / 12 + 1.7 + phase),
      );
      const deep = lpDeep.process(brown()) * env * 0.4;
      const white = Math.random() * 2 - 1;
      const wash = lpWash.process(white) * Math.max(0, env - 0.45) * 0.22;
      write(i, deep + wash);
    }
  });
}

function renderOcean(fs: number): StereoData {
  return { left: oceanChannel(fs, 24, 0), right: oceanChannel(fs, 24, 0.35) };
}

function forestBase(fs: number, seconds: number): Float32Array {
  const loop = Math.round(seconds * fs);
  const fade = Math.round(0.15 * fs);
  return renderFolded(loop, fade, (write, total) => {
    const lpWind = new Lowpass(260, fs);
    const lpLeaf = new Lowpass(1300, fs);
    for (let i = 0; i < total; i += 1) {
      const t = i / fs;
      // Gust periods divide the 20s loop exactly (2 and 3 cycles).
      const gust =
        0.55 +
        0.25 * Math.sin((2 * Math.PI * t) / 10) +
        0.2 * Math.sin((2 * Math.PI * t * 3) / 20 + 0.8);
      const white = Math.random() * 2 - 1;
      const wind = lpWind.process(white) * gust * 0.3;
      const leaves = (white - lpLeaf.process(white)) * gust * gust * 0.016;
      write(i, wind + leaves);
    }
  });
}

function renderForest(fs: number): StereoData {
  const seconds = 20;
  const left = forestBase(fs, seconds);
  const right = forestBase(fs, seconds);
  const loop = left.length;
  for (let b = 0; b < 7; b += 1) {
    const start = Math.floor(Math.random() * loop);
    const dur = rand(0.12, 0.35);
    const length = Math.round(dur * fs);
    const f0 = rand(2400, 4200);
    const sweep = rand(-1500, 1500);
    const amp = rand(0.025, 0.06);
    const pan = Math.random();
    const chirp = (i: number) => {
      const t = i / fs;
      const progress = t / dur;
      const freq = f0 + sweep * progress + 260 * Math.sin(2 * Math.PI * 36 * t);
      return Math.sin(2 * Math.PI * freq * t) * Math.sin(Math.PI * progress) ** 2 * amp;
    };
    addGrain(left, start, length, (i) => chirp(i) * (1 - pan));
    addGrain(right, start, length, (i) => chirp(i) * pan);
  }
  return { left, right };
}

function renderThunderstorm(fs: number): StereoData {
  const seconds = 30;
  const left = rainChannel(fs, seconds, 0.8);
  const right = rainChannel(fs, seconds, 0.8);
  for (const [channel, phase] of [
    [left, 0],
    [right, 0.9],
  ] as const) {
    for (const startSeconds of [5, 19.5]) {
      const dur = 6;
      const length = Math.round(dur * fs);
      const brown = makeBrown();
      const lp = new Lowpass(145, fs);
      addGrain(channel, Math.round(startSeconds * fs), length, (i) => {
        const t = i / fs;
        const env = (1 - Math.exp(-t * 6)) * Math.exp(-t / 2.2);
        const roll = 0.55 + 0.45 * Math.sin(2 * Math.PI * 0.8 * t + phase);
        return lp.process(brown()) * env * roll * 1.5;
      });
    }
  }
  return { left, right };
}

// --- Noise ------------------------------------------------------------------

function noiseChannel(fs: number, source: () => number): Float32Array {
  const loop = Math.round(4 * fs);
  const fade = Math.round(0.1 * fs);
  return renderFolded(loop, fade, (write, total) => {
    for (let i = 0; i < total; i += 1) write(i, source() * 0.3);
  });
}

function renderNoise(fs: number, color: "brown" | "pink"): StereoData {
  const make = color === "brown" ? makeBrown : makePink;
  return { left: noiseChannel(fs, make()), right: noiseChannel(fs, make()) };
}

// --- Focus ------------------------------------------------------------------

/** Quantizes a frequency to whole cycles per loop so loops are seamless. */
const quantize = (freq: number, loopSeconds: number) =>
  Math.max(1, Math.round(freq * loopSeconds)) / loopSeconds;

interface PadNote {
  freq: number;
  amp: number;
  /** LFO cycles per loop (integer keeps the loop seamless). */
  lfoCycles: number;
  lfoPhase: number;
}

function padChannel(
  fs: number,
  seconds: number,
  notes: PadNote[],
  detuneCycles: number,
  phaseOffset: number,
): Float32Array {
  const total = Math.round(seconds * fs);
  const out = new Float32Array(total);
  const detune = detuneCycles / seconds;
  for (const note of notes) {
    const freq = quantize(note.freq, seconds);
    for (let i = 0; i < total; i += 1) {
      const t = i / fs;
      const lfo =
        0.72 +
        0.28 * Math.sin((2 * Math.PI * note.lfoCycles * t) / seconds + note.lfoPhase + phaseOffset);
      const a = Math.sin(2 * Math.PI * (freq - detune) * t);
      const b = Math.sin(2 * Math.PI * (freq + detune) * t + phaseOffset);
      const octave = 0.22 * Math.sin(2 * Math.PI * freq * 2 * t + phaseOffset);
      out[i] += (a + b + octave) * 0.5 * note.amp * lfo;
    }
  }
  return out;
}

function airBed(fs: number, loopSamples: number, cutoff: number, amp: number): Float32Array {
  const fade = Math.round(0.2 * fs);
  return renderFolded(loopSamples, fade, (write, total) => {
    const pink = makePink();
    const lp = new Lowpass(cutoff, fs);
    for (let i = 0; i < total; i += 1) write(i, lp.process(pink()) * amp);
  });
}

function mixInto(target: Float32Array, source: Float32Array): Float32Array {
  for (let i = 0; i < target.length; i += 1) target[i] += source[i % source.length];
  return target;
}

/** Dark, slowly-breathing drone in A minor — deep-work wallpaper. */
function renderDeepFocus(fs: number): StereoData {
  const seconds = 24;
  const notes: PadNote[] = [
    { freq: 55, amp: 0.2, lfoCycles: 1, lfoPhase: 0 },
    { freq: 110, amp: 0.15, lfoCycles: 2, lfoPhase: 1.2 },
    { freq: 130.81, amp: 0.11, lfoCycles: 1, lfoPhase: 2.5 },
    { freq: 164.81, amp: 0.11, lfoCycles: 3, lfoPhase: 4.1 },
    { freq: 246.94, amp: 0.045, lfoCycles: 2, lfoPhase: 5.3 },
  ];
  const left = padChannel(fs, seconds, notes, 3, 0);
  const right = padChannel(fs, seconds, notes, 3, 0.6);
  const loop = left.length;
  mixInto(left, airBed(fs, loop, 950, 0.05));
  mixInto(right, airBed(fs, loop, 950, 0.05));
  return { left, right };
}

/** Warmer chord with a soft half-time pulse and airy swells. */
function renderFlow(fs: number): StereoData {
  const seconds = 16;
  const notes: PadNote[] = [
    { freq: 73.42, amp: 0.16, lfoCycles: 1, lfoPhase: 0 },
    { freq: 146.83, amp: 0.12, lfoCycles: 2, lfoPhase: 1.1 },
    { freq: 185, amp: 0.09, lfoCycles: 1, lfoPhase: 2.8 },
    { freq: 220, amp: 0.09, lfoCycles: 2, lfoPhase: 4.4 },
    { freq: 329.63, amp: 0.04, lfoCycles: 4, lfoPhase: 0.7 },
  ];
  const left = padChannel(fs, seconds, notes, 2, 0);
  const right = padChannel(fs, seconds, notes, 2, 0.5);
  const loop = left.length;

  const pulse = new Float32Array(loop);
  const beatSamples = Math.round(2 * fs);
  for (let start = 0; start < loop; start += beatSamples) {
    addGrain(pulse, start, Math.round(0.3 * fs), (i) => {
      const t = i / fs;
      const env = Math.min(1, t / 0.012) * Math.exp(-t / 0.09);
      return Math.sin(2 * Math.PI * 55 * t) * env * 0.14;
    });
  }
  const swell = renderFolded(loop, Math.round(0.2 * fs), (write, total) => {
    const lp = new Lowpass(900, fs);
    for (let i = 0; i < total; i += 1) {
      const t = i / fs;
      const white = Math.random() * 2 - 1;
      const env = Math.sin((Math.PI * (t % 8)) / 8) ** 3;
      write(i, lp.process(white) * env * 0.028);
    }
  });
  mixInto(left, pulse);
  mixInto(right, pulse);
  mixInto(left, swell);
  mixInto(right, swell);
  return { left, right };
}

/** 200/204 Hz carriers (4 Hz offset between ears) over a soft pink bed. */
function renderBinaural(fs: number): StereoData {
  const seconds = 12;
  const total = Math.round(seconds * fs);
  const left = new Float32Array(total);
  const right = new Float32Array(total);
  for (let i = 0; i < total; i += 1) {
    const t = i / fs;
    const lfo = 0.9 + 0.1 * Math.sin((2 * Math.PI * t) / seconds);
    left[i] = Math.sin(2 * Math.PI * 200 * t) * 0.1 * lfo;
    right[i] = Math.sin(2 * Math.PI * 204 * t) * 0.1 * lfo;
  }
  mixInto(left, airBed(fs, total, 850, 0.035));
  mixInto(right, airBed(fs, total, 850, 0.035));
  return { left, right };
}

// ----------------------------------------------------------------------------

export function renderSoundscape(id: SoundId, sampleRate: number): StereoData {
  let data: StereoData;
  switch (id) {
    case "rain":
      data = renderRain(sampleRate);
      break;
    case "campfire":
      data = renderCampfire(sampleRate);
      break;
    case "forest":
      data = renderForest(sampleRate);
      break;
    case "ocean":
      data = renderOcean(sampleRate);
      break;
    case "thunderstorm":
      data = renderThunderstorm(sampleRate);
      break;
    case "brown-noise":
      data = renderNoise(sampleRate, "brown");
      break;
    // The remaining ids are normally file-backed; these synth versions are
    // only used as a fallback if their audio file is ever missing.
    case "deep-focus":
    case "meditation":
    case "space":
    case "space-2":
    case "space-3":
      data = renderDeepFocus(sampleRate);
      break;
    case "flow":
    case "deep-techno":
    case "techno-2":
    case "techno-3":
    case "techno-4":
    case "techno-5":
    case "techno-6":
    case "techno-7":
    case "organ":
    case "violin":
    case "piano":
    case "electric-guitar":
    case "acoustic-guitar":
      data = renderFlow(sampleRate);
      break;
    case "binaural":
      data = renderBinaural(sampleRate);
      break;
  }
  normalize([data.left, data.right]);
  return data;
}
