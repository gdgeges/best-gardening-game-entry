// rng.js - a tiny seeded random number generator (mulberry32).
// The whole game runs on one of these so a given seed always plays out
// exactly the same way: weather, sprout jitter and the playtest bot all
// stay deterministic across runs and machines.

export function createRng(seed) {
  let state = (seed >>> 0) || 1;
  return {
    // Next float in [0, 1).
    next() {
      state = (state + 0x6d2b79f5) >>> 0;
      let t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    // Integer in [0, n).
    below(n) {
      return Math.floor(this.next() * n);
    },
    // Float in [min, max).
    range(min, max) {
      return min + this.next() * (max - min);
    },
    // True with probability p.
    chance(p) {
      return this.next() < p;
    },
  };
}
