// Fishing game rules and settings (see app/fishing-game-brief.md).
// Fish are always thrown back. Every now and then the line brings up a school supply instead.
import { FISH, SUPPLIES } from './fishing-art.js';

export const FISHING = {
  roundSeconds: 60,
  // Chance that a catch is a school supply rather than a fish: about 1 in 8.
  supplyChance: 1 / 8,
  waitMs: [1500, 3500], // how long the float sits before a bite
  biteMs: 1600, // how long the child has to tap once the float dips
  castMs: 650, // the float flying out
  jumpMs: 450, // the catch leaping out of the water before its pop-up
  resultMs: 1300, // how long a result message stays before the next cast
};

// How often each fish turns up (small fish are more common).
const FISH_WEIGHT = { minnow: 3, roach: 3, goldfish: 2, perch: 2, trout: 1, carp: 1 };

function weightedFish(rng) {
  const total = FISH.reduce((sum, f) => sum + (FISH_WEIGHT[f.id] || 1), 0);
  let n = rng() * total;
  for (const f of FISH) {
    n -= FISH_WEIGHT[f.id] || 1;
    if (n < 0) return f;
  }
  return FISH[0];
}

// What one successful hook brings up. found: a Set of supply ids the child already has.
// Returns { kind: 'fish', fish } or { kind: 'supply', supply, isNew }.
export function pickCatch(found, rng = Math.random, settings = FISHING) {
  if (rng() < settings.supplyChance) {
    const supply = SUPPLIES[Math.floor(rng() * SUPPLIES.length)];
    return { kind: 'supply', supply, isNew: !found.has(supply.id) };
  }
  return { kind: 'fish', fish: weightedFish(rng) };
}

// "a perch", "an angler": the right article for a name.
export function withArticle(name) {
  return /^[aeiou]/i.test(name) ? `an ${name}` : `a ${name}`;
}
