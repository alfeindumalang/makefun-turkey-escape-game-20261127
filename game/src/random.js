// Turkey Escape — a tiny seeded random generator.
// The game never calls Math.random: every obstacle, corn cluster and feather
// comes from this generator, so the same seed always builds the same farm.
// That keeps the screenshots reproducible and the play-tests repeatable.

export function makeRandom(seed) {
  let state = seed >>> 0;
  if (state === 0) state = 0x9e3779b9;
  return {
    // Next float in [0, 1).
    next() {
      state = (state + 0x6d2b79f5) >>> 0;
      let t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    // Next integer in [min, max] (both ends included).
    int(min, max) {
      return min + Math.floor(this.next() * (max - min + 1));
    },
    // Pick one entry from a list.
    pick(list) {
      return list[Math.floor(this.next() * list.length)];
    },
    // True with the given probability (0 to 1).
    chance(p) {
      return this.next() < p;
    },
  };
}
