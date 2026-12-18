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

export const SORT_ROUND = 10;
export const SORT_MIN_PER_GROUP = 2;

const SETS = [
  {
    id: 'y4.states.sgl', year: 4, unit: 'states',
    title: 'Solid, liquid or gas?',
    groups: [{ key: 'solid', name: 'Solid' }, { key: 'liquid', name: 'Liquid' }, { key: 'gas', name: 'Gas' }],
    data: `
ice cube|solid|An ice cube keeps its own shape, so it is a solid.
wooden spoon|solid|A wooden spoon keeps its own shape, so it is a solid.
coin|solid|A coin keeps its own shape, so it is a solid.
brick|solid|A brick keeps its own shape, so it is a solid.
pencil|solid|A pencil keeps its own shape, so it is a solid.
rock|solid|A rock keeps its own shape, so it is a solid.
milk|liquid|Milk flows and takes the shape of its container, so it is a liquid.
orange juice|liquid|Orange juice flows and takes the shape of its container, so it is a liquid.
cooking oil|liquid|Cooking oil flows and takes the shape of its container, so it is a liquid.
honey|liquid|Honey flows slowly, but it still takes the shape of its jar, so it is a liquid.
vinegar|liquid|Vinegar flows and takes the shape of its bottle, so it is a liquid.
air|gas|Air spreads out to fill any space, so it is a gas.
oxygen|gas|Oxygen spreads out to fill any space, so it is a gas.
carbon dioxide|gas|Carbon dioxide makes the bubbles in fizzy drinks. It is a gas.
helium|gas|Helium fills party balloons and spreads out to fill any space, so it is a gas.
water vapour|gas|Water vapour is water as a gas. You cannot see it in the air.
`,
  },
];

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
