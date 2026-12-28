// The Old History Room beneath the school, at the foot of the hatch (Scott, 27 Dec 2026). It takes the
// place of a history classroom: an old wooden schoolroom, and the way into the Time Machine (project doc
// app/time-dig-levels.md). The time machine is in the middle, the shop on the right, and the stairs back
// to the hall at the bottom. Since 28 Dec 2026 stairs on the left go up to a floor above the machine,
// where the museum fills the back wall. dig: its pictures are loaded on the way in (js/world/dig.js).
import { desks, upperFloorRoom } from './upper-floor.js';

const { grid, floorAreas, blocked, props, shopX, start, machine, cupboard } = upperFloorRoom('left');

export const HISTORY = {
  id: 'history',
  name: 'The Old History Room',
  dig: true,
  floor: 'dig_boards',
  wall: 'dig_panels',
  shadows: true,
  grid,
  floorAreas,
  blocked,
  props: [
    ...props,
    { name: 'dig_museum', x: 1, y: 1 },
    { name: 'dig_runner_red', x: 5, y: 5, oy: -6 },
    { name: 'time_machine', x: 6, y: 8, ox: 8 },
    { name: 'dig_shop', x: shopX, y: 8 },
    { name: 'hist_map', x: 6, y: 8, ox: 2, oy: 3 },
    { name: 'hist_map', x: 12, y: 8, ox: -2, oy: 3 }, // the same distance from the machine (Scott)
    // Old school desks down each side. Victorian things stay in the Victorian level (Scott).
    ...desks([{ name: 'hist_desk_book' }, { name: 'hist_desk_pot', tall: true }]),
    // Either side of the way out: things from history, from Scott's own picture.
    { name: 'hist_mummy', x: 5, y: 18, ox: -3 },
    { name: 'hist_skull', x: 7, y: 18, ox: -9 },
    { name: 'hist_vase', x: 12, y: 18, ox: 3 },
    { name: 'hist_knight', x: 14, y: 18, ox: 2 },
  ],
  spots: [
    // The museum and shop signs hang central above their own section (Scott, 28 Dec 2026).
    { id: 'to_hall', x: 9, y: 21, w: 3, h: 1, label: 'Back up to the hall', tag: 'Hall', colour: 'hall', go: 'atrium' },
    // step: it opens when a child walks up to the doorway.
    { id: 'time_machine', x: 10, y: 14, w: 1, h: 3, label: 'Use the time machine', step: { x: 168, y: 238, rx: 9, ry: 9 }, timeMachine: true },
    { id: 'dig_museum', x: 1, y: 3, w: 19, h: 1, label: 'Look at the museum', tag: 'Museum', colour: 'trophy', museumDig: true, sign: [10.5, 1.15] },
    { id: 'dig_shop', x: shopX, y: 10, w: 5, h: 1, label: 'Look at the shop', tag: 'Shop', colour: 'arcade', digShop: true, sign: [shopX + 2.5, 8.15] },
  ],
  start,
  entries: { era: machine, museum: cupboard }, // back from an era, and from a quiz
};
