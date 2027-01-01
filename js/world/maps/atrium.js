// Goshawk Academy atrium: the grand entrance hall. Rooms open off it.
// The right back door (a coming soon cone until 18 Dec 2026) now leads to the bathroom.
// Layout B (chosen 15 Dec 2026, arcade cabinets added the same day): a central garden with a pond under a glass roof,
// a wing to each side (Maths left, Science right), a corridor up to
// the English room, four alcoves for mini games, and the entrance foyer at the bottom.
// Grid key: '#' outside the room, 'W' wall, '.' floor, 'D' doorway (floor in the border).
// Props are placed by their top left tile (x, y).
// Spots are things the goshawk can use: standing on or next to one shows the Interact button.
// beams: soft sunlight across the floor (see drawBeams in engine.js).

import { SCOTT_JOKES, KAREN_LINES, SCOTT_SPECIAL, KAREN_SPECIAL } from '../jokes.js';

export const ATRIUM = {
  id: 'atrium',
  name: 'Goshawk Academy',
  floor: 'marble',
  wall: 'cream',
  grid: [
    '##################WWWWWW##################',
    '##################WWWWWW##################',
    '##########WWWWW###......###WWWWW##########',
    '##########WWWWW###......###WWWWW##########',
    '#######WWW.....WWW......WWW.....WWW#######',
    '#######WWW.....WWW......WWW.....WWW#######',
    '#######............................#######',
    '#######............................#######',
    '#######............................#######',
    '#######............................#######',
    '#WWWWWW............................WWWWWW#',
    '#WWWWWW............................WWWWWW#',
    '#........................................#',
    '#........................................#',
    '#........................................#',
    '#######............................#######',
    '#######............................#######',
    '#######............................#######',
    '#######............................#######',
    '#######............................#######',
    '########.....##............##.....########',
    '########.....##............##.....########',
    '########.....##............##.....########',
    '########.....##............##.....########',
    '##################WWWWWW##################',
    '##################WWWWWW##################',
  ],
  props: [
    // Corridor up to the English room.
    { name: 'arch_cream', x: 20, y: 0 },
    { name: 'door_wood', x: 20, y: 0, oy: 9 },
    { name: 'art_frame', x: 18, y: 0, oy: -7, frame: 'hall_1' },
    { name: 'art_frame', x: 22, y: 0, oy: -7, frame: 'hall_2' },
    { name: 'plant', x: 18, y: 2 },
    { name: 'plant', x: 22, y: 2 },
    // Back wall of the hall: tall windows, the trophy room door (left) and a coming soon door (right).
    // Left of the back wall: the school notice board and a locker row on the right.
    { name: 'notice_board', x: 7, y: 4 },
    // The left back door leads to the trophy room, the right one to the dorm. Each hall door
    // has a fixed sign above it (sign on its spot below), so the walls beside them are kept clear.
    { name: 'door_wood', x: 16, y: 4, ox: -8, oy: 9 },
    { name: 'door_wood', x: 25, y: 4, ox: -8, oy: 9 },
    // Top left alcove: the hall's one arcade machine, for the fun games (js/content/arcades.js).
    { name: 'art_frame', x: 10, y: 2, oy: -7, frame: 'hall_3' },
    { name: 'arcade_hall', x: 12, y: 2, ox: -4, arcade: true, plaza: true },
    { name: 'tree_pot', x: 14, y: 2 },
    // Top right alcove: the house points jar, centred between two trees.
    { name: 'tree_pot', x: 27, y: 2 },
    { name: 'tree_pot', x: 31, y: 2 },
    // Side corridors.
    // Maths (left) and Science (right): a short corridor off each side of the hall. The door is in the
    // corridor's long wall (sign above it), with a window beside it and a tall potted tree at the far end.
    { name: 'door_wood', x: 3, y: 10, ox: -8, oy: 9 },
    { name: 'art_frame', x: 5, y: 10, oy: -7, frame: 'hall_4' },
    { name: 'tree_pot', x: 1, y: 11 },
    { name: 'door_wood', x: 38, y: 10, ox: -8, oy: 9 },
    { name: 'art_frame', x: 35, y: 10, oy: -7, frame: 'hall_5' },
    { name: 'tree_pot', x: 40, y: 11 },
    { name: 'plant_small', x: 34, y: 11 },
    // The garden: pond (its lily pads are part of its picture), planters and benches.
    { name: 'pond', x: 14, y: 10, oy: -4 }, // nudged up 4 pixels so the stone looks even top and bottom
    { name: 'planter_red', x: 11, y: 6, oy: 1 },
    { name: 'planter_blue', x: 27, y: 6, oy: 1 },
    { name: 'planter_yellow', x: 11, y: 16, oy: -2 },
    { name: 'planter_pink', x: 27, y: 16, oy: -2 },
    // One bench on each side path of the garden (the cat naps on the floor beside the right hand one).
    { name: 'bench_side_r', x: 12, y: 12 },
    { name: 'bench_side_l', x: 29, y: 12 },
    // The fishing spot (hidden when the parent switches plaza games off): chair, bucket and rod.
    { name: 'fishing_rod', x: 19, y: 8, plaza: true },
    { name: 'fishing_chair', x: 20, y: 8, plaza: true },
    { name: 'fishing_bucket', x: 21, y: 9, ox: 9, plaza: true },
    // Lockers and a water cooler against the right hand wall (the left side has the notice board).
    { name: 'locker', x: 32, y: 5 },
    { name: 'locker', x: 33, y: 5 },
    { name: 'water_cooler', x: 34, y: 5 },
    // Reception desk by the entrance, with the pond behind it.
    { name: 'reception_desk', x: 19, y: 17 },
    // Lamps (they glow from the evening): two beside the desk, one by each sofa, two flanking the doors.
    { name: 'lamp_floor', x: 18, y: 18 },
    { name: 'lamp_floor', x: 23, y: 18 },
    { name: 'lamp_floor', x: 7, y: 18 },
    { name: 'lamp_floor', x: 34, y: 18 },
    { name: 'lamp_wall', x: 19, y: 24, oy: -7 },
    { name: 'lamp_wall', x: 22, y: 24, oy: -7 },
    // Lounge corners of the hall.
    { name: 'sofa_grey_r', x: 7, y: 15 }, // against the left wall, so the way to the portal is clear
    { name: 'sofa_grey_l', x: 33, y: 15, block: [2, 2] }, // the same on the right
    // Bottom left alcove: the magic portal, on its own in the middle (shut: see closePortal below).
    { name: 'portal', x: 8, y: 19, ox: 8, oy: -2 },
    { name: 'portal_lid', x: 8, y: 19, ox: 8, oy: -2 },
    // Bottom right alcove: the hatch down to Geography (open: see openGeography below).
    { name: 'geography_closed', x: 29, y: 20, ox: 8, oy: -2 },
    // Entrance foyer.
    { name: 'rug_hall', x: 19, y: 20, oy: 2 },
    { name: 'sofa_grey_r', x: 15, y: 20 },
    { name: 'sofa_grey_l', x: 25, y: 20 },
    { name: 'plant', x: 15, y: 22, ox: -8 },
    { name: 'plant', x: 26, y: 22, ox: -8 },
    { name: 'glass_doors', x: 20, y: 24 },
  ],
  // Signs of life (see life.js): glints and a jumping fish on the pond, butterflies over the flower beds.
  life: {
    water: { x: 15.2, y: 11.1, w: 11.6, h: 3.4 },
    fish: true,
    butterflies: [{ x: 11, y: 16.3, w: 4, h: 1.8 }, { x: 27, y: 16.3, w: 4, h: 1.8 }],
  },
  // Rare far-off school bell, and soft water sounds near the pond (world.js).
  ambience: { bell: true, water: { x: 14, y: 10, w: 14, h: 6 } },
  dust: true,
  // The light follows the real clock: a soft tint, lamps in the evening, quiet hours as dusk (daylight.js).
  daylight: true,
  // Notice board tasks and lost property (js/data/daily.js). desk: where lost things are handed in.
  daily: true,
  // The school blooms as units are mastered (js/data/bloom.js): what appears at each step.
  // 16 steps: 6 Maths areas, 5 Science units and 5 English certificates in one topic year
  // (Year 6 Maths has a seventh area, so Year 6 can reach the last step one certificate early).
  bloom: [
    { at: 1, props: [{ name: 'banner', x: 18, y: 24 }] },
    { at: 2, props: [{ name: 'banner', x: 23, y: 24 }] },
    { at: 3, props: [{ name: 'flower_tub', x: 8, y: 11 }] },
    { at: 4, props: [{ name: 'flower_tub', x: 33, y: 12 }] },
    { at: 5, props: [{ name: 'tree_pot', x: 7, y: 7 }] },
    { at: 6, props: [{ name: 'tree_pot', x: 34, y: 7 }], butterflies: [{ x: 7, y: 11, w: 5, h: 4 }] },
    { at: 7, props: [{ name: 'flower_tub', x: 16, y: 18 }] },
    { at: 8, props: [{ name: 'flower_tub', x: 25, y: 18 }] },
    { at: 9, props: [{ name: 'flower_tub', x: 8, y: 14 }] },
    { at: 10, props: [{ name: 'flower_tub', x: 33, y: 14 }], butterflies: [{ x: 30, y: 11, w: 5, h: 4 }] },
    // English (16 Dec 2026): the corridor up to the English room fills with flowers, then the garden.
    { at: 11, props: [{ name: 'flower_tub', x: 18, y: 4 }] },
    { at: 12, props: [{ name: 'flower_tub', x: 23, y: 4 }] },
    { at: 13, props: [{ name: 'tree_pot', x: 15, y: 6 }] },
    { at: 14, props: [{ name: 'tree_pot', x: 26, y: 6 }] },
    { at: 15, props: [{ name: 'flower_tub', x: 8, y: 8 }] },
    { at: 16, props: [{ name: 'flower_tub', x: 33, y: 8 }], butterflies: [{ x: 18, y: 2, w: 6, h: 3 }] },
  ],
  desk: { x: 19, y: 18, w: 4, h: 2 },
  // A stone path round the garden and soft shadows under the furniture (see ground.js).
  // The stone is laid under the pond too, so no bare floor shows round the pond's edge.
  // Two tiles of stone on every side of the pond (pond is x 10 to 23, y 10 to 15).
  paths: [{ ring: { x: 12, y: 8, w: 18, h: 10 } }],
  shadows: true,
  // Two classmates on slow loops and the school cat (see npcs.js). Tiles must be floor.
  npcs: [
    { id: 'scott', kind: 'kid', name: 'Scott', colour: '#e0523f', look: 0, jokes: SCOTT_JOKES, special: SCOTT_SPECIAL,
      route: [{ x: 9, y: 7 }, { x: 13, y: 14 }, { x: 8, y: 17 }, { x: 16, y: 16 }, { x: 12, y: 11 }] },
    { id: 'karen', kind: 'kid', name: 'Karen', colour: '#1a9488', look: 1, jokes: KAREN_LINES, special: KAREN_SPECIAL,
      route: [{ x: 32, y: 8 }, { x: 32, y: 13 }, { x: 33, y: 18 }, { x: 25, y: 16 }, { x: 28, y: 11 }] },
    { id: 'tammy', kind: 'cat', name: 'Tammy', colour: '#8a6a00', spot: { x: 31, y: 13 },
      wander: [{ x: 16, y: 18 }, { x: 20, y: 20 }, { x: 25, y: 20 }, { x: 28, y: 19 }, { x: 20, y: 16 }, { x: 15, y: 17 }] },
  ],
  beams: [
    { x: 10, y: 4, w: 2, len: 10, slant: 3 },
    { x: 30, y: 4, w: 2, len: 10, slant: 3 },
    // Light through the glass roof over the garden.
    { x: 15, y: 6, w: 3, len: 13, slant: 2 },
    { x: 22, y: 6, w: 3, len: 13, slant: 2 },
  ],
  spots: [
    { id: 'notice', x: 7, y: 5, w: 3, h: 1, label: 'Read the notice board', daily: 'board' },
    { id: 'to_sumerset', x: 3, y: 10, w: 1, h: 2, go: 'sumerset', label: 'Go into Maths', tag: 'Maths', colour: 'maths', sign: [3.5, 10.1] },
    { id: 'to_fossil_falls', x: 38, y: 10, w: 1, h: 2, go: 'fossil_falls', label: 'Go into Science', tag: 'Science', colour: 'science', sign: [38.5, 10.1] },
    { id: 'to_verbshire', x: 20, y: 0, w: 2, h: 2, go: 'verbshire', label: 'Go into English', tag: 'English', colour: 'english', sign: [21, 0.5] },
    { id: 'to_trophy', x: 16, y: 4, w: 1, h: 2, go: 'trophy', label: 'Go into the Trophy room', tag: 'Trophy room', colour: 'trophy', sign: [16.5, 4.4] },
    { id: 'to_bathroom', x: 25, y: 4, w: 1, h: 2, go: 'bathroom', label: 'Go into the Dorm', tag: 'Dorm', colour: 'bathroom', sign: [25.5, 4.4] },
    // The arcade machine: general fun games go on its menu (learning games are in the subject rooms).
    { id: 'arcade', x: 12, y: 2, w: 2, h: 3, arcade: 'hall', plaza: true, label: 'Play the arcade', tag: 'Arcade', tagX: -4, colour: 'arcade' }, // tagX matches the machine's ox
    // The benches by the pond: tap one to sit. seat: the way the bench faces. cat: where Tammy naps when she joins in.
    // The portal in the floor. It leads to the Time Machine beneath the school.
    // step: it opens when a child walks on to it.
    { id: 'portal', x: 9, y: 22, w: 3, h: 2, portal: true, step: { x: 168, y: 357, rx: 24, ry: 18 }, label: 'Look at the portal' },
    // The Geography hatch, the same on the right.
    { id: 'geography', x: 30, y: 22, w: 3, h: 2, geography: true, step: { x: 504, y: 357, rx: 24, ry: 18 }, label: 'Look at the hatch' },
    { id: 'bench_left', x: 12, y: 12, w: 1, h: 2, label: 'Sit on the bench', seat: 'right', cat: { x: 12, y: 14 } },
    { id: 'bench_right', x: 29, y: 12, w: 1, h: 2, label: 'Sit on the bench', seat: 'left', cat: { x: 29, y: 14 } },
    // The artwork frames: tap one to see its picture big, or change it (js/content/world/frames.js).
    ...[[18, 0], [22, 0], [10, 2], [5, 10], [35, 10]].map(([x, y], i) => ({ id: `art${i + 1}`, x, y, w: 2, h: 3, label: 'Look at the picture', frame: `hall_${i + 1}` })),
    // The fishing game: the strip above the pond. No name tag, so it is something to find.
    { id: 'fishing', x: 19, y: 9, w: 4, h: 1, game: 'fishing', plaza: true, label: 'Go fishing' },
  ],
  // The house points jar stands in the top right alcove (added in js/screens/world.js).
  jarAt: { x: 28, y: 2, ox: 8 }, // ox: exactly half way between the two trees
  // The party when the jar is filled (HOUSE.partyDays in js/balance.js). Keep these off the classmates'
  // routes and the lost property and cheese places.
  party: {
    props: [
      { name: 'party_flags', x: 8, y: 6 }, { name: 'party_flags', x: 21, y: 6 },
      { name: 'party_flags', x: 8, y: 16 }, { name: 'party_flags', x: 21, y: 16 },
      ...[[18, 6, 'a'], [23, 6, 'b'], [14, 6, 'b'], [30, 6, 'a'], [17, 20, 'b'], [24, 20, 'a']].map(([x, y, k], i) => ({ name: `balloons_${k}0`, frames: [`balloons_${k}0`, `balloons_${k}1`], ms: 700 + i * 90, x, y: y - 2 })),
      { name: 'party_table', x: 29, y: 14 },
    ],
    spots: [{ id: 'cake', x: 29, y: 15, w: 3, h: 1, label: 'Have some cake', cake: true }],
  },
  start: { x: 20, y: 22, dir: 'up' },
  // Where the goshawk appears when it comes back from each room.
  entries: {
    sumerset: { x: 3, y: 12, dir: 'down' },
    verbshire: { x: 20, y: 2, dir: 'down' },
    fossil_falls: { x: 38, y: 12, dir: 'down' },
    trophy: { x: 16, y: 6, dir: 'down' },
    bathroom: { x: 25, y: 6, dir: 'down' },
    history: { x: 12, y: 21, dir: 'right' }, // beside the hatch
    geography: { x: 29, y: 21, dir: 'left' }, // the same on the right
  },
};

// The hall with the portal shut: no raised lid, and the flat closed hatch in its place.
export const closePortal = (room) => ({
  ...room,
  props: (room.props || []).filter((p) => p.name !== 'portal_lid').map((p) => (p.name === 'portal' ? { ...p, name: 'portal_closed', y: p.y + 1 } : p)),
});

// The hall with the Geography hatch open. Open, it looks just like the History one (Scott).
export const openGeography = (room) => ({
  ...room,
  props: (room.props || []).flatMap((p) => (p.name === 'geography_closed'
    ? [{ ...p, name: 'portal', y: p.y - 1 }, { ...p, name: 'portal_lid', y: p.y - 1 }] : [p])),
});
