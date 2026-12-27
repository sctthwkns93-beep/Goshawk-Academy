// One visit to an era of the Time Dig: a new maze of rooms every time (project doc
// app/time-dig-levels.md). It lasts until the child goes to an era again or closes the app.
import { VICTORIANS } from '../world/maps/victorians.js';
import { buildRoom } from '../world/maps/dig-rooms.js';
import { FOES } from '../world/dig-play.js';

const LEVELS = { victorians: VICTORIANS };
const ROOM_COUNT = 7; // the start, 4 dig rooms and 2 with a relic chest; the boss's room is behind the gate
const LOOP_CHANCE = 0.35; // how often two rooms side by side that are not yet joined get a door as well

const STEPS = { n: [0, -1], e: [1, 0], s: [0, 1], w: [-1, 0] };
const BACK = { n: 's', e: 'w', s: 'n', w: 'e' };

export const HEARTS = 5;

let visit = null; // { childId, era, rooms: { id: room }, hearts, most, coins }
const purse = new Map(); // each child's cave coins. Kept only while the app is open until step 4 saves them.

function shuffled(list, roll) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(roll() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// The shape of the maze: cells joined by doors. Every room can always be reached. Returns
// [{ x, y, doors: { n: index, ... }, far, kind, gate }], the start first.
export function planMaze(roll = Math.random) {
  for (;;) {
    const cells = [{ x: 0, y: 0, doors: {}, far: 0 }];
    const at = (x, y) => cells.findIndex((c) => c.x === x && c.y === y);
    const join = (a, side, b) => { cells[a].doors[side] = b; cells[b].doors[BACK[side]] = a; };
    while (cells.length < ROOM_COUNT) {
      // Mostly carry on from the newest room, so there are winding ways as well as branches.
      const from = roll() < 0.55 ? cells.length - 1 : Math.floor(roll() * cells.length);
      const side = 'nesw'[Math.floor(roll() * 4)];
      const x = cells[from].x + STEPS[side][0];
      const y = cells[from].y + STEPS[side][1];
      if (at(x, y) >= 0) continue;
      cells.push({ x, y, doors: {}, far: cells[from].far + 1 });
      join(from, side, cells.length - 1);
    }
    // The gate is in the back wall of the furthest room with nothing behind it.
    const gate = cells.map((c, i) => i).filter((i) => i && at(cells[i].x, cells[i].y - 1) < 0).sort((a, b) => cells[b].far - cells[a].far)[0];
    if (gate === undefined || cells[gate].far < 3) continue;
    cells.forEach((c, i) => {
      for (const side of ['e', 's']) {
        const j = at(c.x + STEPS[side][0], c.y + STEPS[side][1]);
        if (j >= 0 && c.doors[side] === undefined && roll() < LOOP_CHANCE) join(i, side, j);
      }
    });
    // Chests go in the dead ends first, so exploring pays.
    const chests = shuffled(cells.map((c, i) => i).filter((i) => i && i !== gate), roll)
      .sort((a, b) => Object.keys(cells[a].doors).length - Object.keys(cells[b].doors).length).slice(0, 2);
    cells.forEach((c, i) => { c.kind = i === 0 ? 'start' : chests.includes(i) ? 'chest' : 'dig'; c.gate = i === gate; });
    return cells;
  }
}

// A new visit. Returns the id of its first room.
export function startVisit(childId, era, roll = Math.random) {
  const level = LEVELS[era];
  const stamp = Date.now().toString(36);
  const id = (i) => `dig-${stamp}-${i}`;
  const designs = shuffled(level.designs, roll);
  const rooms = {};
  planMaze(roll).forEach((cell, i) => {
    const doors = Object.fromEntries(Object.entries(cell.doors).map(([side, j]) => [side, id(j)]));
    const design = cell.kind === 'dig' ? designs.pop() : level[cell.kind][Math.floor(roll() * level[cell.kind].length)];
    // The start is never flipped, so the way home is always in the same corner.
    rooms[id(i)] = { at: { x: cell.x, y: cell.y }, kind: cell.kind, gate: cell.gate, doors, seen: false, ...buildRoom({ id: id(i), name: level.name, design, doors, gate: cell.gate, kind: cell.kind, flip: cell.kind !== 'start' && roll() < 0.5 }) };
  });
  // Two or three enemies in every dig room.
  for (const r of Object.values(rooms)) {
    const kinds = r.kind === 'dig' ? shuffled([...level.foes, ...level.foes], roll).slice(0, 2 + Math.floor(roll() * 2)) : [];
    const places = shuffled(r.open, roll);
    r.foes = kinds.map((kind, i) => ({ kind, x: places[i].x * 16 + 8, y: places[i].y * 16 + 8, hp: FOES[kind].hits }));
  }
  visit = { childId, era, rooms, hearts: HEARTS, most: HEARTS, get coins() { return purseOf(childId); }, set coins(n) { purse.set(childId, Math.max(0, n)); } };
  return id(0);
}

export const visitRoom = (childId, id) => (visit && visit.childId === childId && visit.rooms[id]) || null;

export const purseOf = (childId) => purse.get(childId) || 0;
// The visit going on (hearts, coins and every room), or null.
export const visitOf = (childId) => (visit && visit.childId === childId ? visit : null);

// Out of hearts: a tenth of the coins are lost (rounded down) and the visit is over. Returns how many.
export function endVisit(childId) {
  const lost = Math.floor(purseOf(childId) / 10);
  purse.set(childId, purseOf(childId) - lost);
  visit = null;
  return lost;
}
