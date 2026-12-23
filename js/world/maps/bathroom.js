// The dorm: the child's own room through the right of the two back doors in the hall, with a
// small tiled bathroom corner. Layout agreed with Scott on 20 Dec 2026 (app/dorm-design.md,
// Layout A): 26 x 14 tiles. The room id stays 'bathroom' so saved data and audio ids stay stable.
// Bathroom corner (left): two sinks with gold mirrors, three lockers (they take the theme colour),
// two benches, two showers (the water runs while the character stands in one). Middle of the
// back wall: the big gold mirror (tap it for the Wardrobe; it twinkles so it stands out) with its
// mat. Right: the bed (its stripes take the theme colour) and bedside drawers, windows with
// sunlight, and the pet corner with the pet shop easel. Decoration spots and pets come later.

const W = 26;
const FLOOR_ROW = '#' + '.'.repeat(W - 2) + '#';
const WALL_ROW = '#' + 'W'.repeat(W - 2) + '#';

export const BATHROOM = {
  id: 'bathroom',
  name: 'Dorm',
  floor: 'light_wood',
  wall: 'beige',
  // The bathroom corner has blue tiles on its floor and wall.
  floorAreas: [{ x: 1, y: 3, w: 7, h: 10, floor: 'blue_tiles' }],
  wallAreas: [{ x: 1, w: 7, wall: 'tile_blue' }],
  grid: [
    '#'.repeat(W),
    WALL_ROW,
    WALL_ROW,
    ...Array.from({ length: 10 }, () => FLOOR_ROW),
    '#'.repeat(12) + 'DD' + '#'.repeat(12),
  ],
  props: [
    // Bathroom corner, back wall: two sinks, each with a gold mirror above it, then three lockers.
    { name: 'bath_mirror_gold', x: 1, y: 1, ox: 1, oy: 2 },
    { name: 'bath_mirror_gold', x: 3, y: 1, ox: 7, oy: 2 },
    { name: 'bath_vanity', x: 1, y: 2, oy: 2 },
    { name: 'bath_vanity', x: 3, y: 2, ox: 6, oy: 2 },
    { name: 'bath_locker_blue', x: 5, y: 1, ox: 2 },
    { name: 'bath_locker_blue2', x: 6, y: 1, ox: 2 },
    { name: 'bath_locker_blue', x: 7, y: 1, ox: 2 },
    // Two benches in the middle, room to walk round both; two showers in the bottom left corner.
    { name: 'changing_bench', x: 2, y: 5, ox: -4, oy: -2 },
    { name: 'changing_bench', x: 2, y: 7, ox: -4, oy: -2 },
    { name: 'shower', x: 1, y: 9 },
    { name: 'shower', x: 3, y: 9, ox: 2 },
    { name: 'tree_pot', x: 6, y: 11, ox: 2 },
    { name: 'plant_small', x: 7, y: 7, ox: 2 },
    // Hanging plants on the back wall.
    { name: 'hang_plant_wall', x: 8, y: 1, ox: 3, oy: 4 },
    { name: 'hang_plant_wall', x: 19, y: 1, ox: 3, oy: 4 },
    // The centrepiece: the big mirror, with a mat in front where the character stands to change.
    { name: 'big_mirror', x: 12, y: 0, ox: -8, oy: 4 },
    { name: 'rug_mat', x: 12, y: 4, oy: -2 },
    { name: 'tree_pot', x: 10, y: 2 },
    { name: 'tree_pot', x: 15, y: 2, ox: -2 },
    // The bed against the back wall, with bedside drawers.
    { name: 'dorm_bed', x: 20, y: 2, oy: 2 },
    { name: 'dorm_nightstand', x: 22, y: 2 },
    // Family pictures either side of the big mirror, the same in every child's dorm.
    { name: 'photo_frame', x: 10, y: 1, ox: 1, oy: 1 },
    { name: 'photo_frame_2', x: 15, y: 1, ox: -1, oy: 1 },
    // Windows in the right wall (the sunbeams come in through them).
    { name: 'window_side_r', x: 25, y: 4 },
    { name: 'window_side_r', x: 25, y: 8 },
    // The pet shop easel, with a chalk paw on it.
    { name: 'board_easel', x: 15, y: 10 },
    { name: 'paw_sign', x: 15, y: 11, ox: 8, oy: -14 },
    // The entrance rug with a plant either side.
    { name: 'rug_white', x: 12, y: 12, oy: -1 },
    { name: 'plant', x: 11, y: 11, ox: -7 },
    { name: 'plant', x: 14, y: 11, ox: -7 },
  ],
  dust: true,
  daylight: true,
  beams: [
    { dir: 'left', x: 25, y: 4, w: 2, len: 8, slant: 2 },
    { dir: 'left', x: 25, y: 8, w: 2, len: 8, slant: 2 },
  ],
  // The big mirror twinkles now and then (engine.js, room.twinkle: x, y, w, h in tiles).
  twinkle: { x: 11.6, y: 0.4, w: 3, h: 3.4 },
  spots: [
    { id: 'to_hall', x: 12, y: 13, w: 2, h: 1, label: 'Back to the hall', tag: 'Hall', colour: 'hall', go: 'atrium' },
    // The Wardrobe (js/screens/wardrobe.js).
    { id: 'mirror', x: 12, y: 3, w: 3, h: 1, label: 'Look in the mirror', tag: 'Wardrobe', colour: 'bathroom', wardrobe: true },
    // The pet shop easel: Decorate my dorm, and the pet shop (Part E).
    { id: 'shop', x: 15, y: 10, w: 2, h: 2, label: 'Look at the shop board', tag: 'Dorm shop', colour: 'bathroom', dormShop: true },
    { id: 'photo', x: 10, y: 1, w: 1, h: 3, label: 'Look at the photo', photo: { src: 'img/ui/dorm-photo.jpg', alt: 'A drawing of an elf sitting on a shelf between two presents' } },
    { id: 'photo2', x: 15, y: 1, w: 1, h: 3, label: 'Look at the photo', photo: { src: 'img/ui/dorm-photo-2.jpg', alt: 'A painting of a young wizard holding a wand with a green glow' } },
  ],
  start: { x: 12, y: 12, dir: 'up' },
  // Where the character stands after leaving the Wardrobe: the mat in front of the mirror.
  mat: { x: 12, y: 4, dir: 'down' },
  // Decoration spots for the shop (Part D): x, y, w, h in tiles; kind wall or floor.
  decor: [
    { id: 'wall_1', x: 16, y: 1, w: 2, h: 1, kind: 'wall' },
    { id: 'wall_2', x: 20, y: 1, w: 2, h: 1, kind: 'wall' },
    { id: 'wall_3', x: 23, y: 1, w: 2, h: 1, kind: 'wall' },
    { id: 'desk', x: 16, y: 2, w: 2, h: 2, kind: 'floor' },
    { id: 'lamp', x: 18, y: 2, w: 1, h: 2, kind: 'floor' },
    { id: 'shelf', x: 23, y: 2, w: 2, h: 2, kind: 'floor' },
    { id: 'beanbag', x: 18, y: 6, w: 2, h: 1, kind: 'floor' },
    { id: 'post', x: 24, y: 8, w: 1, h: 2, kind: 'floor' },
    { id: 'pet_bed', x: 21, y: 12, w: 2, h: 1, kind: 'floor' },
    { id: 'palace', x: 23, y: 11, w: 2, h: 2, kind: 'floor' },
  ],
  // Where bought pets live (Part E). The cat and dog wander.
  petPlaces: { tank: { x: 17, y: 11, w: 2, h: 2 }, perch: { x: 19, y: 11, w: 1, h: 2 }, bowls: { x: 21, y: 10, w: 2, h: 1 } },
};
