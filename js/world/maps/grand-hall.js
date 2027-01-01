// The hall with the grand staircase (Scott, 1 Jan 2027), for the children who have the second floor
// (js/data/second-floor.js). It is made from today's hall (atrium.js) by changing only what moves, so
// anything else changed in the hall shows in both. Every place keeps its number: the stairs rise into two
// extra rows of wall above row 0 (head, see engine.js).
import { ATRIUM } from './atrium.js';

const GRID = {
  // The wall behind the stairs, where the corridor up to the English room was.
  0: '###############WWWWWWWWWWWW###############',
  1: '###############WWWWWWWWWWWW###############',
  // One back wall, from the arcade machine to the house points jar.
  2: '##########WWWWWWWWWWWWWWWWWWWWWW##########',
  3: '##########WWWWWWWWWWWWWWWWWWWWWW##########',
  4: '#######WWW......................WWW#######',
  5: '#######WWW......................WWW#######',
};

// What made way for the stairs: the English door with its arch, and the frames and plants beside it. Those
// two frames (hall_1 and hall_2) hang upstairs now, with the children's own pictures in them.
const gone = (p) => p.y <= 2 && p.x >= 18 && p.x <= 22;
// The Trophy room and Dorm doors stand on the back wall now, two tiles further up.
const movedUp = (p) => (p.name === 'door_wood' && p.y === 4 ? { ...p, y: 2 } : p);

// The side corridors' doors are for the gymnasium (left) and the garden (right), not built yet.
// Each has a cone in the way.
const soon = (id, x, tag = 'Coming soon', colour = 'hall') => ({ id, x, y: 10, w: 1, h: 2, soon: true, label: 'Look at the door', tag, colour, sign: [x + 0.5, 10.1] });
const SPOTS = {
  to_verbshire: {
    id: 'to_landing', x: 19, y: 2, w: 4, h: 2, go: 'landing', label: 'Go upstairs', colour: 'hall', // no name tag (Scott)
    touch: [[18, 0, 6, 4], [15, -1, 12, 2]],
  },
  to_sumerset: soon('soon_gym', 3),
  to_fossil_falls: soon('soon_garden', 38, 'Garden', 'garden'),
};
const spotFor = (s) => {
  if (SPOTS[s.id]) return [SPOTS[s.id]];
  if (s.frame === 'hall_1' || s.frame === 'hall_2') return [];
  if (s.id === 'to_trophy' || s.id === 'to_bathroom') return [{ ...s, y: 2, sign: [s.sign[0], 2.4] }];
  return [s];
};

// The foot of the stairs, also for a child coming from a room upstairs by the map.
const FOOT = { x: 20, y: 4, dir: 'down' };

export const GRAND_HALL = {
  ...ATRIUM,
  head: ['###############WWWWWWWWWWWW###############', '###############WWWWWWWWWWWW###############'],
  grid: ATRIUM.grid.map((row, y) => GRID[y] || row),
  props: [
    { name: 'grand_stairs', x: 15, y: -2 },
    { name: 'hall_crest', x: 20, y: -2, oy: 1 },
    ...ATRIUM.props.filter((p) => !gone(p)).map(movedUp),
    { name: 'cone', x: 3, y: 12 },
    { name: 'cone', x: 38, y: 12 },
  ],
  // The same four beams along the same paths over the floor, but falling from the glass roof.
  skylight: true,
  beams: [
    { x: 9.51, y: 2.375, w: 2, len: 11.625, slant: 3.49 },
    { x: 29.51, y: 2.375, w: 2, len: 11.625, slant: 3.49 },
    { x: 13.88, y: -1.25, w: 3, len: 20.25, slant: 3.12 },
    { x: 20.88, y: -1.25, w: 3, len: 20.25, slant: 3.12 },
  ],
  // The last step's butterflies flew in the corridor: now they are in front of the stairs.
  bloom: ATRIUM.bloom.map((b) => (b.at === 16 ? { ...b, butterflies: [{ x: 18, y: 5, w: 6, h: 3 }] } : b)),
  // Tammy naps between the fishing chair and the foot of the stairs.
  npcs: ATRIUM.npcs.map((n) => (n.id === 'tammy' ? { ...n, spot: { x: 20.5, y: 6 }, drop: { x: 20, y: 6 } } : n)),
  spots: ATRIUM.spots.flatMap(spotFor),
  entries: {
    ...ATRIUM.entries,
    landing: FOOT,
    sumerset: FOOT,
    verbshire: FOOT,
    fossil_falls: FOOT,
    trophy: { x: 16, y: 4, dir: 'down' },
    bathroom: { x: 25, y: 4, dir: 'down' },
  },
};
