// The Amazon's puzzles (project doc app/geography-trips.md, step 5): the bag, the compass trail and the
// rope for the broken bridge. All get harder with the child's year group. Nothing here draws.
const pickOf = (random) => (list) => list[Math.floor(random() * list.length)];

// ---------- Pack your bag ----------
// good: it helps. does: what it does on the trip (js/world/trek-play.js, js/data/trip.js).
export const PACK_SIZE = 3;
const JUNGLE_PACK = [
  { id: 'jacket', name: 'Rain jacket', good: true, why: 'Good choice! It rains a lot in a rainforest. Rain will not slow you down.' },
  { id: 'boots', name: 'Walking boots', good: true, why: 'Good choice! The ground is wet and muddy. Mud will not slow you down.' },
  { id: 'bottle', name: 'Water bottle', good: true, why: 'Good choice! Hot places make you thirsty. You will walk a little faster.' },
  { id: 'hat', name: 'Hat with a net', good: true, why: 'Good choice! The net keeps biting insects off. You will walk a little faster.' },
  { id: 'scarf', name: 'Scarf and mittens', good: false, why: 'Too warm! The Amazon is hot all year round. This will not help.' },
  { id: 'skates', name: 'Ice skates', good: false, why: 'There is no ice in the Amazon. It is far too hot. These will not help.' },
];
const DESERT_PACK = [
  { id: 'headscarf', name: 'Headscarf', good: true, why: 'Good choice! It keeps blowing sand off your face. Sandstorms will not slow you down.' },
  { id: 'boots', name: 'Walking boots', good: true, why: 'Good choice! They keep hot sand off your feet. Soft sand will not slow you down.' },
  { id: 'bottle', name: 'Water bottle', good: true, why: 'Good choice! It is very hard to find water in a desert. You will walk a little faster.' },
  { id: 'hat', name: 'Sun hat', good: true, why: 'Good choice! There is hardly any shade in a desert. You will walk a little faster.' },
  { id: 'jacket', name: 'Rain jacket', good: false, why: 'It hardly ever rains in the Sahara. This will not help.' },
  { id: 'skates', name: 'Ice skates', good: false, why: 'There is no ice to skate on in the Sahara. These will not help.' },
];
export const PACKS = { amazon: JUNGLE_PACK, sahara: DESERT_PACK };
export const PACK_WORDS = {
  title: 'Pack your bag',
  ask: { amazon: `You are going to the Amazon rainforest. It is hot and wet there. Choose ${PACK_SIZE} things to take.`, sahara: `You are going to the Sahara desert. It is hot and dry there. Choose ${PACK_SIZE} things to take.` },
  packed: 'Your bag is packed',
  go: 'Off we go',
};

// ---------- The compass trail ----------
export const POINTS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
// Year 2 has the four main points; everyone else all eight. One mark to find (Scott: keep trips short).
export const trailPoints = (year) => (Number(year) === 2 ? 4 : 8);
export const trailLegs = () => 1;

// Which way to the buried rope: to is a place in POINTS. Years 5 and 6 have to work it out from a turn.
// Returns { id, ask, why }.
export function trailClue(to, year, random = Math.random) {
  const pick = pickOf(random);
  const y = Number(year);
  if (y <= 4) return { id: 'trip.trail.point', ask: `The rope is buried ${POINTS[to]} of here.`, why: `You needed to go ${POINTS[to]}.` };
  const right = random() < 0.5;
  const way = right ? 'clockwise' : 'anticlockwise';
  if (y === 5) { // quarter turns, so it starts from a point that is some of them away
    const turns = pick([1, 2, 3]);
    const from = (to + (right ? 8 - turns * 2 : turns * 2)) % 8;
    const turn = ['a quarter turn', 'a half turn', 'a three-quarter turn'][turns - 1];
    return { id: 'trip.trail.turn', ask: `Face ${POINTS[from]}. Make ${turn} ${way}. The rope is buried that way.`, why: `From ${POINTS[from]}, ${turn} ${way} takes you to ${POINTS[to]}.` };
  }
  const steps = pick([1, 2, 3, 4]);
  const from = (to + (right ? 8 - steps : steps)) % 8;
  return { id: 'trip.trail.degrees', ask: `Face ${POINTS[from]}. Turn ${steps * 45} degrees ${way}. The rope is buried that way.`, why: `From ${POINTS[from]}, a turn of ${steps * 45} degrees ${way} takes you to ${POINTS[to]}.` };
}

// ---------- The traveller's map (the Sahara) ----------
// An old map of the ground close by, with a symbol at each place to dig and a key to the symbols. The child works
// out which symbol the clue means, finds it on the map, and digs at the same place on the ground.
export const SYMBOLS = ['well', 'palm trees', 'tent', 'camp fire', 'rocks', 'cave', 'ruins', 'tower'];
// Which way it is from one mark to another, if it is clearly one way and no other mark could be meant.
// marks: [{ x, y }]. Returns a place in POINTS, or null.
function wayBetween(marks, a, b) {
  const angle = (n) => Math.atan2(marks[n].x - marks[a].x, marks[a].y - marks[n].y); // from north, clockwise
  const to = angle(b);
  const dir = ((Math.round(to / (Math.PI / 4)) % 8) + 8) % 8;
  const off = (n) => { const d = angle(n) - (dir * Math.PI) / 4; return Math.abs(Math.atan2(Math.sin(d), Math.cos(d))); };
  if (off(b) > 0.25) return null;
  return marks.every((_, n) => n === a || n === b || off(n) > 0.65) ? dir : null;
}
// Every clue there could be. Year 2 is told the symbol. Years 3 and 4 go one way from a symbol, Years 5 and 6 two.
function mapClues(marks, year) {
  const y = Number(year);
  const all = marks.map((_, n) => n);
  if (y <= 2) return all.map((n) => ({ right: n, steps: [n], ways: [] }));
  const hops = all.flatMap((a) => all.filter((b) => b !== a).map((b) => ({ a, b, dir: wayBetween(marks, a, b) }))).filter((h) => h.dir !== null);
  if (y <= 4) return hops.map((h) => ({ right: h.b, steps: [h.a, h.b], ways: [h.dir] }));
  return hops.flatMap((h) => hops.filter((k) => k.a === h.b && k.b !== h.a).map((k) => ({ right: k.b, steps: [h.a, h.b, k.b], ways: [h.dir, k.dir] })));
}
// Chooses which marks to use, up to 5, so that a clue is possible, and gives each its symbol.
export function mapMarks(marks, year, random = Math.random) {
  const mix = (list) => { const o = [...list]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
  const names = mix(SYMBOLS);
  let best = null;
  for (let go = 0; go < 200; go++) {
    const some = mix(marks).slice(0, Math.min(marks.length, go < 100 ? 5 : 4));
    const found = new Set(mapClues(some, year).map((c) => c.right)).size;
    if (!best || found > best.found) best = { some, found };
    if (found >= 3) break;
  }
  return best.some.map((m, n) => ({ ...m, symbol: names[n] }));
}
// avoid: a mark that was the answer last time. Returns { id, right, ask, why }.
export function mapClue(marks, year, avoid = null, random = Math.random) {
  let list = mapClues(marks, year);
  let level = Number(year) <= 2 ? 'at' : Number(year) <= 4 ? 'one' : 'two';
  if (!list.length && level === 'two') { list = mapClues(marks, 4); level = 'one'; }
  if (!list.length) { list = mapClues(marks, 2); level = 'at'; }
  const fresh = list.filter((c) => c.right !== avoid);
  const c = pickOf(random)(fresh.length ? fresh : list);
  const s = c.steps.map((n) => `the ${marks[n].symbol}`);
  const w = c.ways.map((d) => POINTS[d]);
  const ask = { at: () => `The ladder is buried at ${s[0]}.`, one: () => `Start at ${s[0]}. The ladder is at the place ${w[0]} of there.`,
    two: () => `Start at ${s[0]}. Go ${w[0]} to the next place. The ladder is at the place ${w[1]} of there.` }[level]();
  const why = { at: () => `You needed to dig at ${s[0]}.`, one: () => `Going ${w[0]} from ${s[0]} takes you to ${s[1]}.`,
    two: () => `Going ${w[0]} from ${s[0]} takes you to ${s[1]}. Then ${w[1]} takes you to ${s[2]}.` }[level]();
  return { id: `sahara.map.${level}`, right: c.right, ask, why };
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
