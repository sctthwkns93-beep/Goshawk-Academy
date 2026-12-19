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
//   findTopic, question(topic, level, seen)   to run a lesson
//   yearKey            device storage name for the year last chosen on the board
//   legacy             true only for Maths: it keeps the storage names it already had on devices
import * as MATHS from '../content/maths/topics/index.js';
import * as ENGLISH from '../content/english/topics.js';
import * as SCIENCE from '../content/science/topics.js';

// ---------- Maths: six areas (Shape and data are one area) ----------
const MATHS_AREAS = [
  { key: 'number', name: 'Number and place value', short: 'Number', topicAreas: ['number'] },
  { key: 'addsub', name: 'Adding and taking away', short: 'Adding and taking away', topicAreas: ['addsub'] },
  { key: 'muldiv', name: 'Times and dividing', short: 'Times and dividing', topicAreas: ['muldiv'] },
  { key: 'fractions', name: 'Fractions, decimals and percentages', short: 'Fractions', topicAreas: ['fractions'] },
  { key: 'measure', name: 'Measurement', short: 'Measurement', topicAreas: ['measure'] },
  { key: 'shape_data', name: 'Shape and data', short: 'Shape and data', topicAreas: ['shape', 'data'] },
];

// ---------- English: Grammar, Punctuation, Vocabulary (Spelling and Reading are added in Step 3) ----------
const ENGLISH_AREAS = [
  { key: 'grammar', name: 'Grammar', short: 'Grammar', topicAreas: ['grammar'] },
  { key: 'punctuation', name: 'Punctuation', short: 'Punctuation', topicAreas: ['punctuation'] },
  { key: 'vocabulary', name: 'Vocabulary', short: 'Vocabulary', topicAreas: ['vocabulary'] },
];

const unitOf = (topic) => ({ topicId: topic.id, topic, name: topic.name });

export const LESSON_SUBJECTS = {
  maths: {
    id: 'maths',
    name: 'Maths',
    activity: 'maths_lesson',
    legacy: true,
    years: MATHS.TOPIC_YEARS,
    expectedLevel: MATHS.TOPIC_EXPECTED_LEVEL,
    areas: () => MATHS_AREAS,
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
    units: (year, area) => ENGLISH.TOPICS.filter((t) => t.year === year && area.topicAreas.includes(t.area)).map(unitOf),
    findTopic: ENGLISH.findTopic,
    question: (topic, level, seen) => ENGLISH.topicQuestion(topic, level, seen),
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
    question: (topic, level, seen) => SCIENCE.topicQuestion(topic, level, seen),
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
