// The Old Geography Room beneath the school's other hatch (Scott, 28 Dec 2026): an explorer's study, the
// mirror image of the Old History Room (upper-floor.js). The globe is in the middle, the shop on the left,
// and stairs on the right go up to the journal, one box for each place. Project doc app/geography-design.md.
import { desks, upperFloorRoom } from './upper-floor.js';

const { grid, floorAreas, blocked, props, shopX, start, machine, cupboard } = upperFloorRoom('right');

export const GEOGRAPHY = {
  id: 'geography',
  name: 'The Old Geography Room',
  dig: true,
  floor: 'geo_slate', // blue slate (Scott): on any wooden floor the desks were hard to see
  wall: 'geo_paper',
  shadows: true,
  grid,
  floorAreas,
  blocked,
  props: [
    ...props,
    { name: 'geo_journal', x: 1, y: 1 },
    { name: 'dig_runner_blue', x: 5, y: 5, oy: -6 },
    { name: 'geo_globe', x: 6, y: 8 },
    { name: 'geo_shop', x: shopX, y: 8 },
    // Exactly where History's desks are (Scott).
    ...desks([{ name: 'geo_desk_journal' }, { name: 'geo_desk_map' }]).map((p) => ({ ...p, ox: -8 })),
    // Either side of the way out: an explorer's things.
    { name: 'geo_drawers', x: 5, y: 19, ox: -8 },
    { name: 'geo_telescope', x: 7, y: 18, ox: 0 },
    { name: 'geo_hat_stand', x: 12, y: 18, ox: 3 },
    { name: 'geo_trunks', x: 14, y: 19, ox: 1 },
  ],
  spots: [
    { id: 'to_hall', x: 9, y: 21, w: 3, h: 1, label: 'Back up to the hall', tag: 'Hall', colour: 'hall', go: 'atrium' },
    // step: it opens when a child walks up to the doorway.
    { id: 'globe', x: 10, y: 14, w: 1, h: 3, label: 'Use the globe', step: { x: 168, y: 238, rx: 9, ry: 9 }, geo: 'globe' },
    { id: 'geo_journal', x: 1, y: 3, w: 19, h: 1, label: 'Look at the journal', tag: 'Journal', colour: 'trophy', geo: 'journal', sign: [10.5, 1.15] },
    { id: 'geo_shop', x: shopX, y: 10, w: 5, h: 1, label: 'Look at the shop', tag: 'Shop', colour: 'arcade', geo: 'shop', sign: [shopX + 2.5, 8.15] },
  ],
  start,
  entries: { trip: machine, journal: cupboard }, // for when the globe goes somewhere
};
