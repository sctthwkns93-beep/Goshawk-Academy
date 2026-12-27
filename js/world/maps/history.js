// History: the classroom beneath the school, at the foot of the hatch. It takes the place of a history
// classroom, so it is called just History, like Maths, English and Science (Scott, 27 Dec 2026). An old
// wooden schoolroom, and the way into the Time Dig (project doc app/time-dig-levels.md). Only the
// Tester profile can come here until it is finished. The time machine is top middle, the museum on
// the left, the shop on the right, and the stairs back to the hall are at the bottom.
// dig: its pictures are loaded on the way in (js/world/dig.js).
const W = 21;
const FLOOR_ROW = '#' + '.'.repeat(W - 2) + '#';
const WALL_ROW = '#' + 'W'.repeat(W - 2) + '#';

export const HISTORY = {
  id: 'history',
  name: 'History',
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
    { name: 'lamp_wall', x: 6, y: 1, oy: 4 },
    { name: 'lamp_wall', x: 14, y: 1, oy: 4 },
    // Old school desks down each side, facing the machine's wall. Victorian things stay in the
    // Victorian level (Scott).
    ...[5, 8, 11].flatMap((y, i) => [
      { name: `school_desk_${['book', 'empty', 'pencils'][i]}`, x: 2, y: y - 1 },
      { name: `school_desk_${['empty', 'apple', 'book'][i]}`, x: 17, y: y - 1 },
    ]),
    { name: 'globe', x: 6, y: 12 },
    { name: 'plant', x: 14, y: 12 },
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
