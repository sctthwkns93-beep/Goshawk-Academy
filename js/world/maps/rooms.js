// The three subject rooms. Sumerset (Maths) is a classroom; the others are still empty
// (exhibits: app/world-exhibits.md). Same grid key as the atrium.
import { ATRIUM } from './atrium.js';

const BACK = { label: 'Back to the hall', tag: 'Hall', colour: 'hall', go: 'atrium' };

// Maths, to the left of the hall: a traditional primary classroom (design in app/maths-room-design.md).
// 22 x 16 tiles. The wide Maths board on the back wall is the focus: it opens every Maths learning
// screen (js/screens/maths/board.js). The three arcade cabinets (games) are still "being set up"
// spots (soon: true, popup: 'station'). Its way out is on the right.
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
    // Back wall: the Maths board is the focus, with a clock, posters, bunting and windows.
    { name: 'window', x: 1, y: 1 },
    { name: 'poster_times', x: 3, y: 1 },
    { name: 'maths_board', x: 5, y: 1 },
    { name: 'clock_wall', x: 17, y: 1 },
    { name: 'cork_board', x: 19, y: 1 },
    { name: 'frame_a', x: 19, y: 2 },
    { name: 'frame_c', x: 20, y: 2 },
    { name: 'bunting_a', x: 1, y: 1 },
    { name: 'bunting_a', x: 19, y: 1 },
    // Teacher's corner on the left of the board.
    { name: 'teacher_desk', x: 2, y: 3 },
    { name: 'globe', x: 4, y: 3 },
    { name: 'plant', x: 18, y: 3 },
    { name: 'cubes', x: 19, y: 4 },
    // Number rug in front of the board (the goshawk stands here to use it).
    { name: 'rug_numbers', x: 9, y: 3 },
    // Pupil desks: two rows facing the board, with a clear aisle in the middle.
    { name: 'desk_b', x: 6, y: 6 }, { name: 'desk_b', x: 7, y: 6 },
    { name: 'desk_a', x: 10, y: 6 },
    { name: 'desk_b', x: 14, y: 6 }, { name: 'desk_b', x: 15, y: 6 },
    { name: 'desk_b', x: 6, y: 9 }, { name: 'desk_b', x: 7, y: 9 },
    { name: 'desk_c', x: 10, y: 9 },
    { name: 'desk_b', x: 14, y: 9 }, { name: 'desk_b', x: 15, y: 9 },
    // Walls and corners: shelves, lockers, coat racks either side of the door.
    { name: 'shelf_a', x: 1, y: 6 },
    { name: 'locker', x: 1, y: 9 },
    { name: 'coat_rack', x: 20, y: 5 },
    { name: 'coat_rack', x: 20, y: 9 },
    { name: 'shelf_b', x: 17, y: 11 },
    { name: 'cubes', x: 9, y: 12 },
    { name: 'abacus', x: 12, y: 12 },
    // Games corner: three arcade cabinets.
    { name: 'arcade_front_a', x: 3, y: 12 },
    { name: 'arcade_front_b', x: 4, y: 12 },
    { name: 'arcade_front_a', x: 5, y: 12 },
  ],
  beams: [],
  spots: [
    { id: 'to_hall', x: 21, y: 7, w: 1, h: 2, ...BACK },
    // The one place for the Maths learning: opens the Maths board menu on a blackboard.
    { id: 'maths_board', x: 5, y: 1, w: 12, h: 2, label: 'Maths board', tag: 'Maths board', colour: 'maths', open: 'maths_board', surface: 'blackboard' },
    { id: 'game_swoop', x: 3, y: 12, w: 1, h: 3, label: 'Goshawk Swoop', tag: 'Games', colour: 'maths', open: 'game_swoop', surface: 'arcade' },
    { id: 'game_pairs', x: 4, y: 12, w: 1, h: 3, label: 'Memory Pairs', colour: 'maths', open: 'game_pairs', surface: 'arcade' },
    { id: 'game_nest', x: 5, y: 12, w: 1, h: 3, label: 'Flight to the Nest', colour: 'maths', open: 'game_nest', surface: 'arcade' },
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
