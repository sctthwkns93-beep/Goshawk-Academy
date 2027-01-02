// The nature garden (Scott, 2 Jan 2027): outdoors, through the hall's Garden door. Layout B in the project
// doc app/nature-garden-design.md: the pond at the exact centre with an even ring path round it, a winding
// path from the door, the greenhouse on a short branch, and a tarmac corner with hopscotch.
// Only for children who have it (js/data/garden.js). 36 x 30 tiles.
import { paintGarden } from '../garden-art.js';

const W = 36;
const H = 30;
const POND = { x: 11, y: 12, w: 14, h: 6 }; // the middle of the garden: (18, 15)
const TAR = { x: 4, y: 20, w: 6, h: 7 };
const GATE = { x: 17, y: 28 }; // two tiles wide, in the middle of the bottom fence

// How far inside a path a place is (tiles; below 0 is outside). The paths are curves, so their edges are smooth.
// wind: from the gate to the ring. spur: from the ring to the greenhouse. Each is points along its middle.
const wind = Array.from({ length: 41 }, (_, i) => { const t = i / 40; return [18 + Math.sin(t * Math.PI * 2) * 1.9, 27.4 - t * 8.9]; });
const spur = Array.from({ length: 21 }, (_, i) => { const t = (i / 20) * (Math.PI / 2); return [25 + 4.5 * Math.sin(t), 11.6 - 3 * (1 - Math.cos(t))]; });
const along = (list, x, y, r) => r - Math.min(...list.map(([a, b]) => Math.hypot(a - x, b - y)));
export function pathDepth(x, y) {
  // The ring: two tiles all round the pond, with rounded corners.
  const dx = Math.max(0, Math.abs(x - 18) - (POND.w / 2 - 1.5));
  const dy = Math.max(0, Math.abs(y - 15) - (POND.h / 2 - 1.5));
  let d = 3.5 - Math.hypot(dx, dy);
  if (y > 18) d = Math.max(d, along(wind, x, y, 1.15));
  if (y > 27) d = Math.max(d, 1.15 - Math.abs(x - 18));
  if (x > 23 && y < 14) d = Math.max(d, along(spur, x, y, 1.1));
  return d;
}

// 'g' lawn, 't' tarmac, 'h' hedge. The paths are painted over them.
const kind = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_x, x) => {
  if (x < 2 || x >= W - 2 || y < 1 || y >= H - 1) return 'h';
  return x >= TAR.x && x < TAR.x + TAR.w && y >= TAR.y && y < TAR.y + TAR.h ? 't' : 'g';
}));

const grid = kind.map((_, y) => Array.from({ length: W }, (_x, x) => {
  if (y === GATE.y && (x === GATE.x || x === GATE.x + 1)) return 'D';
  return x < 2 || x >= W - 2 || y < 2 || y >= H - 2 ? '#' : '.';
}).join(''));

// A run of fence, in lengths of four tiles and then single ones.
function fence(y, oy, from, to) {
  const out = [];
  for (let x = from; x < to;) { const long = to - x >= 4; out.push({ name: long ? 'garden_fence' : 'garden_fence_s', x, y, oy }); x += long ? 4 : 1; }
  return out;
}

let ground = null;
export const GARDEN = {
  id: 'garden',
  name: 'The garden',
  outside: '#33703a', // hedge green beyond the edges
  // Painted the first time a child goes in, or opens the map, and then kept.
  get ground() { ground = ground || paintGarden({ W, H, kind, pathDepth, seed: 7, hopscotch: { x: TAR.x + TAR.w / 2, y: TAR.y + TAR.h - 0.25 } }); return ground; },
  grid,
  shadows: true,
  daylight: true,
  props: [
    ...fence(0, 2, 2, 34),
    // Either side of the gate. They stand in front of anyone by the bottom fence.
    ...fence(28, -8, 2, 17), ...fence(28, -8, 19, 34),
    { name: 'garden_arch', x: 16, y: 25, oy: 8 },
    { name: 'garden_pond', x: POND.x, y: POND.y, oy: -4 }, // nudged up, as in the hall, so the path is even all round,
    { name: 'garden_greenhouse', x: 26, y: 3 },
    { name: 'garden_bed_a', x: 11, y: 5 }, { name: 'garden_bed_b', x: 16, y: 5 }, { name: 'garden_bed_c', x: 21, y: 5 },
    { name: 'garden_bird_table', x: 5, y: 4 }, { name: 'garden_feeder', x: 7, y: 4 },
    { name: 'garden_bug_hotel', x: 4, y: 12 },
    { name: 'garden_board', x: 22, y: 22 },
    { name: 'garden_tree', x: 2, y: 7 }, { name: 'garden_apple', x: 31, y: 12 }, { name: 'garden_tree', x: 30, y: 21 }, { name: 'garden_tree', x: 2, y: 15 },
    { name: 'garden_bush', x: 9, y: 2 }, { name: 'garden_bush', x: 2, y: 2 }, { name: 'garden_bush', x: 31, y: 26 }, { name: 'garden_bush', x: 27, y: 26 }, { name: 'garden_bush', x: 32, y: 18 },
  ],
  life: {
    water: { x: 12.2, y: 13.2, w: 11.6, h: 3.5 },
    fish: true,
    butterflies: [{ x: 11, y: 4.5, w: 14, h: 3 }],
  },
  spots: [
    { id: 'to_hall', x: GATE.x, y: GATE.y, w: 2, h: 1, go: 'atrium', label: 'Back to the hall', tag: 'Hall', colour: 'hall' },
  ],
  start: { x: 17, y: 24, dir: 'up' },
  entries: { atrium: { x: 17, y: 24, dir: 'up' } },
};

// The hall with its Garden door open: the cone is gone and the door leads outside.
export const openGarden = (hall) => ({
  ...hall,
  props: hall.props.filter((p) => !(p.name === 'cone' && p.x === 38)),
  spots: hall.spots.map((s) => (s.id === 'soon_garden' ? { ...s, id: 'to_garden', soon: false, go: 'garden', label: 'Go out to the garden' } : s)),
  entries: { ...hall.entries, garden: { x: 38, y: 12, dir: 'down' } },
});
