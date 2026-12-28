// Turns a room design of the Time Machine into a map the engine can draw. Every room is 14 x 12 tiles, so
// it fits on one screen, with doors two tiles wide in the middle of any side.
// A boss's room has no doors: it is won or lost, and then the way home appears (beaten).
// middle: the child climbs down into the middle of the room, not in through a door.
// Grid key and props are the same as in atrium.js. A design is { look, wall: [...], things: [...] }:
//   look: { floor, wall } from js/world/dig.js.
//   wall: [name, x] pieces hanging on the back wall (x 1 to 5 or 8 to 12; the middle is for a door).
//   things: [name, x, foot] standing pieces: x is the left tile, foot the row their feet are on.
// Keep columns 6 and 7, and rows 6 and 7, clear in every design: they join the doors.
import { DIG_PROPS } from '../dig.js';

const W = 14;
const PLAIN = 12; // rows in every room but the boss's, which is 15
const TILE = 16;
const tiles = (px) => Math.ceil(px / TILE);

export function buildRoom({ id, name, design, doors, kind, flip, middle }) {
  const H = kind === 'boss' ? 15 : PLAIN;
  const grid = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => (
    x === 0 || x === W - 1 || y === 0 || y === H - 1 ? '#' : y < 3 ? 'W' : '.')));
  const open = (x, y, w, h) => { for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) grid[y + dy][x + dx] = 'D'; };
  const spots = [];
  const entries = {};
  const door = (side, x, y, w, h, entry) => {
    spots.push({ id: `to_${side}`, x, y, w, h, label: 'Go through', go: doors[side] });
    entries[doors[side]] = entry;
  };
  if (doors.n) { open(6, 0, 2, 3); door('n', 6, 0, 2, 1, { x: 6, y: 3, dir: 'down' }); }
  if (doors.s) { open(6, H - 1, 2, 1); door('s', 6, H - 1, 2, 1, { x: 6, y: H - 2, dir: 'up' }); }
  if (doors.w) { open(0, 6, 1, 2); door('w', 0, 6, 1, 2, { x: 1, y: 6, dir: 'right' }); }
  if (doors.e) { open(W - 1, 6, 1, 2); door('e', W - 1, 6, 1, 2, { x: W - 2, y: 6, dir: 'left' }); }

  const props = [];
  const put = (piece, x, y) => {
    // foot: a picture a little wider than the tiles it stands on, kept centred over them.
    const { w, foot } = DIG_PROPS[piece];
    const wide = foot || tiles(w);
    const at = { name: piece, x: flip ? W - x - wide : x, y, ...(foot && { ox: (foot - tiles(w)) * 8 }) };
    props.push(at);
    return { ...at, wide };
  };
  for (const [piece, x] of design.wall || []) put(piece, x, 1);
  for (const [piece, x, foot] of design.things) {
    const at = put(piece, x, foot + 1 - tiles(DIG_PROPS[piece].h));
    if (piece.endsWith('_chest')) spots.push({ id: 'chest', x: at.x, y: foot, w: at.wide, h: 1, label: 'Open the chest', chest: true });
  }
  const blocked = [];
  if (kind === 'start') {
    // The way home: the time machine's doorway in the top left corner. Its steps are walked on to.
    props.push({ name: 'time_door', x: 2, y: 1 });
    blocked.push([2, 3, 3, 1], [2, 4, 1, 1], [4, 4, 1, 1]);
    spots.push({ id: 'time_home', x: 3, y: 4, w: 1, h: 1, label: 'Go back to the Old History Room', step: { x: 56, y: 76, rx: 9, ry: 9 }, timeHome: true });
  }
  // Open floor well away from every door, for enemies.
  const solid = new Set();
  const block = (x, y, w, h) => { for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) solid.add(`${x + dx},${y + dy}`); };
  for (const p of props) { const d = DIG_PROPS[p.name]; const [bw, bh] = d.block; if (bw) block(p.x, p.y + tiles(d.h) - bh, bw, bh); }
  for (const b of blocked) block(...b);
  const openFloor = [];
  for (let y = 4; y < H - 2; y++) {
    for (let x = 2; x < W - 2; x++) {
      if (!solid.has(`${x},${y}`) && [[6, 3], [6, H - 2], [1, 6], [W - 2, 6]].every(([ex, ey]) => Math.hypot(ex - x, ey - y) > 3)) openFloor.push({ x, y });
    }
  }
  return {
    id, name, dig: true, era: true, open: openFloor, floor: design.look.floor, wall: design.look.wall, shadows: true,
    grid: grid.map((row) => row.join('')), props, spots, blocked, entries,
    start: kind === 'boss' ? { x: 6, y: 12, dir: 'up' } : middle ? { x: 6, y: 6, dir: 'down' } : { x: 3, y: 6, dir: 'down' },
  };
}

// Once the boss is beaten the way home stands at the top of its room.
export function addWayHome(room) {
  room.props.push({ name: 'time_door', x: 5, y: 2, ox: 8 });
  room.blocked.push([6, 4, 3, 1], [6, 5, 1, 1], [8, 5, 1, 1]);
  room.spots.push({ id: 'time_home', x: 7, y: 5, w: 1, h: 1, label: 'Go back to the Old History Room', step: { x: 120, y: 92, rx: 9, ry: 9 }, timeHome: true });
}
