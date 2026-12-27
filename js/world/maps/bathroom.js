// The dorm: the child's own rooms through the right of the two back doors in the hall. Layout agreed
// with Scott on 26 Dec 2026 (app/dorm-rework.md, layout B): 34 x 20 tiles. The room id stays
// 'bathroom' so saved data and audio ids stay stable.
// Left: the first room, unchanged since 20 Dec 2026. A small bathroom corner (two sinks with gold
// mirrors, three lockers that take the theme colour, two benches, two showers), and the big gold
// mirror (tap it for the Wardrobe) with its mat.
// Right, through a short alcove: the pet area, and up the stairs from it the bedroom. The bedroom is
// higher: the wood panelled wall below its banisters is the drop between the two floors.
// The paint pots in the bedroom and the paw crate in the pet area open the dorm shop, on
// decorations and on pets.

const W = 34;
const H = 20;

// What is on each tile: '#' outside, 'W' wall, '.' floor, 'D' doorway.
function tileAt(x, y) {
  if (y === 19) return x === 12 || x === 13 ? 'D' : '#';
  if (x >= 1 && x <= 16 && y >= 7) return y <= 8 ? 'W' : '.';
  // The alcove.
  if ((x === 17 || x === 18) && y >= 11 && y <= 15) return y <= 12 ? 'W' : '.';
  if (x >= 19 && x <= 32 && y >= 1) {
    if (y <= 2) return 'W';
    if (y <= 8) return '.'; // bedroom
    if (y <= 10) return x === 24 || x === 25 ? '.' : 'W'; // the drop, with the stairs through it
    return '.'; // pet area
  }
  return '#';
}

export const BATHROOM = {
  id: 'bathroom',
  name: 'Dorm',
  floor: 'light_wood',
  wall: 'beige',
  // The bathroom corner has blue tiles on its floor and wall; the pet area has a paler floor.
  floorAreas: [{ x: 1, y: 9, w: 7, h: 10, floor: 'blue_tiles' }, { x: 19, y: 11, w: 14, h: 8, floor: 'pale_wood' }],
  wallAreas: [{ x: 1, w: 7, wall: 'tile_blue' }, { x: 19, y: 9, w: 14, h: 2, wall: 'light_wood' }],
  grid: Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => tileAt(x, y)).join('')),
  props: [
    // Bathroom corner, back wall: two sinks, each with a gold mirror above it, then three lockers.
    { name: 'bath_mirror_gold', x: 1, y: 7, ox: 1, oy: 2 },
    { name: 'bath_mirror_gold', x: 3, y: 7, ox: 7, oy: 2 },
    { name: 'bath_vanity', x: 1, y: 8, oy: 2 },
    { name: 'bath_vanity', x: 3, y: 8, ox: 6, oy: 2 },
    { name: 'bath_locker_blue', x: 5, y: 7, ox: 2 },
    { name: 'bath_locker_blue2', x: 6, y: 7, ox: 2 },
    { name: 'bath_locker_blue', x: 7, y: 7, ox: 2 },
    // Two benches in the middle, room to walk round both; two showers in the bottom left corner.
    { name: 'changing_bench', x: 2, y: 11, ox: -4, oy: -2 },
    { name: 'changing_bench', x: 2, y: 13, ox: -4, oy: -2 },
    { name: 'shower', x: 1, y: 15 },
    { name: 'shower', x: 3, y: 15, ox: 2 },
    { name: 'tree_pot', x: 6, y: 16, ox: 2 },
    { name: 'plant_small', x: 7, y: 13, ox: 2 },
    { name: 'hang_plant_wall', x: 8, y: 7, ox: 3, oy: -9 },
    // The centrepiece: the big mirror, with a mat in front where the character stands to change.
    { name: 'big_mirror', x: 12, y: 6, ox: -8, oy: 4 },
    { name: 'rug_mat', x: 12, y: 10, oy: -2 },
    { name: 'tree_pot', x: 9, y: 7 },
    { name: 'tree_pot', x: 16, y: 7, ox: -2 },
    // Family pictures either side of the big mirror, the same in every child's dorm.
    { name: 'photo_frame', x: 10, y: 7, ox: 1, hang: 7 },
    { name: 'photo_frame_2', x: 15, y: 7, ox: -1, hang: 7 },
    // The entrance rug with a plant either side.
    { name: 'rug_white', x: 12, y: 18, oy: -1 },
    { name: 'plant', x: 11, y: 17, ox: -7 },
    { name: 'plant', x: 14, y: 17, ox: -7 },
    // The alcove.
    { name: 'hang_plant_wall', x: 17, y: 11, ox: 8, oy: -7 },
    // The bedroom: the bed (its stripes take the theme colour) with bedside drawers.
    { name: 'dorm_bed', x: 24, y: 2, oy: 2 },
    { name: 'dorm_nightstand', x: 26, y: 2 },
    { name: 'window_side_r', x: 33, y: 4 },
    { name: 'paint_pots', x: 22, y: 6, oy: -4 },
    // The stairs, and a banister either side of them. Someone at the bedroom's edge stands behind it.
    { name: 'dorm_stairs', x: 24, y: 8 },
    { name: 'dorm_rail_5', x: 19, y: 8, oy: 2, sort: 3 },
    { name: 'dorm_rail_7', x: 26, y: 8, oy: 2, sort: 3 },
    // The pet area.
    { name: 'window_side_r', x: 33, y: 13 },
    { name: 'paw_crate', x: 20, y: 14 },
  ],
  dust: true,
  daylight: true,
  beams: [
    { dir: 'left', x: 33, y: 4, w: 2, len: 7, slant: 1 },
    { dir: 'left', x: 33, y: 13, w: 2, len: 7, slant: 2 },
  ],
  // The big mirror twinkles now and then (engine.js, room.twinkle: x, y, w, h in tiles).
  twinkle: { x: 11.6, y: 6.4, w: 3, h: 3.4 },
  spots: [
    { id: 'to_hall', x: 12, y: 19, w: 2, h: 1, label: 'Back to the hall', tag: 'Hall', colour: 'hall', go: 'atrium' },
    // The Wardrobe (js/screens/wardrobe.js).
    { id: 'mirror', x: 12, y: 9, w: 3, h: 1, label: 'Look in the mirror', colour: 'bathroom', wardrobe: true },
    { id: 'decorate', x: 22, y: 6, w: 2, h: 2, label: 'Decorate my dorm', tag: 'Decorate', colour: 'bathroom', dormShop: 'furniture' },
    { id: 'pet_shop', x: 20, y: 14, w: 2, h: 2, label: 'Look in the pet crate', tag: 'Pet shop', colour: 'bathroom', dormShop: 'pets' },
    { id: 'photo', x: 10, y: 7, w: 1, h: 3, label: 'Look at the photo', photo: { src: 'img/ui/dorm-photo.jpg', alt: 'A drawing of an elf sitting on a shelf between two presents' } },
    { id: 'photo2', x: 15, y: 7, w: 1, h: 3, label: 'Look at the photo', photo: { src: 'img/ui/dorm-photo-2.jpg', alt: 'A painting of a young wizard holding a wand with a green glow' } },
  ],
  start: { x: 12, y: 18, dir: 'up' },
  // Where the character stands after leaving the Wardrobe: the mat in front of the mirror.
  mat: { x: 12, y: 10, dir: 'down' },
  // Where each decoration goes: one spot for each item in js/data/dorm.js. x, y, w, h in tiles; kind wall or floor.
  decor: [
    // Bedroom. A wall spot is the whole height of the wall: its picture is centred (hang, engine.js).
    { id: 'wall_1', x: 19.5, y: 1, w: 2, h: 2, kind: 'wall' },
    { id: 'wall_2', x: 24, y: 1, w: 2, h: 2, kind: 'wall' },
    { id: 'wall_3', x: 30.5, y: 1, w: 2, h: 2, kind: 'wall' },
    { id: 'desk', x: 20, y: 2, w: 2, h: 2, kind: 'floor' },
    { id: 'lamp', x: 22, y: 2, w: 1, h: 2, kind: 'floor' },
    { id: 'lamp_2', x: 27, y: 2, w: 1, h: 2, kind: 'floor' },
    { id: 'lamp_3', x: 19, y: 2, w: 1, h: 2, kind: 'floor' },
    { id: 'shelf', x: 28, y: 2, w: 2, h: 2, kind: 'floor' },
    { id: 'music', x: 31, y: 2, w: 2, h: 2, kind: 'floor' },
    { id: 'beanbag', x: 28, y: 6, w: 2, h: 1, kind: 'floor' },
    { id: 'beanbag_2', x: 30, y: 6, w: 2, h: 1, kind: 'floor' },
    { id: 'beanbag_3', x: 26, y: 6, w: 2, h: 1, kind: 'floor' },
    { id: 'corner', x: 19, y: 6, w: 2, h: 2, kind: 'floor' },
    { id: 'rug', x: 28, y: 4, w: 4, h: 2, kind: 'floor' },
    { id: 'trophy', x: 30, y: 2, w: 1, h: 2, kind: 'floor' },
    // The first room: the golden goshawk (a 100 day streak), under the big mirror.
    { id: 'statue', x: 10, y: 10, w: 6, h: 5, kind: 'floor' },
    // Pet area.
    { id: 'pet_wall_1', x: 19.5, y: 9, w: 2, h: 2, kind: 'wall' },
    { id: 'pet_wall_2', x: 28, y: 9, w: 2, h: 2, kind: 'wall' },
    { id: 'pet_wall_3', x: 30.5, y: 9, w: 2, h: 2, kind: 'wall' },
    { id: 'shelf_2', x: 27, y: 11, w: 2, h: 2, kind: 'floor' },
    { id: 'pet_plant', x: 22, y: 17, w: 1, h: 2, kind: 'floor' },
    { id: 'post', x: 32, y: 14, w: 1, h: 2, kind: 'floor' },
    { id: 'pet_bed', x: 26, y: 17, w: 2, h: 1, kind: 'floor' },
    { id: 'palace', x: 30, y: 16, w: 2, h: 2, kind: 'floor' },
  ],
  // Where bought pets live. The cat and dog wander.
  petPlaces: {
    tank: { x: 19, y: 11, w: 2, h: 2 }, perch: { x: 22, y: 11, w: 1, h: 2 },
    pen: { x: 30, y: 11, w: 3, h: 2 }, bowls: { x: 27, y: 13, w: 2, h: 1 },
  },
};
