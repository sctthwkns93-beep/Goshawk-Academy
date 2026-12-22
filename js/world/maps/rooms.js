// The three subject rooms. Maths is a classroom; the others are still empty
// (exhibits: app/world-exhibits.md). Same grid key as the atrium.
import { ATRIUM } from './atrium.js';
import { TROPHY_ROOM } from './trophy.js';
import { BATHROOM } from './bathroom.js';

const BACK = { label: 'Back to the hall', tag: 'Hall', colour: 'hall', go: 'atrium' };

// Maths, to the left of the hall: a traditional primary classroom (design in app/maths-room-design.md).
// 22 x 16 tiles. The wide Maths board on the back wall is the focus: it opens every Maths learning
// screen (js/screens/maths/board.js). The arcade cabinets play the Maths games.
// Its way out is on the right.
export const SUMERSET = {
  id: 'sumerset',
  name: 'Maths',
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
    // Games corner: a rug, four arcade cabinets and a sign. The one on the left is the Times tables
    // racer (app/arcade-design.md); plaza: hidden when a parent switches these games off.
    { name: 'rug_red', x: 2, y: 11 },
    { name: 'arcade_front_b', x: 2, y: 10, plaza: true },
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
    { id: 'racer', x: 2, y: 10, w: 1, h: 3, label: 'Times tables racer', colour: 'maths', game: 'racer', plaza: true },
    { id: 'game_swoop', x: 3, y: 10, w: 1, h: 3, label: 'Goshawk Swoop', tag: 'Games', colour: 'maths', open: 'game_swoop', surface: 'arcade' },
    { id: 'game_pairs', x: 4, y: 10, w: 1, h: 3, label: 'Memory Pairs', colour: 'maths', open: 'game_pairs', surface: 'arcade' },
    { id: 'game_nest', x: 5, y: 10, w: 1, h: 3, label: 'Flight to the Nest', colour: 'maths', open: 'game_nest', surface: 'arcade' },
  ],
  start: { x: 20, y: 7, dir: 'left' },
};

// English, up from the hall: a bright library with a reading nook on the left (design in
// app/english-room-design.md). 26 x 15 tiles. The wide English board on the back wall is the
// focus and opens every English activity. The nook is a second way into Reading. The way out
// is at the bottom, straight in front of the board.
export const VERBSHIRE = {
  id: 'verbshire',
  name: 'English',
  subject: 'english',
  floor: 'pale_wood',
  wall: 'sky',
  viewTiles: 15,
  grid: [
    '##########################',
    '#######WWWWWWWWWWWWWWWWWW#',
    '#######WWWWWWWWWWWWWWWWWW#',
    '#######..................#',
    '#WWWWWW..................#',
    '#WWWWWW..................#',
    '#........................#',
    '#........................#',
    '#........................#',
    '#........................#',
    '#........................#',
    '#........................#',
    '#........................#',
    '#######..................#',
    '###############DD#########',
  ],
  props: [
    // Back wall: magnetic letters, clock, the English board and the certificates board.
    { name: 'letter_wall', x: 7, y: 1 },
    { name: 'clock_wall', x: 9, y: 1 },
    { name: 'english_board', x: 10, y: 1 },
    { name: 'work_board', x: 22, y: 1 },
    { name: 'mr_inkwell', x: 21, y: 3 },
    // Pupil desks: three pairs in two rows facing the board.
    ...[[5, ['desk_paper', 'desk_b', 'desk_b', 'desk_apple', 'desk_ink', 'desk_b']], [8, ['desk_b', 'desk_ink', 'desk_paper', 'desk_b', 'desk_b', 'desk_apple']]]
      .flatMap(([y, names]) => [11, 12, 15, 16, 19, 20].flatMap((x, i) => [{ name: names[i], x, y }, { name: 'chair_back', x, y: y + 1 }])),
    // Reading nook: big window, rainbow rug, beanbags and low bookcases.
    { name: 'window_big', x: 1, y: 4, ox: 8 },
    { name: 'window_side', x: 0, y: 7 },
    { name: 'window_side', x: 0, y: 10 },
    { name: 'rug_rainbow', x: 1, y: 7, oy: 6 },
    { name: 'beanbag_red', x: 1, y: 7 },
    { name: 'beanbag_yellow', x: 4, y: 7 },
    { name: 'beanbag_teal', x: 1, y: 10 },
    { name: 'book_pile', x: 3, y: 8 },
    { name: 'library_low', x: 2, y: 11 },
    { name: 'library_low', x: 4, y: 11 },
    { name: 'pot_sunflower', x: 1, y: 12 },
    { name: 'plant', x: 6, y: 5 },
    // Things that are just for fun: the flying book's stand, the typewriter, the restless bookcase.
    { name: 'book_stand', x: 8, y: 5 },
    { name: 'typewriter', x: 23, y: 5 },
    { name: 'library_s', x: 22, y: 7 },
    { name: 'library_m', x: 18, y: 10 },
    { name: 'books_loose', x: 22, y: 12 },
    { name: 'pot_plant_b', x: 24, y: 12 },
    // Games corner. The cabinet on the left is Letter Rain (app/arcade-design.md).
    { name: 'rug_red', x: 7, y: 11 },
    { name: 'arcade_front_b', x: 7, y: 10, plaza: true },
    { name: 'arcade_front_a', x: 8, y: 10 },
    { name: 'arcade_front_b', x: 9, y: 10 },
    { name: 'arcade_front_a', x: 10, y: 10 },
    { name: 'sign_games', x: 11, y: 11 },
    // The way in.
    { name: 'rug_blue', x: 15, y: 10, ox: -8 },
    { name: 'plant', x: 13, y: 12 },
  ],
  dust: true,
  beams: [
    { dir: 'right', x: 1, y: 7, w: 2, len: 11, slant: 2 },
    { dir: 'right', x: 1, y: 10, w: 2, len: 9, slant: 2 },
    { x: 1.5, y: 6, w: 4.5, len: 5, slant: 1 },
  ],
  spots: [
    { id: 'to_hall', x: 15, y: 14, w: 2, h: 1, ...BACK },
    { id: 'english_board', x: 10, y: 1, w: 12, h: 2, label: 'English board', tag: 'English board', colour: 'english', glow: true, open: 'english_board', surface: 'blackboard' },
    { id: 'reading', x: 2, y: 9, w: 3, h: 1, label: 'Read in the nook', tag: 'Reading nook', colour: 'english', open: 'reading', surface: 'blackboard' },
    { id: 'work_board', x: 22, y: 1, w: 3, h: 2, label: 'Look at my certificates', colour: 'english', open: 'certificates', surface: 'workbook' },
    { id: 'inkwell', x: 21, y: 4, w: 2, h: 1, label: 'Talk to Mr Inkwell', talk: 'inkwell' },
    { id: 'fx_letters', x: 7, y: 1, w: 2, h: 2, label: 'Jumble the letters', look: 'letters', fx: 'letters', factDelay: 2600 },
    { id: 'fx_book', x: 8, y: 5, w: 1, h: 2, label: 'Open the flying book', look: 'book', fx: 'book' },
    { id: 'fx_typewriter', x: 23, y: 5, w: 2, h: 2, label: 'Type something', look: 'typewriter', fx: 'typewriter', factDelay: 2700 },
    { id: 'fx_bookcase', x: 18, y: 11, w: 4, h: 3, label: 'Look at the restless bookcase', look: 'bookcase', fx: 'bookcase' },
    { id: 'letters', x: 7, y: 10, w: 1, h: 3, label: 'Letter Rain', colour: 'english', game: 'letters', plaza: true },
    { id: 'game_swoop', x: 8, y: 10, w: 1, h: 3, label: 'Word Swoop', tag: 'Games', colour: 'english', open: 'game_swoop', surface: 'arcade' },
    { id: 'game_pairs', x: 9, y: 10, w: 1, h: 3, label: 'Word Pairs', colour: 'english', open: 'game_pairs', surface: 'arcade' },
    { id: 'game_nest', x: 10, y: 10, w: 1, h: 3, label: 'Flight to the Nest', colour: 'english', open: 'game_nest', surface: 'arcade' },
  ],
  start: { x: 15, y: 13, dir: 'up' },
};

// Science, to the right of the hall: a mad scientist's laboratory (design in
// app/science-room-design.md). 25 x 17 tiles: the main lab, with a glass greenhouse wing on the
// right where the sunlight comes in. The wide Science board on the back wall will be the one place
// for the Science learning (js/screens/science/board.js, on the blackboard surface). Its way out is on the left.
// Two rows of pupil desks face the board. Spaces kept free for the experiments added in the next
// step: volcano (14,7), magnets (14,10), telescope (20,6), plant growing machine (20,11), Dr Axel
// (16,3), and the three game cabinets (2 to 4, 12 to 14; Science Part D).
export const FOSSIL_FALLS = {
  id: 'fossil_falls',
  name: 'Science',
  subject: 'science',
  floor: 'teal_tiles',
  wall: 'grey',
  grid: [
    '#########################',
    '#WWWWWWWWWWWWWWWWW#######',
    '#WWWWWWWWWWWWWWWWW#######',
    '#.................#######',
    '#.................WWWWWW#',
    '#.................WWWWWW#',
    '#.......................#',
    'D.......................#',
    'D.......................#',
    '#.......................#',
    '#.......................#',
    '#.......................#',
    '#.......................#',
    '#.................#######',
    '#.................#######',
    '#.................#######',
    '#########################',
  ],
  props: [
    // Back wall: clock, the Science board and the certificates board (pins one certificate per
    // Science unit the child has earned).
    { name: 'clock_wall', x: 1, y: 1 },
    { name: 'science_board', x: 2, y: 1 },
    { name: 'work_board', x: 14, y: 1 },
    { name: 'pot_plant_c', x: 17, y: 3 },
    // Dr Axel, the lab's axolotl scientist, by the right end of the board.
    { name: 'dr_axel', x: 16, y: 3 },
    // Pupil desks: three pairs in two rows facing the board, each with a chair behind it.
    { name: 'desk_paper', x: 5, y: 6 }, { name: 'desk_b', x: 6, y: 6 },
    { name: 'desk_b', x: 8, y: 6 }, { name: 'desk_ink', x: 9, y: 6 },
    { name: 'desk_apple', x: 11, y: 6 }, { name: 'desk_b', x: 12, y: 6 },
    { name: 'desk_b', x: 5, y: 9 }, { name: 'desk_apple', x: 6, y: 9 },
    { name: 'desk_ink', x: 8, y: 9 }, { name: 'desk_b', x: 9, y: 9 },
    { name: 'desk_b', x: 11, y: 9 }, { name: 'desk_paper', x: 12, y: 9 },
    { name: 'chair_back', x: 5, y: 7 }, { name: 'chair_back', x: 6, y: 7 },
    { name: 'chair_back', x: 8, y: 7 }, { name: 'chair_back', x: 9, y: 7 },
    { name: 'chair_back', x: 11, y: 7 }, { name: 'chair_back', x: 12, y: 7 },
    { name: 'chair_back', x: 5, y: 10 }, { name: 'chair_back', x: 6, y: 10 },
    { name: 'chair_back', x: 8, y: 10 }, { name: 'chair_back', x: 9, y: 10 },
    { name: 'chair_back', x: 11, y: 10 }, { name: 'chair_back', x: 12, y: 10 },
    // Left side: the fish tank, a skeleton, plants.
    // The fish tank and the frog move through their animation frames all the time.
    { name: 'fish_tank_0', x: 1, y: 4, frames: ['fish_tank_0', 'fish_tank_1', 'fish_tank_2', 'fish_tank_3', 'fish_tank_4', 'fish_tank_5', 'fish_tank_6', 'fish_tank_7'], ms: 160 },
    { name: 'pot_blue', x: 3, y: 5 },
    { name: 'skeleton', x: 1, y: 8 },
    // Games corner, bottom left: Lab Rush (hidden by the parent games switch), then the three Science
    // games. Keep the floor in front of them clear, or tapping a cabinet has nowhere to walk to.
    { name: 'arcade_front_b', x: 1, y: 11, plaza: true },
    { name: 'arcade_front_a', x: 2, y: 11 },
    { name: 'arcade_front_b', x: 3, y: 11 },
    { name: 'arcade_front_a', x: 4, y: 11 },
    // Right side: the bubbling beakers bench by the board.
    { name: 'lab_bottles', x: 14, y: 4 },
    // Bottom: a lab desk with flasks, the dinosaur fossil and fossil cases (it is the Science lab).
    { name: 'lab_desk_b', x: 6, y: 13 },
    { name: 'dino_fossil', x: 8, y: 13 },
    { name: 'cactus', x: 12, y: 14 },
    { name: 'fossil_case', x: 13, y: 13 },
    { name: 'fossil_case_wide', x: 15, y: 13 },
    { name: 'flytrap', x: 16, y: 11 },
    { name: 'pot_purple', x: 17, y: 12 },
    { name: 'palm', x: 17, y: 6 },
    // Experiments on the right of the lab and in the greenhouse.
    { name: 'volcano', x: 14, y: 7 },
    { name: 'magnet_table', x: 14, y: 10 },
    { name: 'telescope', x: 20, y: 6 },
    { name: 'plant_machine', x: 20, y: 11 },
    // Greenhouse: glass posts either side of the way in, windows, odd plants and a frog.
    { name: 'glass_wall', x: 18, y: 5 },
    { name: 'glass_wall', x: 18, y: 11 },
    { name: 'window', x: 18, y: 4 },
    { name: 'frame_butterfly', x: 20, y: 4 },
    { name: 'window', x: 22, y: 4 },
    { name: 'window_side_r', x: 24, y: 6 },
    { name: 'window_side_r', x: 24, y: 9 },
    { name: 'plant_shelf', x: 22, y: 6 },
    { name: 'mushroom', x: 23, y: 9 },
    { name: 'frog_0', x: 22, y: 10, frames: ['frog_0', 'frog_1', 'frog_2', 'frog_3', 'frog_4', 'frog_5'], ms: 180 },
    { name: 'cactus', x: 19, y: 11 },
    { name: 'palm_small', x: 22, y: 11 },
    { name: 'pitcher_plant', x: 23, y: 11 },
  ],
  // Sunlight from the greenhouse windows, spreading left into the lab, with dust floating in it.
  dust: true,
  beams: [
    { dir: 'left', x: 24, y: 6, w: 2, len: 13, slant: 2 },
    { dir: 'left', x: 24, y: 9, w: 2, len: 13, slant: 2 },
  ],
  spots: [
    { id: 'to_hall', x: 0, y: 7, w: 1, h: 2, ...BACK },
    // The one place for the Science learning: opens the Science board on the blackboard.
    { id: 'science_board', x: 2, y: 1, w: 12, h: 2, label: 'Science board', tag: 'Science board', colour: 'science', open: 'science_board', surface: 'blackboard', glow: true },
    // Dr Axel says hello when you come in, and again when you talk to him (js/content/world/owl.js).
    { id: 'work_board', x: 14, y: 1, w: 3, h: 2, label: 'Look at my certificates', colour: 'science', open: 'certificates', surface: 'workbook' },
    { id: 'axel', x: 16, y: 4, w: 1, h: 1, label: 'Talk to Dr Axel', talk: 'axel' },
    // Experiments: tap to watch something happen and read a fun fact (js/content/world/facts.js).
    { id: 'fx_fish', x: 1, y: 4, w: 2, h: 2, label: 'Feed the fish', look: 'fish', fx: 'fish' },
    { id: 'fx_beakers', x: 14, y: 4, w: 2, h: 2, label: 'Mix the beakers', look: 'beakers', fx: 'beakers' },
    { id: 'fx_volcano', x: 14, y: 7, w: 2, h: 2, label: 'Make it erupt', look: 'volcano', fx: 'volcano' },
    { id: 'fx_magnets', x: 14, y: 10, w: 2, h: 2, label: 'Try the magnet', look: 'magnets', fx: 'magnets' },
    { id: 'fx_telescope', x: 20, y: 6, w: 2, h: 2, label: 'Look through the telescope', look: 'telescope', fx: 'telescope' },
    { id: 'fx_plant', x: 20, y: 11, w: 2, h: 2, label: 'Start the plant machine', look: 'plant', fx: 'plant' },
    { id: 'lab', x: 1, y: 11, w: 1, h: 3, label: 'Lab Rush', colour: 'science', game: 'lab', plaza: true },
    { id: 'game_swoop', x: 2, y: 11, w: 1, h: 3, label: 'Science Swoop', tag: 'Games', colour: 'science', open: 'game_swoop', surface: 'arcade' },
    { id: 'game_pairs', x: 3, y: 11, w: 1, h: 3, label: 'Science Pairs', colour: 'science', open: 'game_pairs', surface: 'arcade' },
    { id: 'game_nest', x: 4, y: 11, w: 1, h: 3, label: 'Flight to the Nest', colour: 'science', open: 'game_nest', surface: 'arcade' },
  ],
  start: { x: 1, y: 7, dir: 'right' },
};

export const ROOMS = {
  atrium: ATRIUM,
  sumerset: SUMERSET,
  verbshire: VERBSHIRE,
  fossil_falls: FOSSIL_FALLS,
  trophy: TROPHY_ROOM,
  bathroom: BATHROOM,
};
