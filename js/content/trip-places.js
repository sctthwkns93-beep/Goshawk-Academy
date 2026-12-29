// Every place a School Trip can go to, and what is different about each. pre: how the names of its pictures begin.
// opens: the place whose mission must be completed first.
import * as amazon from './amazon.js';
import * as sahara from './sahara.js';

const of = (id, pre, name, c, more) => ({ id, pre, name, missions: c.MISSIONS, animals: c.ANIMALS, facts: c.ANIMAL_FACTS, scenery: c.SCENERY_FACTS, scenes: c.SCENES, words: c.TRIP_WORDS, ...more });
export const TRIPS = {
  amazon: of('amazon', 'amz', 'The Amazon rainforest', amazon, { outside: '#1d3d29' }),
  sahara: of('sahara', 'sah', 'The Sahara desert', sahara, { outside: '#7f5836' }),
};
// Every animal, whichever place it lives in. No two share a name.
export const ALL_ANIMALS = Object.assign({}, ...Object.values(TRIPS).map((t) => t.animals));
