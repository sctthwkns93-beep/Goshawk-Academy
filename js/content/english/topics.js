// English topics (grammar, punctuation, vocabulary) built from the hand-written banks.
// Each topic has 20 questions in three bands: the first 7 easy, the next 7 middle, the last 6 hard.
// Level 1 to 3.5 asks easy ones, up to 6.5 middle, above that hard. Choices are shuffled each time.
import { Y2_GRAMMAR } from './bank-y2-grammar.js';
import { Y2_PUNCTUATION, Y2_VOCABULARY } from './bank-y2-punct.js';
import { Y3_GRAMMAR } from './bank-y3-grammar.js';
import { Y3_PUNCTUATION, Y3_VOCABULARY } from './bank-y3-punct.js';
import { Y4_GRAMMAR } from './bank-y4-grammar.js';
import { Y4_PUNCTUATION, Y4_VOCABULARY } from './bank-y4-punct.js';
import { Y5_GRAMMAR } from './bank-y5-grammar.js';
import { Y5_PUNCTUATION, Y5_VOCABULARY } from './bank-y5-punct.js';
import { Y6_GRAMMAR } from './bank-y6-grammar.js';
import { Y6_PUNCTUATION, Y6_VOCABULARY } from './bank-y6-punct.js';
import { shuffle } from '../maths/games.js';

export const AREAS = [
  { key: 'grammar', name: 'Grammar' },
  { key: 'punctuation', name: 'Punctuation' },
  { key: 'vocabulary', name: 'Vocabulary' },
];

// Vocabulary topics about spelling: their choices are not read aloud.
const NO_READ_CHOICES = ['homophones', 'word-endings'];

export const TOPIC_START_LEVEL = 3;
export const TOPIC_EXPECTED_LEVEL = 5;

// One line of a bank, split into its parts.
export function parseLine(line) {
  const parts = line.split('|');
  const kind = parts[0];
  if (kind === 'C') return { kind, prompt: parts[1], answer: parts[2], wrong: parts[3].split('#'), explanation: parts[4], fields: parts.length };
  if (kind === 'F') return { kind, prompt: parts[1], answer: parts[2] === 'true', explanation: parts[3], fields: parts.length };
  if (kind === 'W' || kind === 'G') return { kind, prompt: parts[1], sentence: parts[2], explanation: parts[3], fields: parts.length };
  return { kind, fields: parts.length };
}

// The sentence cut into tappable words. For W the answer is the starred word, for G the word before ^.
export function tapParts(sentence, kind) {
  const marker = kind === 'W' ? '*' : '^';
  const tokens = sentence.split(/\s+/);
  const answer = tokens.findIndex((t) => t.includes(marker));
  return { words: tokens.map((t) => t.split(marker).join('')), answer };
}

function build(area, year, list) {
  return list.map((t) => ({
    id: `english.y${year}.${t.key}`, key: t.key, year, area, name: t.name, hint: t.hint,
    lines: t.data.trim().split('\n').map(parseLine),
  }));
}

export const TOPICS = [
  ...build('grammar', 2, Y2_GRAMMAR),
  ...build('punctuation', 2, Y2_PUNCTUATION),
  ...build('vocabulary', 2, Y2_VOCABULARY),
  ...build('grammar', 3, Y3_GRAMMAR),
  ...build('punctuation', 3, Y3_PUNCTUATION),
  ...build('vocabulary', 3, Y3_VOCABULARY),
  ...build('grammar', 4, Y4_GRAMMAR),
  ...build('punctuation', 4, Y4_PUNCTUATION),
  ...build('vocabulary', 4, Y4_VOCABULARY),
  ...build('grammar', 5, Y5_GRAMMAR),
  ...build('punctuation', 5, Y5_PUNCTUATION),
  ...build('vocabulary', 5, Y5_VOCABULARY),
  ...build('grammar', 6, Y6_GRAMMAR),
  ...build('punctuation', 6, Y6_PUNCTUATION),
  ...build('vocabulary', 6, Y6_VOCABULARY),
];
export const TOPIC_YEARS = [...new Set(TOPICS.map((t) => t.year))].sort();
export const findTopic = (id) => TOPICS.find((t) => t.id === id);

// Turn one bank line into a question for the engine (js/engine/questions.js).
export function makeQuestion(topic, i) {
  const line = topic.lines[i];
  const base = {
    id: `${topic.id}.q${String(i + 1).padStart(2, '0')}`,
    topicId: topic.id,
    prompt: line.prompt,
    hint: topic.hint,
    explanation: line.explanation,
    level: i < 7 ? 2 : i < 14 ? 5 : 8,
  };
  const spoken = (text) => text.replace(/_+/g, 'blank').replace(/\^/g, '');
  if (line.kind === 'C') {
    return { ...base, type: 'choice', choices: shuffle([line.answer, ...line.wrong]), answer: line.answer, say: spoken(line.prompt),
      readChoices: !NO_READ_CHOICES.includes(topic.key) && topic.area !== 'grammar' && topic.area !== 'punctuation' };
  }
  if (line.kind === 'F') {
    return { ...base, type: 'truefalse', answer: line.answer, say: spoken(line.prompt) };
  }
  const { words, answer } = tapParts(line.sentence, line.kind);
  return {
    ...base,
    type: line.kind === 'W' ? 'tapword' : 'tapgap',
    words,
    answer,
    answerText: line.kind === 'W' ? words[answer].replace(/[^\w'-]/g, '') : `after "${words[answer]}"`,
    say: `${line.prompt} ${words.join(' ')}`,
  };
}

// Pick a question for a level, new ones first. seen is a Set kept by the caller for one round.
// onlyTappable: false leaves out the tap questions (quick-fire is choices only).
export function topicQuestion(topic, level, seen = new Set(), { choicesOnly = false } = {}) {
  const band = level <= 3.5 ? 0 : level <= 6.5 ? 1 : 2;
  const range = [[0, 7], [7, 14], [14, topic.lines.length]][band];
  const all = topic.lines.map((l, i) => i).filter((i) => !choicesOnly || ['C', 'F'].includes(topic.lines[i].kind));
  const inBand = all.filter((i) => i >= range[0] && i < range[1]);
  const fresh = (list) => list.filter((i) => !seen.has(i));
  const pool = [fresh(inBand), fresh(all), inBand.length ? inBand : all].find((p) => p.length);
  const i = pool[Math.floor(Math.random() * pool.length)];
  seen.add(i);
  return makeQuestion(topic, i);
}
