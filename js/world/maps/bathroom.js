// The bathroom: a sports changing room through the right of the two back doors in the hall.
// Layout agreed with Scott on 18 Dec 2026 (see app/bathroom-design.md): 20 x 14 tiles.
// Back wall: three sinks with gold mirrors (left), the big gold mirror in the middle (the room's
// centrepiece: tap it for the Wardrobe, it twinkles so it stands out) and five lockers (right).
// Four showers down the left side (the water runs while the character stands in one), three
// benches across the middle, clothes rails by the bottom wall, two windows in the right wall
// with sunlight across the floor, and a white rug inside the door with a plant either side.

const W = 20;
const FLOOR_ROW = '#' + '.'.repeat(W - 2) + '#';
const WALL_ROW = '#' + 'W'.repeat(W - 2) + '#';

export const BATHROOM = {
  id: 'bathroom',
  name: 'Changing room',
  floor: 'blue_tiles',
  wall: 'tile_blue',
  grid: [
    '#'.repeat(W),
    WALL_ROW,
    WALL_ROW,
    ...Array.from({ length: 10 }, () => FLOOR_ROW),
    '#'.repeat(9) + 'DD' + '#'.repeat(9),
  ],
  props: [
    // Back wall, left: three sinks, each with a gold mirror above it.
    { name: 'bath_mirror_gold', x: 1, y: 1, ox: 1, oy: 2 },
    { name: 'bath_mirror_gold', x: 3, y: 1, ox: 7, oy: 2 },
    { name: 'bath_mirror_gold', x: 6, y: 1, ox: -3, oy: 2 },
    { name: 'bath_vanity', x: 1, y: 2, oy: 2 },
    { name: 'bath_vanity', x: 3, y: 2, ox: 6, oy: 2 },
    { name: 'bath_vanity', x: 6, y: 2, ox: -3, oy: 2 },
    // The centrepiece: the big mirror, with a mat in front of it where the character stands to change.
    { name: 'big_mirror', x: 9, y: 0, ox: -8, oy: 4 },
    { name: 'rug_mat', x: 9, y: 4, oy: -2 },
    { name: 'tree_pot', x: 12, y: 2, ox: 1 },
    // Back wall, right: five lockers, blue and white.
    { name: 'bath_locker_blue', x: 14, y: 1, ox: -1 },
    { name: 'bath_locker_white', x: 15, y: 1, ox: -1 },
    { name: 'bath_locker_blue2', x: 16, y: 1, ox: -1 },
    { name: 'bath_locker_white', x: 17, y: 1, ox: -1 },
    { name: 'bath_locker_blue', x: 18, y: 1, ox: -1 },
    // Showers: a pair under the sinks and a pair in the bottom left corner, an even gap between.
    // The top pair also blocks the tile above its back wall (block), so nobody stands half inside it.
    { name: 'shower', x: 1, y: 5, oy: -7, block: [2, 3] },
    { name: 'shower', x: 3, y: 5, ox: 2, oy: -7, block: [2, 3] },
    { name: 'shower', x: 1, y: 9 },
    { name: 'shower', x: 3, y: 9, ox: 2 },
    // Benches across the middle, with room to walk round each one.
    { name: 'changing_bench', x: 7, y: 6, ox: -4, oy: -2 },
    { name: 'changing_bench', x: 11, y: 6, ox: -4, oy: -2 },
    { name: 'changing_bench', x: 15, y: 6, ox: -4, oy: -2 },
    // Windows in the right wall (the sunbeams come in through them).
    { name: 'window_side_r', x: 19, y: 4 },
    { name: 'window_side_r', x: 19, y: 8 },
    // Along the bottom wall: the entrance rug with a plant either side, clothes rails, a corner plant.
    { name: 'rug_white', x: 9, y: 12, oy: -1 },
    { name: 'plant', x: 8, y: 11, ox: -7 },
    { name: 'plant', x: 11, y: 11, ox: -7 },
    { name: 'clothes_rail', x: 13, y: 11, ox: 1 },
    { name: 'clothes_rail', x: 15, y: 11, ox: 1 },
    { name: 'tree_pot', x: 18, y: 11, ox: -6 },
  ],
  dust: true,
  daylight: true,
  beams: [
    { dir: 'left', x: 19, y: 4, w: 2, len: 8, slant: 2 },
    { dir: 'left', x: 19, y: 8, w: 2, len: 8, slant: 2 },
  ],
  // The big mirror twinkles now and then (engine.js, room.twinkle: x, y, w, h in tiles).
  twinkle: { x: 8.6, y: 0.4, w: 3, h: 3.4 },
  spots: [
    { id: 'to_hall', x: 9, y: 13, w: 2, h: 1, label: 'Back to the hall', tag: 'Hall', colour: 'hall', go: 'atrium' },
    // The Wardrobe (js/screens/wardrobe.js).
    { id: 'mirror', x: 9, y: 3, w: 3, h: 1, label: 'Look in the mirror', tag: 'Wardrobe', colour: 'bathroom', wardrobe: true },
  ],
  start: { x: 9, y: 12, dir: 'up' },
  // Where the character stands after leaving the Wardrobe: the mat in front of the mirror.
  mat: { x: 9, y: 4, dir: 'down' },
};
