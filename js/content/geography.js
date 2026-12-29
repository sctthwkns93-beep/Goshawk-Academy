// The Old Geography Room's words and lists (project doc app/geography-design.md).

// The ten places the globe will go to (Scott, 28 Dec 2026), each with its own box in the journal.
// The Amazon is first (Scott). open: it has been built.
export const PLACES = [
  { id: 'amazon', name: 'The Amazon rainforest', open: true },
  { id: 'sahara', name: 'The Sahara desert', open: true, after: 'amazon' }, // after: opens once that place's mission is completed
  { id: 'british_isles', name: 'The British Isles' },
  { id: 'arctic', name: 'The Arctic' },
  { id: 'coral_reef', name: 'The coral reef' },
  { id: 'iceland', name: 'The volcanoes of Iceland' },
  { id: 'himalayas', name: 'The Himalayas' },
  { id: 'savannah', name: 'The African savannah' },
  { id: 'new_york', name: 'New York' },
  { id: 'antarctica', name: 'Antarctica' },
];

export const GEO_WORDS = {
  soon: ['The hatch is sealed', 'There is a compass on the lid, and a compass shaped keyhole. Something is coming soon!'],
  sealed: ['The hatch is sealed', 'There is a keyhole in the lid, shaped like a compass. The key is a golden compass, hidden somewhere in the school today. Find it to open the hatch.'],
  ask: ['You spotted the golden compass!', 'It will only come loose for someone who knows their directions. You get one try!'],
  fled: ['The compass has vanished!', 'It has a new hiding place in the school. Can you find it again?'],
  found: ['You found the golden compass!', 'It is the key to the other hatch in the hall. Take it there to open the lid.'],
  hatch: ['The hatch swings open!', 'The golden compass fits the keyhole perfectly. The hatch will seal itself again at midnight.'],
  globe: ['School Trips', 'Where in the world would you like to explore? Every trip is different.'],
  locked: 'Complete an Amazon mission to open',
  opened: (name) => `A new School Trip is open: ${name}!`,
  journal: ['The journal', 'Your best photo of every animal is kept here. Tap one to read about it.'],
};

// The golden compass's question: one about directions, made up here, so there are no facts to look up.
// Year 2 has the four main points; everyone else has all eight. Returns { ask, answers }, the right one first.
const POINTS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
export function directionQuestion(year, random = Math.random) {
  const step = Number(year) === 2 ? 2 : 1;
  const all = POINTS.filter((_, i) => i % step === 0);
  const pick = (n) => Math.floor(random() * n);
  const from = pick(8 / step) * step;
  const kinds = [
    () => [`You are facing ${POINTS[from]}. You make a quarter turn to the right. Which way are you facing now?`, from + 2],
    () => [`You are facing ${POINTS[from]}. You make a quarter turn to the left. Which way are you facing now?`, from + 6],
    () => [`You are facing ${POINTS[from]}. Which way is directly behind you?`, from + 4],
    // Between two of the main points: only for those who know all eight.
    () => { const a = pick(4) * 2; return [`Which direction is half way between ${POINTS[a]} and ${POINTS[(a + 2) % 8]}?`, a + 1]; },
  ];
  const [ask, to] = kinds[pick(step === 2 ? 3 : 4)]();
  const right = POINTS[to % 8];
  const others = all.filter((p) => p !== right);
  const wrong = [];
  while (wrong.length < 3) wrong.push(others.splice(pick(others.length), 1)[0]);
  return { ask, answers: [right, ...wrong] };
}
