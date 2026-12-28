// The Old History Room beneath the school, at the foot of the hatch (Scott, 27 Dec 2026). It takes the
// place of a history classroom: an old wooden schoolroom, and the way into the Time Dig (project doc
// app/time-dig-levels.md). The time
// machine is top middle, the museum on the left, the shop on the right, and the stairs back to the
// hall are at the bottom. dig: its pictures are loaded on the way in (js/world/dig.js).
const W = 21;
const FLOOR_ROW = '#' + '.'.repeat(W - 2) + '#';
const WALL_ROW = '#' + 'W'.repeat(W - 2) + '#';

export const HISTORY = {
  id: 'history',
  name: 'The Old History Room',
  dig: true,
  floor: 'dig_boards',
  wall: 'dig_panels',
  shadows: true,
  grid: [
    '#'.repeat(W),
    WALL_ROW,
    WALL_ROW,
    ...Array.from({ length: 11 }, () => FLOOR_ROW),
    '#'.repeat(9) + 'DDD' + '#'.repeat(9),
  ],
  // The nest and wings, leaving a path one tile wide up to the doorway (x, y, w, h).
  blocked: [[7, 3, 7, 4], [7, 7, 3, 3], [11, 7, 3, 3]],
  props: [
    { name: 'time_machine', x: 6, y: 1, ox: 8 },
    { name: 'dig_museum', x: 1, y: 1 },
    { name: 'dig_shop', x: 15, y: 1 },
    { name: 'dig_stairs', x: 9, y: 13 },
    { name: 'hist_map', x: 6, y: 1, ox: 2, oy: 3 },
    { name: 'hist_map', x: 12, y: 1, ox: -2, oy: 3 }, // the same distance from the machine (Scott)
    // Old school desks down each side, facing the machine's wall. Victorian things stay in the
    // Victorian level (Scott).
    // (The desk with the pot on it is three tiles tall, so it starts a row higher.)
    ...[5, 8, 11].flatMap((y, i) => [2, 17].map((x) => ((i + (x === 2 ? 0 : 1)) % 2
      ? { name: 'hist_desk_pot', x, y: y - 1 } : { name: 'hist_desk_book', x, y }))),
    { name: 'hist_bookcase', x: 5, y: 12 },
    { name: 'globe', x: 7, y: 12 },
    { name: 'plant', x: 14, y: 12 },
  ],
  spots: [
    // The museum and shop signs are set in from the corners, clear of the buttons and counters at the top of an iPad.
    { id: 'to_hall', x: 9, y: 14, w: 3, h: 1, label: 'Back up to the hall', tag: 'Hall', colour: 'hall', go: 'atrium' },
    // step: it opens when a child walks up to the doorway.
    { id: 'time_machine', x: 10, y: 7, w: 1, h: 3, label: 'Use the time machine', step: { x: 168, y: 126, rx: 9, ry: 9 }, timeMachine: true },
    { id: 'dig_museum', x: 1, y: 3, w: 5, h: 1, label: 'Look at the museum', tag: 'Museum', colour: 'trophy', museumDig: true, sign: [5.45, 1.15] },
    { id: 'dig_shop', x: 15, y: 3, w: 5, h: 1, label: 'Look at the shop', tag: 'Shop', colour: 'arcade', digShop: true, sign: [15.55, 1.15] },
  ],
  start: { x: 10, y: 12, dir: 'up' },
  entries: { era: { x: 10, y: 8, dir: 'down' } }, // back from an era: on the machine's deck
};
