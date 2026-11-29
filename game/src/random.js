// A tiny seeded generator (mulberry32). The night sky, the lantern
// fragments and every starting angle come from one fixed seed, so the same
// seed always deals the same sky: the game is replayable and the
// screenshots are reproducible, with no unseeded random anywhere.
export function mulberry32(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick a value in [min, max) from a seeded stream.
export function range(random, min, max) {
  return min + random() * (max - min);
}

// A starting angle well away from home: in [min, max) but never inside
// `exclusion` degrees of zero, so no piece begins already settled.
export function awayFromZero(random, min, max, exclusion) {
  let value = range(random, min, max);
  if (Math.abs(value) < exclusion) value += value >= 0 ? exclusion : -exclusion;
  return value;
}

// Turn any seed text into a number, so `?seed=night` still deals one
// fixed sky instead of falling back to the default.
export function hashSeed(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}
