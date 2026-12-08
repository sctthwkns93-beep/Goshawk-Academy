// All Maths topics. Areas set the order and headings on the topic screen.
// Every topic: key (stable, part of the saved topic ID), year, area, name, make(level).
import { NUMBER_TOPICS } from './number.js';
import { FRACTION_TOPICS } from './fractions.js';
import { MEASURE_TOPICS } from './measure.js';
import { SHAPE_TOPICS } from './shape.js';
import { DATA_TOPICS } from './data.js';

export const AREAS = [
  { key: 'number', name: 'Number and place value' },
  { key: 'addsub', name: 'Adding and taking away' },
  { key: 'muldiv', name: 'Times and dividing' },
  { key: 'fractions', name: 'Fractions, decimals and percentages' },
  { key: 'measure', name: 'Measurement' },
  { key: 'shape', name: 'Shape and position' },
  { key: 'data', name: 'Data' },
];

// Topic difficulty: start at level 3; mastered at level 5 or above (with 80% of the last 20 right).
export const TOPIC_START_LEVEL = 3;
export const TOPIC_EXPECTED_LEVEL = 5;

export const TOPICS = [...NUMBER_TOPICS, ...FRACTION_TOPICS, ...MEASURE_TOPICS, ...SHAPE_TOPICS, ...DATA_TOPICS].map((t) => ({ ...t, id: `maths.${t.key}` }));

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
