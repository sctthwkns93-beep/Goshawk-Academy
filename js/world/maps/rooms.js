// The three subject rooms. Sumerset (Maths) is a classroom; the others are still empty
// (exhibits: app/world-exhibits.md). Same grid key as the atrium.
import { ATRIUM } from './atrium.js';

const BACK = { label: 'Back to the hall', tag: 'Hall', colour: 'hall', go: 'atrium' };

// Maths, to the left of the hall: a traditional primary classroom (design in app/maths-room-design.md).
// 22 x 16 tiles. Back wall: windows, Number and Fractions stations, the big blackboard, clock and poster.
// Stations (tag shown when close) open the Maths screens; until the learning surfaces are built
// each is a "being set up" spot (soon: true, popup: 'station'). Its way out is on the right.
const STATION = { popup: 'station', soon: true, colour: 'maths' };
export const SUMERSET = {
  id: 'sumerset',
  name: 'Sumerset',
  subject: 'maths',
  floor: 'light_wood',
  wall: 'yellow',
  grid: [
    '######################',
    '#WWWWWWWWWWWWWWWWWWWW#',
    '#WWWWWWWWWWWWWWWWWWWW#',
    '#....................#',
    '#....................#',
    '#....................#',
    '#....................#',
    '#...................' + '.D',
    '#...................' + '.D',
    '#....................#',
    '#....................#',
    '#....................#',
    '#....................#',
    '#....................#',
    '#....................#',
    '######################',
  ],
  props: [
    // Back wall.
    { name: 'window', x: 1, y: 1 },
    { name: 'st_number', x: 3, y: 1 },
    { name: 'clock_wall', x: 7, y: 1 },
    { name: 'big_board', x: 8, y: 1 },
    { name: 'poster_times', x: 14, y: 1 },
    { name: 'st_fractions', x: 15, y: 1 },
    { name: 'cork_board', x: 19, y: 1 },
    { name: 'frame_a', x: 19, y: 2 },
    { name: 'frame_c', x: 20, y: 2 },
    { name: 'bunting_a', x: 1, y: 1 },
    { name: 'bunting_b', x: 14, y: 1 },
    { name: 'bunting_a', x: 19, y: 1 },
    // Teacher's desk (Word problems) at the front, with a globe, cubes and plants.
    { name: 'teacher_desk', x: 9, y: 3 },
    { name: 'green_desk', x: 11, y: 3 },
    { name: 'cubes', x: 13, y: 4 },
    { name: 'globe', x: 14, y: 3 },
    { name: 'plant', x: 6, y: 3 },
    { name: 'plant', x: 17, y: 3 },
    // Pupil desks: two rows of three pairs facing the board.
    { name: 'desk_b', x: 6, y: 5 }, { name: 'desk_b', x: 7, y: 5 },
    { name: 'desk_a', x: 10, y: 5 },
    { name: 'desk_b', x: 14, y: 5 }, { name: 'desk_b', x: 15, y: 5 },
    { name: 'desk_b', x: 6, y: 8 }, { name: 'desk_b', x: 7, y: 8 },
    { name: 'desk_c', x: 10, y: 8 },
    { name: 'desk_b', x: 14, y: 8 }, { name: 'desk_b', x: 15, y: 8 },
    // Maths rug with equipment on it.
    { name: 'rug_numbers', x: 9, y: 10 },
    { name: 'cubes', x: 10, y: 12 },
    { name: 'abacus', x: 12, y: 11 },
    // Left wall: Adding and taking away, Times and dividing, shelves.
    { name: 'st_addsub', x: 1, y: 4 },
    { name: 'st_muldiv', x: 1, y: 7 },
    { name: 'shelf_a', x: 1, y: 10 },
    { name: 'locker', x: 3, y: 10 },
    // Right wall: Measurement, coat racks either side of the door, Shape and data.
    { name: 'st_measure', x: 19, y: 3 },
    { name: 'coat_rack', x: 20, y: 5 },
    { name: 'coat_rack', x: 20, y: 9 },
    { name: 'st_shape', x: 19, y: 11 },
    // Bottom of the room: games corner, times tables machine, quick-fire computers.
    { name: 'arcade_front_a', x: 3, y: 12 },
    { name: 'arcade_front_b', x: 4, y: 12 },
    { name: 'arcade_front_a', x: 5, y: 12 },
    { name: 'machine_tables', x: 7, y: 13 },
    { name: 'computer_row', x: 14, y: 12 },
    { name: 'shelf_b', x: 17, y: 9 },
  ],
  beams: [
    { x: 1, y: 3, w: 2, len: 7, slant: 3 },
  ],
  spots: [
    { id: 'to_hall', x: 21, y: 7, w: 1, h: 2, ...BACK },
    { id: 'st_number', x: 3, y: 1, w: 4, h: 2, label: 'Number and place value', tag: 'Number', colour: 'maths', open: 'maths_topics', area: 'number', surface: 'blackboard' },
    { id: 'st_fractions', x: 15, y: 1, w: 4, h: 2, label: 'Fractions, decimals and percentages', tag: 'Fractions', colour: 'maths', open: 'maths_topics', area: 'fractions', surface: 'blackboard' },
    { id: 'st_addsub', x: 1, y: 4, w: 2, h: 2, label: 'Adding and taking away', tag: 'Add and take away', colour: 'maths', open: 'maths_topics', area: 'addsub', surface: 'blackboard' },
    // Prototype: the first station wired to real learning, shown on a blackboard.
    { id: 'st_muldiv', x: 1, y: 7, w: 2, h: 2, label: 'Times and dividing', tag: 'Times and dividing', colour: 'maths', open: 'maths_topics', area: 'muldiv', surface: 'blackboard' },
    { id: 'st_measure', x: 19, y: 3, w: 2, h: 2, label: 'Measurement', tag: 'Measurement', colour: 'maths', open: 'maths_topics', area: 'measure', surface: 'blackboard' },
    { id: 'st_shape', x: 19, y: 11, w: 2, h: 2, label: 'Shape and data', tag: 'Shape and data', colour: 'maths', open: 'maths_topics', area: 'shape,data', title: 'Shape and data', surface: 'blackboard' },
    { id: 'word_desk', x: 9, y: 3, w: 4, h: 2, label: 'Word problems', tag: 'Word problems', colour: 'maths', open: 'word_problems', surface: 'workbook' },
    { id: 'tables_machine', x: 7, y: 13, w: 2, h: 2, label: 'Times tables', tag: 'Times tables', colour: 'maths', open: 'times_tables', surface: 'workbook' },
    { id: 'quickfire', x: 14, y: 12, w: 4, h: 3, label: 'Quick-fire', tag: 'Quick-fire', colour: 'maths', open: 'quickfire', surface: 'laptop' },
    { id: 'game_swoop', x: 3, y: 12, w: 1, h: 3, label: 'Goshawk Swoop', tag: 'Games', ...STATION },
    { id: 'game_pairs', x: 4, y: 12, w: 1, h: 3, label: 'Memory Pairs', ...STATION },
    { id: 'game_nest', x: 5, y: 12, w: 1, h: 3, label: 'Flight to the Nest', ...STATION },
  ],
  start: { x: 20, y: 7, dir: 'left' },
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
