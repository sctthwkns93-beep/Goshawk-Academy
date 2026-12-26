// Science topics built from the hand-written banks (same pattern as English).
// Each topic has 20 questions in three bands: the first 7 easy, the next 7 middle, the last 6 hard.
// Level 1 to 3.5 asks easy ones, up to 6.5 middle, above that hard. Choices are shuffled each time.
// A line may end with |@name to show a picture from the topic's pics (js/content/science/pictures.js).
import { Y2_LIFE } from './bank-y2-life.js';
import { Y2_ANIMALS, Y2_MATERIALS } from './bank-y2-animals.js';
import { Y3_LIFE } from './bank-y3-life.js';
import { Y3_ROCKS, Y3_LIGHT, Y3_FORCES } from './bank-y3-physical.js';
import { Y4_LIFE } from './bank-y4-life.js';
import { Y4_PHYSICAL } from './bank-y4-physical.js';
import { Y5_LIFE } from './bank-y5-life.js';
import { Y5_PHYSICAL } from './bank-y5-physical.js';
import { Y6_LIFE } from './bank-y6-life.js';
import { Y6_PHYSICAL } from './bank-y6-physical.js';
import { shuffle } from '../maths/games.js';

// Units of the Science curriculum. A unit can have a different name in a different year.
export const UNITS = [
  { key: 'living', name: 'Living things and their habitats', short: 'Living things' },
  { key: 'plants', name: 'Plants', short: 'Plants' },
  { key: 'animals', name: 'Animals, including humans', short: 'Animals and humans', y5: { short: 'Human growth' } },
  { key: 'rocks', name: 'Rocks', short: 'Rocks' },
  { key: 'states', name: 'States of matter', short: 'States of matter' },
  { key: 'sound', name: 'Sound', short: 'Sound' },
  { key: 'evolution', name: 'Evolution and inheritance', short: 'Evolution' },
  { key: 'light', name: 'Light', short: 'Light' },
  { key: 'electricity', name: 'Electricity', short: 'Electricity' },
  { key: 'materials', name: 'Properties and changes of materials', short: 'Materials', y2: { name: 'Uses of everyday materials', short: 'Everyday materials' } },
  { key: 'space', name: 'Earth and space', short: 'Earth and space' },
  { key: 'forces', name: 'Forces', short: 'Forces', y3: { name: 'Forces and magnets', short: 'Forces and magnets' } },
];

export const TOPIC_START_LEVEL = 3;
export const TOPIC_EXPECTED_LEVEL = 5;

// One line of a bank, split into its parts. A last part starting with @ names a picture.
export function parseLine(line) {
  const parts = line.split('|');
  const pic = parts[parts.length - 1].startsWith('@') ? parts.pop().slice(1) : null;
  const kind = parts[0];
  if (kind === 'C') return { kind, prompt: parts[1], answer: parts[2], wrong: parts[3].split('#'), explanation: parts[4], pic, fields: parts.length };
  if (kind === 'F') return { kind, prompt: parts[1], answer: parts[2] === 'true', explanation: parts[3], pic, fields: parts.length, raw: parts[2] };
  return { kind, pic, fields: parts.length };
}

function build(year, list) {
  return list.map((t) => ({
    id: `science.y${year}.${t.key}`, key: t.key, year, unit: t.unit, area: t.unit, name: t.name, hint: t.hint,
    pics: t.pics || {},
    lines: t.data.trim().split('\n').map(parseLine),
  }));
}

export const TOPICS = [
  ...build(2, Y2_LIFE),
  ...build(2, Y2_ANIMALS),
  ...build(2, Y2_MATERIALS),
  ...build(3, Y3_LIFE),
  ...build(3, Y3_ROCKS),
  ...build(3, Y3_LIGHT),
  ...build(3, Y3_FORCES),
  ...build(4, Y4_LIFE),
  ...build(4, Y4_PHYSICAL),
  ...build(5, Y5_LIFE),
  ...build(5, Y5_PHYSICAL),
  ...build(6, Y6_LIFE),
  ...build(6, Y6_PHYSICAL),
];
export const TOPIC_YEARS = [...new Set(TOPICS.map((t) => t.year))].sort();
export const findTopic = (id) => TOPICS.find((t) => t.id === id);

// The units that have topics in a year, in curriculum order.
export function unitsFor(year) {
  return UNITS.filter((u) => TOPICS.some((t) => t.year === year && t.unit === u.key))
    .map((u) => ({ ...u, ...(u[`y${year}`] || {}) }));
}

// Turn one bank line into a question for the engine (js/engine/questions.js).
export function makeQuestion(topic, i) {
  const line = topic.lines[i];
  const base = {
    id: `${topic.id}.q${String(i + 1).padStart(2, '0')}`,
    topicId: topic.id,
    prompt: line.prompt,
    say: line.prompt,
    hint: topic.hint,
    explanation: line.explanation,
    level: i < 7 ? 2 : i < 14 ? 5 : 8,
  };
  if (line.pic && topic.pics[line.pic]) base.picture = topic.pics[line.pic]();
  if (line.kind === 'F') return { ...base, type: 'truefalse', answer: line.answer };
  return { ...base, type: 'choice', choices: shuffle([line.answer, ...line.wrong]), answer: line.answer };
}

// Pick a question for a level, new ones first. seen is a Set kept by the caller for one round.
// noPictures leaves out picture questions (quick-fire is too quick for charts and tables).
export function topicQuestion(topic, level, seen = new Set(), { noPictures = false } = {}) {
  const band = level <= 3.5 ? 0 : level <= 6.5 ? 1 : 2;
  const range = [[0, 7], [7, 14], [14, topic.lines.length]][band];
  const all = topic.lines.map((l, i) => i).filter((i) => !noPictures || !topic.lines[i].pic);
  const inBand = all.filter((i) => i >= range[0] && i < range[1]);
  const fresh = (list) => list.filter((i) => !seen.has(i));
  const pool = [fresh(inBand), fresh(all), inBand.length ? inBand : all].find((p) => p.length);
  const i = pool[Math.floor(Math.random() * pool.length)];
  seen.add(i);
  return makeQuestion(topic, i);
}
