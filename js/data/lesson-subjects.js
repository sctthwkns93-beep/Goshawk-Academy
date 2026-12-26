// The subjects that have lessons, and the few things that differ between them.
// Everything else about lessons (passing, feathers, ranks, today's set, saving) is shared and
// lives in js/data/lessons.js, js/data/today.js and js/balance.js.
//
// To give another subject lessons, add an entry here. A subject says:
//   id, name           the subject's id (the first part of every topic id) and its name
//   activity           the activity name its lesson sessions are saved under
//   years              the years that have lessons (from its topic files, so a new year appears alone)
//   expectedLevel      the level lesson questions are fixed at
//   areas(year)        the lesson areas for a year, in order: { key, name, short }
//   units(year, area)  the lessons in one area, in order: { topicId, topic, name }
//   findTopic, question(topic, level, seen, index)   to run a lesson
//   yearKey            device storage name for the year last chosen on the board
//   legacy             true only for Maths: it keeps the storage names it already had on devices
import * as MATHS from '../content/maths/topics/index.js';
import * as ENGLISH from '../content/english/topics.js';
import * as SCIENCE from '../content/science/topics.js';
import * as SPELL from '../content/english/spelling-words.js';
import * as READ from '../content/english/reading.js';
import { shuffle } from '../content/maths/games.js';

// ---------- Maths: six areas (Shape and data are one area), and a seventh in Year 6 ----------
const MATHS_AREAS = [
  { key: 'number', name: 'Number and place value', short: 'Number', topicAreas: ['number'] },
  { key: 'addsub', name: 'Adding and taking away', short: 'Adding and taking away', topicAreas: ['addsub'] },
  { key: 'muldiv', name: 'Times and dividing', short: 'Times and dividing', topicAreas: ['muldiv'] },
  { key: 'fractions', name: 'Fractions, decimals and percentages', short: 'Fractions', topicAreas: ['fractions'] },
  { key: 'measure', name: 'Measurement', short: 'Measurement', topicAreas: ['measure'] },
  { key: 'shape_data', name: 'Shape and data', short: 'Shape and data', topicAreas: ['shape', 'data'] },
  { key: 'ratio', name: 'Ratio and algebra', short: 'Ratio and algebra', topicAreas: ['ratio'] },
];

// ---------- English: Grammar, Punctuation, Vocabulary, Spelling, Reading ----------
const ENGLISH_AREAS = [
  { key: 'grammar', name: 'Grammar', short: 'Grammar', topicAreas: ['grammar'] },
  { key: 'punctuation', name: 'Punctuation', short: 'Punctuation', topicAreas: ['punctuation'] },
  { key: 'vocabulary', name: 'Vocabulary', short: 'Vocabulary', topicAreas: ['vocabulary'] },
  { key: 'spelling', name: 'Spelling', short: 'Spelling', topicAreas: ['spelling'] },
  { key: 'reading', name: 'Reading', short: 'Reading', topicAreas: ['reading'] },
];

// Spelling lessons (Scott, 19 Dec 2026): the year's word list in list order, 10 words a lesson.
// Years 3 and 4 have 104 words, so the last four lessons hold 11 words and each play asks 10 of
// them (a different one left out each time). Lesson ids: english.y4.spelling.l01 and so on.
const SPELLING_PER_LESSON = 10;
function spellingLessons(year) {
  const list = SPELL.findList(SPELL.defaultList(year));
  const total = list.words.length;
  const count = Math.floor(total / SPELLING_PER_LESSON);
  const extra = total - count * SPELLING_PER_LESSON;
  const lessons = [];
  let from = 0;
  for (let i = 0; i < count; i += 1) {
    const size = SPELLING_PER_LESSON + (i >= count - extra ? 1 : 0);
    lessons.push({
      id: `english.y${year}.spelling.l${String(i + 1).padStart(2, '0')}`,
      name: `Words ${from + 1} to ${from + size}`,
      year, area: 'spelling', kind: 'spelling', listKey: list.key,
      words: list.words.slice(from, from + size),
    });
    from += size;
  }
  return lessons;
}

// Reading lessons: one per passage, in the order of the passages (10 questions each).
const readingLessons = (year) => READ.PASSAGES.filter((p) => p.year === year)
  .map((p) => ({ id: p.id, name: p.title, year, area: 'reading', kind: 'reading', passage: p }));

// Every English lesson topic: the topic banks, then spelling, then reading.
const englishLessonTopics = (year) => [
  ...ENGLISH.TOPICS.filter((t) => t.year === year),
  ...spellingLessons(year),
  ...readingLessons(year),
];
function englishFindTopic(id) {
  for (const year of ENGLISH.TOPIC_YEARS) {
    const t = englishLessonTopics(year).find((x) => x.id === id);
    if (t) return t;
  }
  return undefined;
}
// The question for a lesson topic. Spelling asks 10 words, chosen once per play and kept in
// `seen`; Reading asks the passage questions in order.
function englishQuestion(topic, level, seen = new Set(), index = 0) {
  if (topic.kind === 'reading') return READ.readingQuestion(topic.passage, index);
  if (topic.kind === 'spelling') {
    if (!seen.words) seen.words = shuffle([...topic.words]).slice(0, SPELLING_PER_LESSON);
    return SPELL.spellingQuestion(seen.words[index % seen.words.length], 'test');
  }
  return englishBank(topic, level, seen);
}

const unitOf = (topic) => ({ topicId: topic.id, topic, name: topic.name });

// English and Science lessons (Scott, 19 Dec 2026, option A): each topic bank has 20 questions,
// easy first (7 easy, 7 standard, 6 hard). A lesson draws its 10 from the easy and standard
// questions together, never the hard ones, new ones first, so 9 of 10 right means the topic is
// secure at the expected standard. The hard questions stay in Topic practice for stretch.
const LESSON_BANK_SIZE = 14;
function fromBank(makeQuestion) {
  return (topic, level, seen = new Set()) => {
    const all = [...Array(Math.min(LESSON_BANK_SIZE, topic.lines.length)).keys()];
    const fresh = all.filter((i) => !seen.has(i));
    const pool = fresh.length ? fresh : all;
    const i = pool[Math.floor(Math.random() * pool.length)];
    seen.add(i);
    return makeQuestion(topic, i);
  };
}

const englishBank = fromBank(ENGLISH.makeQuestion);

export const LESSON_SUBJECTS = {
  maths: {
    id: 'maths',
    name: 'Maths',
    activity: 'maths_lesson',
    legacy: true,
    years: MATHS.TOPIC_YEARS,
    expectedLevel: MATHS.TOPIC_EXPECTED_LEVEL,
    // Only the areas that have lessons that year: Ratio and algebra is Year 6 only.
    areas: (year) => MATHS_AREAS.filter((a) => MATHS.TOPICS.some((t) => t.year === year && a.topicAreas.includes(t.area)))
      .map((a) => (a.topicAreas.length === 1 ? { ...a, name: MATHS.areaName(a.key, year) } : a)),
    units: (year, area) => MATHS.TOPICS.filter((t) => t.year === year && area.topicAreas.includes(t.area)).map(unitOf),
    findTopic: MATHS.findTopic,
    question: (topic, level) => MATHS.topicQuestion(topic, level),
    yearKey: 'goshawk.mathsYear.',
  },
  english: {
    id: 'english',
    name: 'English',
    activity: 'english_lesson',
    years: ENGLISH.TOPIC_YEARS,
    expectedLevel: ENGLISH.TOPIC_EXPECTED_LEVEL,
    areas: () => ENGLISH_AREAS,
    units: (year, area) => englishLessonTopics(year).filter((t) => area.topicAreas.includes(t.area)).map(unitOf),
    findTopic: englishFindTopic,
    question: englishQuestion,
    yearKey: 'goshawk.englishYear.',
  },
  science: {
    id: 'science',
    name: 'Science',
    activity: 'science_lesson',
    years: SCIENCE.TOPIC_YEARS,
    expectedLevel: SCIENCE.TOPIC_EXPECTED_LEVEL,
    // Science areas are the units, and a unit can have a different name in a different year.
    areas: (year) => SCIENCE.unitsFor(year).map((u) => ({ key: u.key, name: u.name, short: u.short, topicAreas: [u.key] })),
    units: (year, area) => SCIENCE.TOPICS.filter((t) => t.year === year && t.unit === area.key).map(unitOf),
    findTopic: SCIENCE.findTopic,
    question: fromBank(SCIENCE.makeQuestion),
    yearKey: 'goshawk.scienceYear.',
  },
};

export const SUBJECT_IDS = Object.keys(LESSON_SUBJECTS);

// A subject's config from its id (or from a topic id such as 'english.y4.nouns').
export function lessonSubject(idOrTopicId) {
  const id = String(idOrTopicId).split('.')[0];
  const subject = LESSON_SUBJECTS[id];
  if (!subject) throw new Error(`No lessons for subject '${id}'`);
  return subject;
}
