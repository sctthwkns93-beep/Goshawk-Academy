// The workshop beneath the school, at the foot of the hatch: the way into the Time Dig
// (project doc app/time-dig-levels.md). Only the Tester profile can come here until it is finished.
// The time machine is top middle, the museum on the left, the shop on the right, and the stairs back
// to the hall are at the bottom. dig: its pictures are loaded on the way in (js/world/dig.js).
const W = 21;
const FLOOR_ROW = '#' + '.'.repeat(W - 2) + '#';
const WALL_ROW = '#' + 'W'.repeat(W - 2) + '#';

export const WORKSHOP = {
  id: 'workshop',
  name: 'The workshop',
  dig: true,
  floor: 'dig_flags',
  wall: 'dig_brick',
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
    { name: 'vic_clock', x: 1, y: 7 },
    { name: 'vic_crate', x: 1, y: 12 },
    { name: 'vic_crate', x: 2, y: 12, ox: 5 },
    { name: 'vic_crate', x: 1, y: 11, ox: 9, sort: 17, block: [0, 0] },
    { name: 'vic_stove', x: 18, y: 7, block: [2, 1] },
    { name: 'vic_coal', x: 17, y: 12 },
    { name: 'vic_gas_lamp', x: 5, y: 11 },
    { name: 'vic_gas_lamp', x: 15, y: 11 },
  ],
  spots: [
    { id: 'to_hall', x: 9, y: 14, w: 3, h: 1, label: 'Back up to the hall', tag: 'Hall', colour: 'hall', go: 'atrium' },
    // step: it opens when a child walks up to the doorway.
    { id: 'time_machine', x: 10, y: 7, w: 1, h: 3, label: 'Use the time machine', step: { x: 168, y: 126, rx: 9, ry: 9 }, timeMachine: true },
    { id: 'dig_museum', x: 1, y: 3, w: 5, h: 1, label: 'Look at the museum', tag: 'Museum', colour: 'trophy', digSoon: 'museum' },
    { id: 'dig_shop', x: 15, y: 3, w: 5, h: 1, label: 'Look at the shop', tag: 'Shop', colour: 'arcade', digSoon: 'shop' },
  ],
  start: { x: 10, y: 12, dir: 'up' },
};
