// Lab Rush: the Science arcade game (Scott, 22 Dec 2026; design in the project doc app/arcade-design.md).
// Crates roll along a conveyor belt and are sorted into bins before they drop off the end. This
// file holds the settings and picks the crates; the facts come from the Sort it sets, so each one
// already has a checked reason. No drawing here.
import { SORT_SETS } from './science/sort.js';

export const LAB_RUSH = {
  seconds: 60,
  penaltyMs: 2000,        // a wrong bin
  perSet: 7,              // crates before the bins change
  newBinsMs: 2200,        // the new bins are shown for this long (the clock waits)
  crossMs: [9500, 5200],  // time for a crate to cross the belt, at the start and at full speed
  fastestAt: 25,          // crates sorted right when the belt reaches full speed
  gap: 0.42,              // space between crates, as a share of the belt
  rush: 5,                // the belt runs this many times faster until the next crate is in view
  streak: 5,              // this many right in a row...
  streakBonus: 3,         // ...earns this many extra points
  maxWord: 26,            // the longest wording that fits on a crate
};

// The sets used: short things to read, short bin names. One year then the other, so every child
// gets the same mix of Year 4 and Year 5.
const USED = {
  4: ['y4.living.vert', 'y4.living.vclass', 'y4.animals.diet', 'y4.animals.chain', 'y4.states.sgl', 'y4.sound.pitch', 'y4.sound.loud', 'y4.sound.made', 'y4.electricity.cond', 'y4.electricity.power'],
  5: ['y5.living.cycle', 'y5.living.seed', 'y5.materials.sol', 'y5.materials.rev', 'y5.materials.mag', 'y5.space.body', 'y5.forces.mech'],
};

function shuffled(list, rng) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const setsOf = (year) => USED[year].map((id) => SORT_SETS.find((s) => s.id === id)).filter(Boolean);

// The sets for one go, in order: Year 4 first, then taking turns, no set twice until all are used.
export function labSets(rng = Math.random) {
  const four = shuffled(setsOf(4), rng);
  const five = shuffled(setsOf(5), rng);
  const order = [];
  while (four.length || five.length) {
    if (four.length) order.push(four.pop());
    if (five.length) order.push(five.pop());
  }
  return order;
}

// The crates for one set: at least 2 for every bin, in a random order.
export function labCrates(set, rng = Math.random) {
  const fits = shuffled(set.items.filter((it) => it.word.length <= LAB_RUSH.maxWord), rng);
  const picked = set.groups.flatMap((g) => fits.filter((it) => it.group === g.key).slice(0, 2));
  const rest = fits.filter((it) => !picked.includes(it));
  return shuffled([...picked, ...rest.slice(0, LAB_RUSH.perSet - picked.length)], rng);
}

// How long a crate takes to cross the belt once this many have been sorted right.
export function crossTime(right) {
  const [slow, fast] = LAB_RUSH.crossMs;
  return slow + (fast - slow) * Math.min(1, right / LAB_RUSH.fastestAt);
}
