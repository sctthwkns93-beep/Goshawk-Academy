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
    // Pupils' work board: one certificate pinned up for each Maths area the child has mastered.
    { name: 'work_board', x: 18, y: 1 },
    { name: 'bunting_a', x: 1, y: 1 },
    // Teacher's corner on the left of the board.
    { name: 'teacher_desk', x: 2, y: 3 },
    { name: 'globe', x: 4, y: 3 },
    { name: 'plant', x: 18, y: 3 },
    // The class teacher, an owl, standing by the right end of the board.
    { name: 'owl_teacher', x: 16, y: 3 },
    { name: 'cubes', x: 19, y: 4 },
    // Pupil desks: three pairs in two rows facing the board, each with a chair behind it,
    // and a few left with books, paper and ink on them.
    { name: 'desk_paper', x: 6, y: 6 }, { name: 'desk_b', x: 7, y: 6 },
    { name: 'desk_b', x: 10, y: 6 }, { name: 'desk_apple', x: 11, y: 6 },
    { name: 'desk_ink', x: 14, y: 6 }, { name: 'desk_b', x: 15, y: 6 },
    { name: 'desk_b', x: 6, y: 9 }, { name: 'desk_ink', x: 7, y: 9 },
    { name: 'desk_paper', x: 10, y: 9 }, { name: 'desk_b', x: 11, y: 9 },
    { name: 'desk_b', x: 14, y: 9 }, { name: 'desk_apple', x: 15, y: 9 },
    { name: 'chair_back', x: 6, y: 7 }, { name: 'chair_back', x: 7, y: 7 },
    { name: 'chair_back', x: 10, y: 7 }, { name: 'chair_back', x: 11, y: 7 },
    { name: 'chair_back', x: 14, y: 7 }, { name: 'chair_back', x: 15, y: 7 },
    { name: 'chair_back', x: 6, y: 10 }, { name: 'chair_back', x: 7, y: 10 },
    { name: 'chair_back', x: 10, y: 10 }, { name: 'chair_back', x: 11, y: 10 },
    { name: 'chair_back', x: 14, y: 10 }, { name: 'chair_back', x: 15, y: 10 },
    // Left wall: windows letting the sun in, shelves and a locker between them.
    { name: 'window_side', x: 0, y: 4 },
    { name: 'window_side', x: 0, y: 8 },
    { name: 'shelf_a', x: 1, y: 6 },
    { name: 'locker', x: 1, y: 9 },
    // Right wall: coat racks either side of the door to the hall.
    { name: 'coat_rack', x: 20, y: 5 },
    { name: 'coat_rack', x: 20, y: 9 },
    { name: 'shelf_b', x: 17, y: 12 },
    // Counting cubes and an abacus near the bottom of the room.
    { name: 'cubes', x: 9, y: 12 },
    { name: 'abacus', x: 11, y: 12 },
    // Games corner: a rug, three arcade cabinets and a sign.
    { name: 'rug_red', x: 2, y: 11 },
    { name: 'arcade_front_a', x: 3, y: 10 },
    { name: 'arcade_front_b', x: 4, y: 10 },
    { name: 'arcade_front_a', x: 5, y: 10 },
    { name: 'sign_games', x: 6, y: 12 },
  ],
  // Sunlight from the two left windows, spreading across the floor, with dust floating in it.
  dust: true,
  beams: [
    { dir: 'right', x: 1, y: 4, w: 2, len: 9, slant: 2 },
    { dir: 'right', x: 1, y: 8, w: 2, len: 9, slant: 2 },
  ],
  spots: [
    { id: 'to_hall', x: 21, y: 7, w: 1, h: 2, ...BACK },
    // The one place for the Maths learning: opens the Maths board menu on a blackboard.
    { id: 'maths_board', x: 5, y: 1, w: 12, h: 2, label: 'Maths board', tag: 'Maths board', colour: 'maths', open: 'maths_board', surface: 'blackboard', glow: true },
    // The owl teacher: says hello (good morning or good afternoon) when you come in, and again
    // when you talk to her (js/content/world/owl.js).
    { id: 'owl', x: 16, y: 4, w: 1, h: 1, label: 'Talk to Professor Hoot', talk: 'owl' },
    // Things to look at: tapping shows a fun maths fact (js/content/world/facts.js).
    { id: 'work_board', x: 18, y: 1, w: 3, h: 2, label: 'Look at my certificates', colour: 'maths', open: 'certificates', surface: 'workbook' },
    { id: 'look_teacher', x: 2, y: 3, w: 2, h: 1, label: 'Look at the desk', look: 'teacher' },
    { id: 'look_globe', x: 4, y: 3, w: 1, h: 1, label: 'Look at the globe', look: 'globe' },
    { id: 'look_clock', x: 17, y: 1, w: 1, h: 2, label: 'Look at the clock', look: 'clock' },
    { id: 'look_books', x: 1, y: 6, w: 2, h: 1, label: 'Look at the books', look: 'books' },
    { id: 'look_cubes', x: 9, y: 12, w: 1, h: 1, label: 'Look at the cubes', look: 'cubes' },
    { id: 'look_abacus', x: 11, y: 12, w: 2, h: 1, label: 'Look at the abacus', look: 'abacus' },
    { id: 'game_swoop', x: 3, y: 10, w: 1, h: 3, label: 'Goshawk Swoop', tag: 'Games', colour: 'maths', open: 'game_swoop', surface: 'arcade' },
    { id: 'game_pairs', x: 4, y: 10, w: 1, h: 3, label: 'Memory Pairs', colour: 'maths', open: 'game_pairs', surface: 'arcade' },
    { id: 'game_nest', x: 5, y: 10, w: 1, h: 3, label: 'Flight to the Nest', colour: 'maths', open: 'game_nest', surface: 'arcade' },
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
