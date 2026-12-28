// Deterministic maths for the Three.js layer.
//
// Everything here is a pure function of its arguments: no clock, no Math.random, no
// environment. A scene that builds its randomness from `hash01` and its motion from the
// frame number gives the same pixels on every render, on every machine, in both formats.

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export const clamp01 = (v: number) => clamp(v, 0, 1);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** 0..1 over [a, b], clamped. The workhorse for frame-driven animation. */
export const track = (v: number, a: number, b: number) => clamp01((v - a) / (b - a || 1));

export const smoothstep = (t: number) => {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
};

export const easeInOut = (t: number) => {
  const x = clamp01(t);
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
};

export const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);

/** A 32-bit integer hash. Same input, same output, on every platform. */
export const hash32 = (n: number) => {
  let x = n | 0;
  x = Math.imul(x ^ (x >>> 16), 0x7feb352d);
  x = Math.imul(x ^ (x >>> 15), 0x846ca68b);
  return (x ^ (x >>> 16)) >>> 0;
};

/** Deterministic 0..1 from an integer stream: (seed, index). Replaces Math.random(). */
export const hash01 = (seed: number, index: number) => hash32(Math.imul(seed | 0, 374761393) + Math.imul(index | 0, 668265263)) / 4294967296;

/** Deterministic number in [a, b). */
export const hashRange = (seed: number, index: number, a: number, b: number) => a + (b - a) * hash01(seed, index);

/** Deterministic signed number in [-a, a). */
export const hashSpread = (seed: number, index: number, a: number) => (hash01(seed, index) * 2 - 1) * a;

/** Wrap v into [lo, hi). Used to loop drifting particles without a clock. */
export const wrap = (v: number, lo: number, hi: number) => {
  const span = hi - lo;
  return lo + ((((v - lo) % span) + span) % span);
};

/** One cycle of a sine at hz cycles per second of scene time. */
export const wave = (t: number, hz: number, phase = 0) => Math.sin((t * hz + phase) * Math.PI * 2);
