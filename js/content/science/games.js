// Content for the Science mini games (Science Part D).
// Science Pairs: pairs that go together, by pack. Each line: first|second. A pack may have an
// easier list (Years 3 and 4), a harder list (Years 5 and 6) and lists of their own for Year 2 (y2) and Year 3 (y3).
// Within a list, every second card must match only its own first card, so a child who knows the
// science is never caught out by two cards that both fit.
// Science Swoop: short-answer choice questions from the Science topic banks (js/content/science/topics.js).
import { nearestYear } from '../../config.js';
import { TOPICS, TOPIC_YEARS } from './topics.js';
import { shuffle } from '../maths/games.js';

const LISTS = {
  words: {
    y2: 'habitat|where it lives,herbivore|eats only plants,carnivore|eats only meat,omnivore|eats plants and meat,predator|hunts other animals,roots|take in water,stem|holds a plant up,leaf|makes food from light,seed|grows into a plant,germs|can make you ill,waterproof|keeps water out,see-through|like clear glass',
    y3: 'nutrition|food the body needs,skeleton|bones that hold you up,muscle|pulls on bones,joint|where bones meet,pollen|carried by bees,germination|a seed starts to grow,fossil|life kept in rock,soil|rock bits and rotted plants,opaque|blocks all light,transparent|lets light through,reflect|bounce light back,friction|slows rubbing things,attract|pull together,repel|push apart',
    easy: 'predator|hunts other animals,prey|is hunted for food,herbivore|eats only plants,carnivore|eats only meat,habitat|where it lives,vibration|shaking to and fro,insulator|blocks electricity,conductor|lets electricity flow,evaporate|liquid to gas,condense|gas to liquid,freeze|liquid to solid,melt|solid to liquid,pitch|how high a sound is,volume|how loud a sound is,molar|grinding tooth,canine|tearing tooth',
    hard: 'gravity|pulls things down,friction|force when surfaces rub,orbit|path round the Sun,soluble|can dissolve,insoluble|cannot dissolve,pivot|point a lever turns on,germination|a seed starts to grow,pollination|pollen reaches a flower,axis|line Earth spins on,satellite|goes round a planet,reversible|can be undone,irreversible|cannot be undone,solution|dissolved mixture,metamorphosis|big change in body shape,puberty|body becomes adult,air resistance|slows a parachute',
  },
  habitats: {
    easy: 'camel|desert,polar bear|Arctic,penguin|Antarctic,orangutan|rainforest,dolphin|ocean,frog|pond,squirrel|woodland,crab|rock pool,mountain goat|mountains,zebra|grassland,bat|cave,earthworm|soil,puffin|sea cliffs',
  },
  young: {
    y2: 'dog|puppy,cat|kitten,sheep|lamb,cow|calf,horse|foal,hen|chick,duck|duckling,frog|tadpole,pig|piglet,butterfly|caterpillar,kangaroo|joey,goose|gosling',
  },
  rocks: {
    y3: 'chalk|soft and white,slate|splits into sheets,granite|very hard and speckled,marble|polished for statues,pumice|full of tiny holes,sandstone|made of sand grains,basalt|cooled lava,brick|made from baked clay,fossil|trace of old life,clay soil|sticky when wet,sandy soil|drains quickly,humus|rotted leaves',
  },
  space: {
    easy: 'Mars|the red planet,Jupiter|the biggest planet,Mercury|closest to the Sun,Neptune|furthest planet,Saturn|bright rings,Venus|hottest planet,the Sun|a star,the Moon|orbits Earth,Earth|has living things,one day|Earth spins once,one year|Earth orbits once,a crater|dent from a space rock',
  },
};

export const SCIENCE_PAIRS_PACKS = [
  { key: 'words', name: 'Word and meaning', instruction: 'Turn over two cards. Match each science word with its meaning.' },
  { key: 'habitats', name: 'Animal and habitat', instruction: 'Turn over two cards. Match each animal with where it lives.' },
  // Years 2 and 3 have no space lessons, so they get animals and their young, or rocks, instead.
  { key: 'young', name: 'Animals and young', instruction: 'Turn over two cards. Match each animal with its young.', years: [2] },
  { key: 'rocks', name: 'Rock facts', instruction: 'Turn over two cards. Match each name with its fact.', years: [3] },
  { key: 'space', name: 'Space facts', instruction: 'Turn over two cards. Match each name with its fact.', years: [4, 5, 6] },
];

function listFor(pack, yearGroup) {
  const lists = LISTS[pack] || LISTS.words;
  const text = lists[`y${Number(yearGroup)}`] || (Number(yearGroup) >= 5 && lists.hard) || lists.easy || Object.values(lists)[0];
  return text.split(',').map((p) => p.split('|'));
}

// A board of n pairs for a pack and year group. Each pair: { id, pack, q, a }.
// The science word or name is always the question side (teal card), its partner the answer.
export function sciencePairsDeck(pack, yearGroup, n = 6) {
  const key = LISTS[pack] ? pack : 'words';
  return shuffle(listFor(key, yearGroup)).slice(0, n).map(([q, a]) => (
    { id: `science.pairs.${key}:${q}=${a}`.replace(/\s+/g, '_'), pack: key, q, a }));
}

// Every pack list, for checks.
export function allSciencePairs() {
  return Object.entries(LISTS).flatMap(([pack, lists]) => Object.values(lists).map((text) => ({ pack, pairs: text.split(',').map((p) => p.split('|')) })));
}

// ---------- Science Swoop ----------
const SWOOP_MAX = 12; // longest answer that fits on a floating shape
const SWOOP_MIN_BAND = 12; // a band with fewer questions also uses the band below it

// Choice questions with 3 wrong answers where every choice is short. No picture questions.
const SWOOP_POOL = new Map(TOPIC_YEARS.map((year) => [year, TOPICS.filter((t) => t.year === year).flatMap((t) => t.lines
  .map((line, i) => ({ topic: t, line, i, band: i < 7 ? 0 : i < 14 ? 1 : 2 }))
  .filter(({ line }) => line.kind === 'C' && !line.pic && line.wrong.length === 3
    && [line.answer, ...line.wrong].every((c) => c.length <= SWOOP_MAX)))]));

export function swoopYear(yearGroup) {
  if (TOPIC_YEARS.includes(yearGroup)) return yearGroup;
  return nearestYear(TOPIC_YEARS, yearGroup);
}

export function swoopPool(year) { return SWOOP_POOL.get(year) || []; }

// A Science Swoop question at a level (1 to 10), from the child's year.
export function scienceSwoopQuestion(level, yearGroup) {
  const pool = swoopPool(swoopYear(yearGroup));
  let band = level <= 3.5 ? 0 : level <= 6.5 ? 1 : 2;
  let list = pool.filter((p) => p.band === band);
  while (list.length < SWOOP_MIN_BAND && band > 0) {
    band -= 1;
    list = list.concat(pool.filter((p) => p.band === band));
  }
  if (!list.length) list = pool;
  const { topic, line, i } = list[Math.floor(Math.random() * list.length)];
  return {
    id: `${topic.id}.q${String(i + 1).padStart(2, '0')}`,
    topicId: topic.id,
    prompt: line.prompt,
    say: line.prompt.replace(/_+/g, 'blank'),
    answer: line.answer,
    options: [line.answer, ...line.wrong],
    level: [2, 5, 8][i < 7 ? 0 : i < 14 ? 1 : 2],
  };
}
