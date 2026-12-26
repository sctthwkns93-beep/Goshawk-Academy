// All Maths topics. Areas set the order and headings on the topic screen.
// Every topic: key (stable, part of the saved topic ID), year, area, name, make(level).
import { NUMBER_Y2_TOPICS } from './number-y2.js';
import { TIMES_FRACTIONS_Y2_TOPICS } from './times-fractions-y2.js';
import { MEASURE_Y2_TOPICS } from './measure-y2.js';
import { SHAPE_DATA_Y2_TOPICS } from './shape-data-y2.js';
import { NUMBER_Y3_TOPICS } from './number-y3.js';
import { TIMES_FRACTIONS_Y3_TOPICS } from './times-fractions-y3.js';
import { MEASURE_Y3_TOPICS } from './measure-y3.js';
import { SHAPE_DATA_Y3_TOPICS } from './shape-data-y3.js';
import { NUMBER_TOPICS } from './number.js';
import { FRACTION_TOPICS } from './fractions.js';
import { MEASURE_TOPICS } from './measure.js';
import { SHAPE_TOPICS } from './shape.js';
import { DATA_TOPICS } from './data.js';
import { NUMBER_Y6_TOPICS } from './number-y6.js';
import { FRACTION_Y6_TOPICS } from './fractions-y6.js';
import { MEASURE_Y6_TOPICS } from './measure-y6.js';
import { SHAPE_DATA_Y6_TOPICS } from './shape-data-y6.js';
import { RATIO_Y6_TOPICS } from './ratio-y6.js';

export const AREAS = [
  { key: 'number', name: 'Number and place value' },
  { key: 'addsub', name: 'Adding and taking away' },
  { key: 'muldiv', name: 'Times and dividing' },
  { key: 'fractions', name: 'Fractions, decimals and percentages' },
  { key: 'measure', name: 'Measurement' },
  { key: 'shape', name: 'Shape and position' },
  { key: 'data', name: 'Data' },
  { key: 'ratio', name: 'Ratio and algebra' }, // Year 6 only
];

// An area's name for a year. Years 2 and 3 have no decimals or percentages, so their area is just
// "Fractions" (Scott, 26 Dec 2026).
const YEAR_NAMES = { 2: { fractions: 'Fractions' }, 3: { fractions: 'Fractions' } };
export const areaName = (key, year) => (YEAR_NAMES[year] || {})[key] || (AREAS.find((a) => a.key === key) || {}).name;

// Topic difficulty: start at level 3; mastered at level 5 or above (with 80% of the last 20 right).
export const TOPIC_START_LEVEL = 3;
export const TOPIC_EXPECTED_LEVEL = 5;

// Years still being built. They stay out of the app until every lesson is written, so a child
// never sees half a year. Put a year here while it is being built (and in HIDDEN_YEAR_GROUPS in
// js/config.js if parents should not be able to choose it yet).
const HIDDEN_YEARS = [3]; // Year 3 is being built (26 Dec 2026)

export const ALL_TOPICS = [...NUMBER_Y2_TOPICS, ...TIMES_FRACTIONS_Y2_TOPICS, ...MEASURE_Y2_TOPICS, ...SHAPE_DATA_Y2_TOPICS, ...NUMBER_Y3_TOPICS, ...TIMES_FRACTIONS_Y3_TOPICS, ...MEASURE_Y3_TOPICS, ...SHAPE_DATA_Y3_TOPICS, ...NUMBER_TOPICS, ...NUMBER_Y6_TOPICS, ...FRACTION_TOPICS, ...FRACTION_Y6_TOPICS, ...MEASURE_TOPICS, ...MEASURE_Y6_TOPICS, ...SHAPE_TOPICS, ...DATA_TOPICS, ...SHAPE_DATA_Y6_TOPICS, ...RATIO_Y6_TOPICS].map((t) => ({ ...t, id: `maths.${t.key}` }));
export const TOPICS = ALL_TOPICS.filter((t) => !HIDDEN_YEARS.includes(t.year));

export const TOPIC_YEARS = [...new Set(TOPICS.map((t) => t.year))].sort();

export function findTopic(id) {
  return TOPICS.find((t) => t.id === id) || null;
}

// One question for a topic at a level, in the shared question format.
export function topicQuestion(topic, level) {
  const q = topic.make(level);
  const { idPart, ...rest } = q;
  return { ...rest, id: `${topic.id}:${idPart}`, topicId: topic.id, level };
}
