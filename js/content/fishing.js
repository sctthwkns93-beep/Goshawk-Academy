// Fishing game rules and settings (see app/fishing-game-brief.md).
// Fish are always thrown back. Every now and then the line brings up a school supply instead.
// Reel bar (19 Dec 2026): after hooking, the child holds to lift a green bar and keeps the fish
// inside it until the catch meter fills, like Stardew Valley. Harder fish dart about more.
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

// Each fish: how often it turns up (weight), how hard it is to reel in (level 1 to 4) and its
// length range in cm. Small fish are common and gentle; the two koi are very rare (each about 1 fish
// in 64) and wild. When adding fish, keep the koi at about that share of the total weight.
export const FISH_INFO = {
  minnow: { weight: 3, level: 1, cm: [4, 10] },
  roach: { weight: 3, level: 1, cm: [10, 30] },
  goldfish: { weight: 2, level: 2, cm: [8, 25] },
  perch: { weight: 2, level: 2, cm: [12, 35] },
  trout: { weight: 1, level: 3, cm: [25, 60] },
  carp: { weight: 1, level: 3, cm: [30, 80] },
  golden_koi: { weight: 0.4, level: 4, cm: [40, 90] },
  // Eight more, 26 Dec 2026.
  stickleback: { weight: 3, level: 1, cm: [3, 8] },
  gudgeon: { weight: 3, level: 1, cm: [8, 18] },
  rudd: { weight: 2, level: 2, cm: [12, 35] },
  bream: { weight: 2, level: 2, cm: [20, 60] },
  tench: { weight: 1, level: 3, cm: [25, 60] },
  eel: { weight: 1, level: 3, cm: [30, 90] },
  pike: { weight: 0.6, level: 4, cm: [40, 110] },
  ghost_koi: { weight: 0.4, level: 4, cm: [40, 90] },
};

// How the reel bar behaves at each level. Heights are fractions of the bar (0 bottom, 1 top).
// zone: green bar height. every: ms between the fish's moves. range: how far one move can go.
// Made easier on 26 Dec 2026 (Scott): a child with slow reactions (about half a second) now lands
// nearly every level 1 and 2 fish, about 8 in 10 at level 3 and about half at level 4.
// speed: how quickly the fish reaches where it is heading. fill and drain: catch meter per second.
export const REEL_LEVELS = {
  1: { zone: 0.38, every: [1100, 2000], range: 0.34, speed: 2.1, fill: 0.36, drain: 0.16 },
  2: { zone: 0.33, every: [800, 1550], range: 0.46, speed: 2.9, fill: 0.32, drain: 0.18 },
  3: { zone: 0.275, every: [600, 1200], range: 0.6, speed: 3.9, fill: 0.28, drain: 0.21 },
  4: { zone: 0.265, every: [500, 1000], range: 0.68, speed: 4.6, fill: 0.26, drain: 0.205 },
  // A school supply does not fight: it just sinks slowly to the bottom.
  supply: { zone: 0.36, sink: true, speed: 0.5, fill: 0.4, drain: 0.2 },
};

const LIFT = 2.6; // how fast holding pushes the green bar up (bar heights per second, per second)
const GRAVITY = 2.2; // how fast it sinks when let go
const MAX_SPEED = 1.6;
const BOUNCE = 0.35; // a small bounce off the bottom

const fishWeight = (id) => (FISH_INFO[id] ? FISH_INFO[id].weight : 1);

// rareBoost: how many times likelier the rare fish are (the shiny lure, js/content/tackle.js).
function weightedFish(rng, rareBoost = 1) {
  const weight = (f) => fishWeight(f.id) * (f.rare ? rareBoost : 1);
  const total = FISH.reduce((sum, f) => sum + weight(f), 0);
  let n = rng() * total;
  for (const f of FISH) {
    n -= weight(f);
    if (n < 0) return f;
  }
  return FISH[0];
}

// A random length in whole cm for one fish of this kind.
export function fishLength(id, rng = Math.random) {
  const [lo, hi] = (FISH_INFO[id] || { cm: [5, 20] }).cm;
  return Math.round(lo + rng() * (hi - lo));
}

// What one successful hook brings up. found: a Set of supply ids the child already has.
// Returns { kind: 'fish', fish, cm } or { kind: 'supply', supply, isNew }.
export function pickCatch(found, rng = Math.random, settings = FISHING) {
  if (rng() < settings.supplyChance) {
    const supply = SUPPLIES[Math.floor(rng() * SUPPLIES.length)];
    return { kind: 'supply', supply, isNew: !found.has(supply.id) };
  }
  const fish = weightedFish(rng, settings.rareBoost);
  return { kind: 'fish', fish, cm: fishLength(fish.id, rng) };
}

// The reel bar level for a catch: 1 to 4 for fish, 'supply' for a school supply.
export const reelLevelOf = (got) => (got.kind === 'supply' ? 'supply' : (FISH_INFO[got.fish.id] || { level: 1 }).level);

// A fresh reel bar for one catch. rod: from js/content/tackle.js, a better one has a bigger green bar
// (zone) and may empty the meter more slowly (drain).
export function newReel(level, rng = Math.random, rod = {}) {
  const base = REEL_LEVELS[level] || REEL_LEVELS[1];
  const L = { ...base, zone: base.zone * (rod.zone || 1), drain: base.drain * (rod.drain || 1) };
  return { L, zy: 0, zv: 0, fy: L.sink ? 0.6 : 0.5, ty: L.sink ? 0.06 : 0.5, next: 600, t: 0, progress: 0.35, inside: false, rng };
}

// Moves the reel on by dt ms. holding: the child is pressing. Returns 'caught', 'lost' or null.
export function stepReel(r, dt, holding) {
  const s = dt / 1000;
  const { L } = r;
  r.t += dt;
  // The green bar: holding lifts it, letting go lets it sink, with a small bounce at the bottom.
  r.zv = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, r.zv + (holding ? LIFT : -GRAVITY) * s));
  r.zy += r.zv * s;
  if (r.zy < 0) { r.zy = 0; r.zv = Math.abs(r.zv) > 0.3 ? -r.zv * BOUNCE : 0; }
  if (r.zy > 1 - L.zone) { r.zy = 1 - L.zone; r.zv = 0; }
  // The fish: picks a new place to swim to every so often, then darts there.
  if (!L.sink && r.t >= r.next) {
    const jump = (r.rng() * 2 - 1) * L.range;
    r.ty = Math.max(0.05, Math.min(0.95, r.fy + jump));
    r.next = r.t + L.every[0] + r.rng() * (L.every[1] - L.every[0]);
  }
  r.fy += (r.ty - r.fy) * Math.min(1, L.speed * s);
  // The catch meter fills while the fish is inside the green bar and drains while it is not.
  r.inside = r.fy >= r.zy - 0.02 && r.fy <= r.zy + L.zone + 0.02;
  r.progress += (r.inside ? L.fill : -L.drain) * s;
  if (r.progress >= 1) { r.progress = 1; return 'caught'; }
  if (r.progress <= 0) { r.progress = 0; return 'lost'; }
  return null;
}

// "a perch", "an angler": the right article for a name.
export function withArticle(name) {
  return /^[aeiou]/i.test(name) ? `an ${name}` : `a ${name}`;
}
