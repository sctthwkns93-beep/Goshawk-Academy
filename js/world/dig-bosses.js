// Which boss is on floor 10 of each era of the Time Machine, and how many hits it takes. Each era's is a
// little trickier than the last (Scott, 28 Dec 2026). Their words: BOSS_WORDS in js/content/time-machine.js.
import { BOSS, createBoss } from './dig-boss.js';
import { KNIGHT, createKnight } from './dig-knight.js';
import { PROW, createProw } from './dig-prow.js';
import { GRENDEL, createGrendel } from './dig-grendel.js';
import { TORTOISE, createTortoise } from './dig-tortoise.js';
import { HORSE, createHorse } from './dig-horse.js';
import { SPHINX, createSphinx } from './dig-sphinx.js';
import { WALKER, createWalker } from './dig-walking-stone.js';
import { BEAR, createBear } from './dig-cave-bear.js';
import { REX, createRex } from './dig-rex.js';

export const BOSSES = {
  victorians: { hits: BOSS.hits, make: createBoss },
  tudors: { hits: KNIGHT.hits, make: createKnight },
  vikings: { hits: PROW.hits, make: createProw },
  saxons: { hits: GRENDEL.hits, make: createGrendel },
  romans: { hits: TORTOISE.hits, make: createTortoise },
  greeks: { hits: HORSE.hits, make: createHorse },
  egypt: { hits: SPHINX.hits, make: createSphinx },
  stone_age: { hits: WALKER.hits, make: createWalker },
  ice_age: { hits: BEAR.hits, make: createBear },
  dinosaurs: { hits: REX.hits, make: createRex },
};
