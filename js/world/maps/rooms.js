// The three subject rooms. Empty for now: exhibits arrive in World Phase 2
// (see app/world-exhibits.md). Same grid key as the atrium.
import { ATRIUM } from './atrium.js';

const BACK = { label: 'Back to the hall', tag: 'Hall', colour: 'hall', go: 'atrium' };

// Maths, to the left of the hall. Its way out is on the right.
export const SUMERSET = {
  id: 'sumerset',
  name: 'Sumerset',
  subject: 'maths',
  floor: 'teal_tiles',
  wall: 'yellow',
  grid: [
    '################',
    '#WWWWWWWWWWWWWW#',
    '#WWWWWWWWWWWWWW#',
    '#..............#',
    '#..............#',
    '#..............#',
    '#..............D',
    '#..............D',
    '#..............#',
    '#..............#',
    '#..............#',
    '################',
  ],
  props: [
    { name: 'chart', x: 3, y: 1 },
    { name: 'chalkboard', x: 7, y: 1 },
    { name: 'window', x: 11, y: 1 },
    { name: 'desk_row', x: 3, y: 5 },
    { name: 'desk_row', x: 3, y: 8 },
    { name: 'plant', x: 1, y: 2 },
    { name: 'plant_small', x: 14, y: 9 },
  ],
  spots: [{ id: 'to_hall', x: 15, y: 6, w: 1, h: 2, ...BACK }],
  start: { x: 14, y: 6, dir: 'left' },
};

// English, up from the hall. Its way out is at the bottom.
export const VERBSHIRE = {
  id: 'verbshire',
  name: 'Verbshire',
  subject: 'english',
  floor: 'grey_stone',
  wall: 'beige',
  grid: [
    '################',
    '#WWWWWWWWWWWWWW#',
    '#WWWWWWWWWWWWWW#',
    '#..............#',
    '#..............#',
    '#..............#',
    '#..............#',
    '#..............#',
    '#..............#',
    '#..............#',
    '#..............#',
    '#######DD#######',
  ],
  props: [
    { name: 'bookcase', x: 1, y: 2 },
    { name: 'bookcase', x: 3, y: 2 },
    { name: 'chalkboard', x: 7, y: 1 },
    { name: 'bookcase', x: 11, y: 2 },
    { name: 'bookcase', x: 13, y: 2 },
    { name: 'rug_blue', x: 6, y: 5 },
    { name: 'sofa_purple', x: 2, y: 7 },
    { name: 'plant', x: 14, y: 8 },
  ],
  spots: [{ id: 'to_hall', x: 7, y: 11, w: 2, h: 1, ...BACK }],
  start: { x: 7, y: 10, dir: 'up' },
};

// Science, to the right of the hall. Its way out is on the left.
export const FOSSIL_FALLS = {
  id: 'fossil_falls',
  name: 'Fossil Falls',
  subject: 'science',
  floor: 'red_brick',
  wall: 'grey',
  grid: [
    '################',
    '#WWWWWWWWWWWWWW#',
    '#WWWWWWWWWWWWWW#',
    '#..............#',
    '#..............#',
    '#..............#',
    'D..............#',
    'D..............#',
    '#..............#',
    '#..............#',
    '#..............#',
    '################',
  ],
  props: [
    { name: 'window', x: 3, y: 1 },
    { name: 'chart', x: 7, y: 1 },
    { name: 'window', x: 11, y: 1 },
    { name: 'globe', x: 6, y: 3 },
    { name: 'globe', x: 9, y: 3 },
    { name: 'palm', x: 14, y: 2 },
    { name: 'plant', x: 14, y: 9 },
  ],
  spots: [{ id: 'to_hall', x: 0, y: 6, w: 1, h: 2, ...BACK }],
  start: { x: 1, y: 6, dir: 'right' },
};

export const ROOMS = {
  atrium: ATRIUM,
  sumerset: SUMERSET,
  verbshire: VERBSHIRE,
  fossil_falls: FOSSIL_FALLS,
};
