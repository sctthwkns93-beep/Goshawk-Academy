// Sort it: sets of science words to put into 2 or 3 groups (Science Part C).
// Each unit of each year has 2 or 3 sets. A round picks one set at random, then 10 of its items,
// with at least 2 in every group, in a random order.
//
// One line per item: word|group key|reason. The reason is shown (and can be read aloud) when a
// child puts the word in the wrong group, so it must make sense on its own.
// Item IDs are the set ID plus the line number (science.sort.y4.states.sgl.3), so lines must only
// ever be replaced in place, never inserted or reordered.
// Every item must belong in exactly one group. Leave out anything a child could fairly argue
// belongs in another group (for example sand, which pours but is a solid).

import { SORT_Y2 } from './sort-y2.js';
import { SORT_Y3 } from './sort-y3.js';
import { SORT_Y4 } from './sort-y4.js';
import { SORT_Y5 } from './sort-y5.js';
import { SORT_Y6 } from './sort-y6.js';

export const SORT_ROUND = 10;
export const SORT_MIN_PER_GROUP = 2;

// Sets are kept in one file per year (sort-y2.js, sort-y3.js, sort-y4.js, sort-y5.js, sort-y6.js).
const SETS = [...SORT_Y2, ...SORT_Y3, ...SORT_Y4, ...SORT_Y5, ...SORT_Y6];

// Shuffle with an optional random source (tests pass a seeded one).
function shuffle(list, rng = Math.random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function build(set) {
  const items = set.data.trim().split('\n').map((line, i) => {
    const [word, group, reason] = line.split('|');
    return { id: `science.sort.${set.id}.${i + 1}`, word, group, reason };
  });
  return { ...set, topicId: sortTopicId(set.year, set.unit), items };
}

export const SORT_SETS = SETS.map(build);

// One topic ID per unit and year, used for the tick and the parent history.
export function sortTopicId(year, unit) {
  return `science.sort.y${year}.${unit}`;
}

export function setsFor(year, unit) {
  return SORT_SETS.filter((s) => s.year === year && s.unit === unit);
}

// A round: one set and 10 of its items, at least 2 in each group, in a random order.
export function sortRound(year, unit, rng = Math.random) {
  const sets = setsFor(year, unit);
  if (!sets.length) return null;
  const set = sets[Math.floor(rng() * sets.length)];
  const picked = [];
  set.groups.forEach((g) => {
    picked.push(...shuffle(set.items.filter((it) => it.group === g.key), rng).slice(0, SORT_MIN_PER_GROUP));
  });
  const rest = shuffle(set.items.filter((it) => !picked.includes(it)), rng);
  picked.push(...rest.slice(0, SORT_ROUND - picked.length));
  return { set, items: shuffle(picked, rng) };
}
