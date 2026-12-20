// Goshawk Academy atrium: the grand entrance hall. Rooms open off it.
// The right back door (a coming soon cone until 18 Dec 2026) now leads to the bathroom.
// Layout B (chosen 15 Dec 2026, arcade cabinets added the same day): a central garden with a pond under a glass roof,
// a wing to each side (Maths left, Science right), a corridor up to
// the English room, four alcoves for mini games, and the entrance foyer at the bottom.
// Grid key: '#' outside the room, 'W' wall, '.' floor, 'D' doorway (floor in the border).
// Props are placed by their top left tile (x, y).
// Spots are things the goshawk can use: standing on or next to one shows the Interact button.
// beams: soft sunlight across the floor (see drawBeams in engine.js).

import { SCOTT_JOKES, KAREN_LINES } from '../jokes.js';

export const ATRIUM = {
  id: 'atrium',
  name: 'Goshawk Academy',
  floor: 'marble',
  wall: 'cream',
  grid: [
    '##############WWWWWW##############',
    '##############WWWWWW##############',
    '######WWWWW###......###WWWWW######',
    '######WWWWW###......###WWWWW######',
    '###WWW.....WWW......WWW.....WWW###',
    '###WWW.....WWW......WWW.....WWW###',
    '###............................###',
    '###............................###',
    '###............................###',
    '###............................###',
    'WWW............................WWW',
    'WWW............................WWW',
    '#................................#',
    '#................................#',
    '#................................#',
    '#................................#',
    '#................................#',
    '###............................###',
    '###............................###',
    '###............................###',
    '####.....##............##.....####',
    '####.....##............##.....####',
    '###########............###########',
    '###########............###########',
    '##############WWWWWW##############',
    '##############WWWWWW##############',
  ],
  props: [
    // Corridor up to the English room.
    { name: 'arch_cream', x: 16, y: 0 },
    { name: 'door_wood', x: 16, y: 0, oy: 9 },
    { name: 'window_tall', x: 14, y: 0 },
    { name: 'window_tall', x: 18, y: 0 },
    { name: 'plant', x: 14, y: 2 },
    { name: 'plant', x: 18, y: 2 },
    // Back wall of the hall: tall windows, the trophy room door (left) and a coming soon door (right).
    // Left of the back wall: the school notice board and a locker row on the right.
    { name: 'notice_board', x: 3, y: 4 },
    // The left back door leads to the trophy room, the right one to the changing room. Each hall door
    // has a fixed sign above it (sign on its spot below), so the walls beside them are kept clear.
    { name: 'door_wood', x: 12, y: 4, ox: -8, oy: 9 },
    { name: 'door_wood', x: 21, y: 4, ox: -8, oy: 9 },
    // Mini game alcoves (top two): a window, a pair of arcade cabinets and a potted tree each.
    { name: 'window_tall', x: 6, y: 2 },
    { name: 'arcade_front_a', x: 8, y: 2 },
    { name: 'arcade_front_b', x: 9, y: 2 },
    { name: 'tree_pot', x: 10, y: 3 },
    { name: 'tree_pot', x: 23, y: 3 },
    { name: 'arcade_front_b', x: 24, y: 2 },
    { name: 'arcade_front_a', x: 25, y: 2 },
    { name: 'window_tall', x: 26, y: 2 },
    // Side wings.
    { name: 'plant_small', x: 3, y: 11 },
    // Maths (left) and Science (right) doors, in the wall above each wing.
    { name: 'door_wood', x: 1, y: 10, ox: -8, oy: 9 },
    { name: 'door_wood', x: 32, y: 10, ox: -8, oy: 9 },
    { name: 'palm_big', x: 1, y: 15 },
    { name: 'plant_small', x: 30, y: 11 },
    { name: 'palm_big', x: 31, y: 15 },
    // The garden: pond, lily pads, hedges, flower beds and benches.
    { name: 'pond', x: 10, y: 10, oy: -4 }, // nudged up 4 pixels so the stone looks even top and bottom
    { name: 'lily', x: 13, y: 12 },
    { name: 'lily_flower', x: 15, y: 11 },
    { name: 'lily', x: 19, y: 13 },
    { name: 'lily_flower', x: 21, y: 12 },
    { name: 'hedge', x: 7, y: 6 },
    { name: 'hedge', x: 23, y: 6 },
    { name: 'flower_bed', x: 7, y: 16 },
    { name: 'flower_bed_pink', x: 23, y: 16 },
    // One bench on each side path of the garden (the cat naps on the floor beside the right hand one).
    { name: 'bench_side_r', x: 8, y: 12 },
    { name: 'bench_side_l', x: 25, y: 12 },
    // The fishing spot (hidden when the parent switches plaza games off): chair, bucket and rod.
    { name: 'fishing_rod', x: 15, y: 8, plaza: true },
    { name: 'fishing_chair', x: 16, y: 8, plaza: true },
    { name: 'fishing_bucket', x: 17, y: 9, ox: 7, plaza: true },
    { name: 'tree_pot_big', x: 3, y: 6 },
    // Lockers and a water cooler against the right hand wall (the left side has the notice board).
    { name: 'locker', x: 28, y: 5, ox: -7 },
    { name: 'locker', x: 29, y: 5, ox: -7 },
    { name: 'water_cooler', x: 30, y: 5 },
    // Reception desk by the entrance, with the pond behind it.
    { name: 'reception_desk', x: 15, y: 17 },
    // Fills the gap in the desk (nudged by pixels to line up with it).
    { name: 'desk_top', x: 15, y: 17, ox: 8, oy: -4 },
    // Lamps (they glow from the evening): two beside the desk, one by each sofa, two flanking the doors.
    { name: 'lamp_floor', x: 14, y: 18 },
    { name: 'lamp_floor', x: 19, y: 18 },
    { name: 'lamp_floor', x: 6, y: 18 },
    { name: 'lamp_floor', x: 27, y: 18 },
    { name: 'lamp_wall', x: 15, y: 24 },
    { name: 'lamp_wall', x: 18, y: 24 },
    // Lounge corners of the hall.
    { name: 'sofa_grey', x: 3, y: 18 },
    { name: 'sofa_grey', x: 28, y: 18 },
    // Mini game alcoves (bottom two): a pair of cabinets facing each other in each.
    { name: 'arcade_side_r1', x: 4, y: 20 },
    { name: 'arcade_side_l1', x: 7, y: 20 },
    { name: 'arcade_side_r3', x: 25, y: 19 },
    { name: 'arcade_side_r2', x: 28, y: 20 },
    // Entrance foyer.
    { name: 'rug_gold', x: 15, y: 20 },
    { name: 'sofa_grey_r', x: 11, y: 20 },
    { name: 'sofa_grey_l', x: 21, y: 20 },
    { name: 'plant', x: 11, y: 23 },
    { name: 'plant', x: 21, y: 23 },
    { name: 'glass_doors', x: 16, y: 24 },
  ],
  // Signs of life (see life.js): glints and a jumping fish on the pond, butterflies over the flower beds.
  life: {
    water: { x: 11.2, y: 11.1, w: 11.6, h: 3.4 },
    fish: true,
    butterflies: [{ x: 7, y: 16.3, w: 4, h: 1.8 }, { x: 23, y: 16.3, w: 4, h: 1.8 }],
  },
  // Rare far-off school bell, and soft water sounds near the pond (world.js).
  ambience: { bell: true, water: { x: 10, y: 10, w: 14, h: 6 } },
  dust: true,
  // The light follows the real clock: a soft tint, lamps in the evening, quiet hours as dusk (daylight.js).
  daylight: true,
  // Notice board tasks and lost property (js/data/daily.js). desk: where lost things are handed in.
  daily: true,
  // The school blooms as units are mastered (js/data/bloom.js): what appears at each step.
  // 16 steps: 6 Maths areas, 5 Science units and 5 English certificates in one topic year.
  bloom: [
    { at: 1, props: [{ name: 'banner', x: 14, y: 24 }] },
    { at: 2, props: [{ name: 'banner', x: 19, y: 24 }] },
    { at: 3, props: [{ name: 'flower_tub', x: 4, y: 11 }] },
    { at: 4, props: [{ name: 'flower_tub', x: 29, y: 12 }] },
    { at: 5, props: [{ name: 'tree_pot', x: 3, y: 16 }] },
    { at: 6, props: [{ name: 'tree_pot', x: 30, y: 16 }], butterflies: [{ x: 3, y: 11, w: 5, h: 4 }] },
    { at: 7, props: [{ name: 'flower_tub', x: 12, y: 18 }] },
    { at: 8, props: [{ name: 'flower_tub', x: 21, y: 18 }] },
    { at: 9, props: [{ name: 'flower_tub', x: 4, y: 14 }] },
    { at: 10, props: [{ name: 'flower_tub', x: 29, y: 15 }], butterflies: [{ x: 26, y: 11, w: 5, h: 4 }] },
    // English (16 Dec 2026): the corridor up to the English room fills with flowers, then the garden.
    { at: 11, props: [{ name: 'flower_tub', x: 14, y: 4 }] },
    { at: 12, props: [{ name: 'flower_tub', x: 19, y: 4 }] },
    { at: 13, props: [{ name: 'tree_pot', x: 11, y: 7 }] },
    { at: 14, props: [{ name: 'tree_pot', x: 22, y: 7 }] },
    { at: 15, props: [{ name: 'flower_tub', x: 2, y: 8 }] },
    { at: 16, props: [{ name: 'flower_tub', x: 30, y: 7 }], butterflies: [{ x: 14, y: 2, w: 6, h: 3 }] },
  ],
  desk: { x: 15, y: 18, w: 4, h: 2 },
  // A stone path round the garden and soft shadows under the furniture (see ground.js).
  // The stone is laid under the pond too, so no bare floor shows round the pond's edge.
  // Two tiles of stone on every side of the pond (pond is x 10 to 23, y 10 to 15).
  paths: [{ ring: { x: 8, y: 8, w: 18, h: 10 } }],
  shadows: true,
  // Two classmates on slow loops and the school cat (see npcs.js). Tiles must be floor.
  npcs: [
    { id: 'scott', kind: 'kid', name: 'Scott', colour: '#e0523f', look: 0, jokes: SCOTT_JOKES,
      route: [{ x: 5, y: 7 }, { x: 9, y: 14 }, { x: 4, y: 17 }, { x: 12, y: 16 }, { x: 8, y: 11 }] },
    { id: 'karen', kind: 'kid', name: 'Karen', colour: '#1a9488', look: 1, jokes: KAREN_LINES,
      route: [{ x: 28, y: 8 }, { x: 28, y: 13 }, { x: 29, y: 18 }, { x: 21, y: 16 }, { x: 24, y: 11 }] },
    { id: 'tammy', kind: 'cat', name: 'Tammy', colour: '#8a6a00', spot: { x: 27, y: 13 },
      wander: [{ x: 12, y: 18 }, { x: 16, y: 20 }, { x: 21, y: 20 }, { x: 24, y: 19 }, { x: 16, y: 16 }, { x: 11, y: 17 }] },
  ],
  beams: [
    { x: 6, y: 4, w: 2, len: 10, slant: 3 },
    { x: 26, y: 4, w: 2, len: 10, slant: 3 },
    // Light through the glass roof over the garden.
    { x: 11, y: 6, w: 3, len: 13, slant: 2 },
    { x: 18, y: 6, w: 3, len: 13, slant: 2 },
  ],
  spots: [
    { id: 'notice', x: 3, y: 5, w: 3, h: 1, label: 'Read the notice board', daily: 'board' },
    { id: 'to_sumerset', x: 1, y: 10, w: 1, h: 2, go: 'sumerset', label: 'Go into Maths', tag: 'Maths', colour: 'maths', sign: [1.5, 10.1] },
    { id: 'to_verbshire', x: 16, y: 0, w: 2, h: 2, go: 'verbshire', label: 'Go into English', tag: 'English', colour: 'english', sign: [17, 0.5] },
    { id: 'to_fossil_falls', x: 32, y: 10, w: 1, h: 2, go: 'fossil_falls', label: 'Go into Science', tag: 'Science', colour: 'science', sign: [32.5, 10.1] },
    { id: 'to_trophy', x: 12, y: 4, w: 1, h: 2, go: 'trophy', label: 'Go into the Trophy room', tag: 'Trophy room', colour: 'trophy', sign: [12.5, 4.4] },
    { id: 'to_bathroom', x: 21, y: 4, w: 1, h: 2, go: 'bathroom', label: 'Go into the Changing room', tag: 'Changing room', colour: 'bathroom', sign: [21.5, 4.4] },
    // Arcade cabinets: each pair is a spot ready to be wired to a mini game later.
    { id: 'game_1', x: 8, y: 4, w: 2, h: 1, soon: true, label: 'Look at the arcade machines', popup: 'game' },
    { id: 'game_2', x: 24, y: 4, w: 2, h: 1, soon: true, label: 'Look at the arcade machines', popup: 'game' },
    { id: 'game_3', x: 4, y: 21, w: 2, h: 1, soon: true, label: 'Look at the arcade machine', popup: 'game' },
    { id: 'game_4', x: 7, y: 21, w: 2, h: 1, soon: true, label: 'Look at the arcade machine', popup: 'game' },
    { id: 'game_5', x: 25, y: 21, w: 2, h: 1, soon: true, label: 'Look at the arcade machine', popup: 'game' },
    { id: 'game_6', x: 28, y: 21, w: 2, h: 1, soon: true, label: 'Look at the arcade machine', popup: 'game' },
    // The fishing game: the strip above the pond. No name tag, so it is something to find.
    { id: 'fishing', x: 15, y: 9, w: 4, h: 1, game: 'fishing', plaza: true, label: 'Go fishing' },
  ],
  start: { x: 16, y: 22, dir: 'up' },
  // Where the goshawk appears when it comes back from each room.
  entries: {
    sumerset: { x: 1, y: 12, dir: 'down' },
    verbshire: { x: 16, y: 2, dir: 'down' },
    fossil_falls: { x: 32, y: 12, dir: 'down' },
    trophy: { x: 12, y: 6, dir: 'down' },
    bathroom: { x: 21, y: 6, dir: 'down' },
  },
};
