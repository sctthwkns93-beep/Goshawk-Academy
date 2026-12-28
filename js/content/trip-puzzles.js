// The Amazon's puzzles (project doc app/geography-trips.md, step 5): the bag, the compass trail and the
// rope for the broken bridge. All get harder with the child's year group. Nothing here draws.
const pickOf = (random) => (list) => list[Math.floor(random() * list.length)];

// ---------- Pack your bag ----------
// good: it helps. does: what it does on the trip (js/world/trek-play.js, js/data/trip.js).
export const PACK_SIZE = 3;
export const PACK = [
  { id: 'jacket', name: 'Rain jacket', good: true, why: 'Good choice! It rains a lot in a rainforest. Downpours will not cost you a supply.' },
  { id: 'boots', name: 'Walking boots', good: true, why: 'Good choice! The ground is wet and muddy. Deep mud will not cost you a supply.' },
  { id: 'bottle', name: 'Water bottle', good: true, why: 'Good choice! Hot places make you thirsty. You start with an extra supply.' },
  { id: 'hat', name: 'Hat with a net', good: true, why: 'Good choice! The net keeps biting insects off. You start with an extra supply.' },
  { id: 'scarf', name: 'Scarf and mittens', good: false, why: 'Too warm! The Amazon is hot all year round. This will not help.' },
  { id: 'skates', name: 'Ice skates', good: false, why: 'There is no ice in the Amazon. It is far too hot. These will not help.' },
];
export const PACK_WORDS = {
  title: 'Pack your bag',
  ask: `You are going to the Amazon rainforest. It is hot and wet there. Choose ${PACK_SIZE} things to take.`,
  packed: 'Your bag is packed',
  go: 'Off we go',
};

// ---------- The compass trail ----------
export const POINTS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
// Year 2 has the four main points; everyone else all eight. How many marks to find, one after another.
export const trailPoints = (year) => (Number(year) === 2 ? 4 : 8);
export const trailLegs = (year) => (Number(year) <= 3 ? 2 : 3);

// Which way to the next mark: to is a place in POINTS. Years 5 and 6 have to work it out from a turn.
// Returns { id, ask, why }.
export function trailClue(to, year, random = Math.random) {
  const pick = pickOf(random);
  const y = Number(year);
  if (y <= 4) return { id: 'trip.trail.point', ask: `The next mark is ${POINTS[to]} of here.`, why: `You needed to go ${POINTS[to]}.` };
  const right = random() < 0.5;
  const way = right ? 'clockwise' : 'anticlockwise';
  if (y === 5) { // quarter turns, so it starts from a point that is some of them away
    const turns = pick([1, 2, 3]);
    const from = (to + (right ? 8 - turns * 2 : turns * 2)) % 8;
    const turn = ['a quarter turn', 'a half turn', 'a three-quarter turn'][turns - 1];
    return { id: 'trip.trail.turn', ask: `Face ${POINTS[from]}. Make ${turn} ${way}. The next mark is that way.`, why: `From ${POINTS[from]}, ${turn} ${way} takes you to ${POINTS[to]}.` };
  }
  const steps = pick([1, 2, 3, 4, 5, 6, 7]);
  const from = (to + (right ? 8 - steps : steps)) % 8;
  return { id: 'trip.trail.degrees', ask: `Face ${POINTS[from]}. Turn ${steps * 45} degrees ${way}. The next mark is that way.`, why: `From ${POINTS[from]}, a turn of ${steps * 45} degrees ${way} takes you to ${POINTS[to]}.` };
}

// ---------- The rope bridge ----------
// A map with a ruler on it: read how wide the stream is, then use the scale. Returns
// { id, wide (cm on the ruler), scale (its words), ask, answers: [right, ...], why }.
const num = (n) => String(Math.round(n * 100) / 100);
const LEVELS = {
  2: { wide: [2, 3, 4, 5], each: [2, 5, 10] },
  3: { wide: [2, 3, 4, 5, 6], each: [3, 4, 5, 8, 10] },
  4: { wide: [3, 4, 5, 6, 7, 8], each: [4, 6, 7, 8, 9] },
  5: { wide: [2.5, 3.5, 4.5, 5.5, 6.5, 7.5], each: [4, 6, 8, 10, 20] },
  6: { wide: [2.5, 3.5, 4.5, 5.5, 6.5, 7.5], each: [2, 2.5, 4, 5, 8], ratio: true },
};
export function ropeQuestion(year, random = Math.random) {
  const pick = pickOf(random);
  const level = LEVELS[Math.max(2, Math.min(6, Number(year) || 4))];
  const wide = pick(level.wide);
  const each = pick(level.each);
  const right = wide * each;
  // Likely slips first: adding, one centimetre out either way, reading only the scale, then near misses.
  const slips = [wide + each, (wide + 1) * each, (wide - 1) * each, right * 2, right + each / 2, right + 10, right + 2].map((n) => Math.round(n * 100) / 100);
  const wrong = [];
  for (const n of slips) if (wrong.length < 3 && n > 0 && n !== Math.round(right * 100) / 100 && !wrong.includes(n)) wrong.push(n);
  const scale = level.ratio ? `Scale 1 : ${each * 100}` : `1 cm on the map is ${num(each)} m in real life`;
  const why = `${level.ratio ? `A scale of 1 : ${each * 100} means 1 cm on the map is ${each * 100} cm, which is ${num(each)} m. ` : ''}The stream is ${num(wide)} cm wide on the map, and ${num(wide)} × ${num(each)} m = ${num(right)} m.`;
  return { id: `trip.rope.y${Math.max(2, Math.min(6, Number(year) || 4))}`, wide, scale, ask: 'How long must the rope be to reach across the stream?', answers: [right, ...wrong].map((n) => `${num(n)} m`), why };
}
