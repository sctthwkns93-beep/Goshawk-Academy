// One visit to an era of the Time Dig: a new maze of rooms every time (project doc
// app/time-dig-levels.md). It lasts until the child goes to an era again or closes the app.
import { VICTORIANS } from '../world/maps/victorians.js';
import { buildRoom } from '../world/maps/dig-rooms.js';
import { BOSS } from '../world/dig-boss.js';
import { FOES, BREAKABLES } from '../world/dig-play.js';
import { VICTORIAN_RELICS } from '../content/dig-victorians.js';
import { isTester } from './rewards.js';
import { changeDig, coinsOf, digOf, hasRelic, sendDig } from './dig-save.js';

const LEVELS = { victorians: { ...VICTORIANS, relics: VICTORIAN_RELICS } };
export const relicsOf = (era) => LEVELS[era].relics;
const ROOM_COUNT = 7; // the start, 4 dig rooms and 2 with a relic chest; the boss's room is behind the gate
const LOOP_CHANCE = 0.35; // how often two rooms side by side that are not yet joined get a door as well

const STEPS = { n: [0, -1], e: [1, 0], s: [0, 1], w: [-1, 0] };
const BACK = { n: 's', e: 'w', s: 'n', w: 'e' };

export const HEARTS = 5;

let visit = null; // { childId, era, rooms: { id: room }, hearts, most, coins }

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

// A new visit. Returns the id of its first room, or of the boss's room (toBoss, for another try).
export function startVisit(child, era, { roll = Math.random, toBoss = false } = {}) {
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
  rooms[id('boss')] = { kind: 'boss', doors: {}, seen: false, boss: { hp: BOSS.hits }, ...buildRoom({ id: id('boss'), name: level.name, design: level.boss[0], doors: {}, kind: 'boss' }) };
  // Two or three enemies in every dig room.
  for (const r of Object.values(rooms)) {
    const kinds = r.kind === 'dig' ? shuffled([...level.foes, ...level.foes], roll).slice(0, 2 + Math.floor(roll() * 2)) : [];
    const places = shuffled(r.open, roll);
    r.foes = kinds.map((kind, i) => ({ kind, x: places[i].x * 16 + 8, y: places[i].y * 16 + 8, hp: FOES[kind].hits }));
  }
  // Each chest holds a relic not found yet (never more than two a visit) and asks one of its four
  // questions. The note that answers it is hidden in something to break, in a dig room. Once every
  // relic is found, the chests ask about any of them and hold coins instead.
  const all = Object.values(rooms);
  const missing = shuffled(level.relics.filter((r) => !hasRelic(child, r.id)), roll);
  const any = shuffled(level.relics, roll);
  const digRooms = shuffled(all.filter((r) => r.kind === 'dig'), roll);
  all.filter((r) => r.kind === 'chest').forEach((r, i) => {
    const relic = missing[i] || any[i];
    const ask = relic.asks[Math.floor(roll() * relic.asks.length)];
    r.chest = { relic, ask, fresh: Boolean(missing[i]), state: 'shut' };
    const hides = shuffled(digRooms[i].props.filter((p) => BREAKABLES[p.name]), roll)[0];
    hides.note = { relic, ask };
  });
  visit = { childId: child.id, era, rooms, notes: [], hearts: HEARTS, most: HEARTS, get coins() { return coinsOf(child); }, set coins(n) { changeDig(child, { coins: Math.max(0, n) }); } };
  return id(toBoss ? 'boss' : 0);
}

// ---------- Floors (Scott, 27 Dec 2026) ----------
// A run goes down floor by floor until the child is out of hearts, like a mine. Each floor is 1 to 3
// joined rooms, new every time, with the way down hidden under something or carried by an enemy.
// Every tenth floor is the boss's. Relics and questions never stop anyone going down.
// Only the Tester has this so far; everyone else has the maze above until Scott has approved it.
export const usesFloors = (child) => isTester(child.id);
export const BOSS_EVERY = 10;
export const CHECKPOINT = 5; // reached once, a run may start here until the boss is beaten
export const WRONG_COINS = 3; // still in the chest after a wrong answer

export const checkpointOf = (child, era) => (digOf(child).check || {})[era] || 1;
export const deepestOf = (child, era) => (digOf(child).deepest || {})[era] || 0;

const pick = (list, roll) => list[Math.floor(roll() * list.length)];

// Rooms side by side, joined up: [{ x, y, doors: { n: index } }], the one climbed down into first.
export function planFloor(count, roll = Math.random) {
  const cells = [{ x: 0, y: 0, doors: {} }];
  while (cells.length < count) {
    const from = Math.floor(roll() * cells.length);
    const side = 'nesw'[Math.floor(roll() * 4)];
    const x = cells[from].x + STEPS[side][0];
    const y = cells[from].y + STEPS[side][1];
    if (cells.some((c) => c.x === x && c.y === y)) continue;
    cells.push({ x, y, doors: { [BACK[side]]: from } });
    cells[from].doors[side] = cells.length - 1;
  }
  return cells;
}

// How many enemies in a dig room on this floor.
const foesOn = (floor, roll) => {
  const [few, many] = floor < 3 ? [1, 2] : floor < 6 ? [2, 2] : floor < 10 ? [2, 3] : [3, 4];
  return few + Math.floor(roll() * (many - few + 1));
};

// Starts a run on this floor. Returns the id of its first room.
export function startRun(child, era, floor = 1, roll = Math.random) {
  visit = { childId: child.id, era, floors: true, floor, sinceChest: 0, rooms: {}, designs: [], notes: [], hearts: HEARTS, most: HEARTS, get coins() { return coinsOf(child); }, set coins(n) { changeDig(child, { coins: Math.max(0, n) }); } };
  return makeFloor(child, roll);
}
export function nextFloor(child, roll = Math.random) {
  if (!visit || visit.childId !== child.id) return null;
  visit.floor += 1;
  return makeFloor(child, roll);
}

function makeFloor(child, roll) {
  const { era, floor } = visit;
  const level = LEVELS[era];
  const name = `${level.name}, floor ${floor}`;
  const stamp = `${Date.now().toString(36)}-${floor}`;
  const id = (i) => `dig-${stamp}-${i}`;
  visit.rooms = {};
  noteFloor(child, era, floor);
  if (floor % BOSS_EVERY === 0) {
    visit.rooms[id('boss')] = { kind: 'boss', doors: {}, seen: false, boss: { hp: BOSS.hits }, ...buildRoom({ id: id('boss'), name, design: level.boss[0], doors: {}, kind: 'boss' }) };
    return id('boss');
  }
  // A relic chest on about every other floor, never on the first and never more than two floors apart.
  const chest = floor > 1 && roll() < [0.25, 0.5, 1][Math.min(2, visit.sinceChest)];
  visit.sinceChest = chest ? 0 : visit.sinceChest + 1;
  const safe = floor === 1 || floor === CHECKPOINT; // the way home stands in the first room
  const count = roll() < 0.25 && !chest && !safe ? 1 : roll() < 0.5 ? 2 : 3;
  const cells = planFloor(count, roll);
  const chestAt = chest ? 1 + Math.floor(roll() * (count - 1)) : -1;
  const rooms = cells.map((cell, i) => {
    const kind = i === chestAt ? 'chest' : i === 0 && safe ? 'start' : 'dig';
    const doors = Object.fromEntries(Object.entries(cell.doors).map(([side, j]) => [side, id(j)]));
    if (kind === 'dig' && !visit.designs.length) visit.designs = shuffled(level.designs, roll); // all 12 before any repeats
    const design = kind === 'dig' ? visit.designs.pop() : pick(level[kind], roll);
    const r = { at: { x: cell.x, y: cell.y }, kind, doors, seen: false, bonus: Math.floor(floor / 4),
      ...buildRoom({ id: id(i), name, design, doors, kind, flip: kind !== 'start' && roll() < 0.5, middle: i === 0 && kind !== 'start' }) };
    // Enemies, none of them close to where the child climbs down.
    const places = shuffled(r.open.filter((p) => i || Math.hypot(p.x - r.start.x, p.y - r.start.y) > 3), roll);
    const many = kind === 'dig' ? foesOn(floor, roll) : kind === 'chest' && floor > CHECKPOINT ? 1 : 0;
    const kinds = shuffled([...level.foes, ...level.foes], roll).slice(0, Math.min(many, places.length));
    r.foes = kinds.map((k, n) => ({ kind: k, x: places[n].x * 16 + 8, y: places[n].y * 16 + 8, hp: FOES[k].hits, quick: Math.min(1.4, 1 + (floor - 1) * 0.03) }));
    visit.rooms[r.id] = r;
    return r;
  });
  const breakable = (r) => r.props.filter((p) => BREAKABLES[p.name]);
  // The relic chest, with a note that answers its question on the same floor.
  if (chest) {
    const missing = level.relics.filter((r) => !hasRelic(child, r.id));
    const relic = pick(missing.length ? missing : level.relics, roll);
    const ask = pick(relic.asks, roll);
    rooms[chestAt].chest = { relic, ask, fresh: missing.length > 0, state: 'shut' };
    pick(rooms.filter((r) => r.kind !== 'chest').flatMap(breakable), roll).note = { relic, ask };
  }
  // The way down, away from the first room when there are others.
  const far = pick(count > 1 ? rooms.slice(1) : rooms, roll);
  const hides = breakable(far).filter((p) => !p.note);
  const holder = far.foes.length && (!hides.length || roll() < 0.35) ? pick(far.foes, roll) : pick(hides.length ? hides : breakable(far), roll);
  holder.way = true;
  far.way = { x: 0, y: 0, open: false };
  return rooms[0].id;
}

// Keeps the deepest floor reached, and the checkpoint.
function noteFloor(child, era, floor) {
  const dig = digOf(child);
  const more = {};
  if (floor > deepestOf(child, era)) more.deepest = { ...dig.deepest, [era]: floor };
  visit.checkpoint = floor === CHECKPOINT && checkpointOf(child, era) < CHECKPOINT; // reached just now
  if (visit.checkpoint) more.check = { ...dig.check, [era]: CHECKPOINT };
  if (Object.keys(more).length) { changeDig(child, more); sendDig(child); }
}

// The boss is beaten: the level starts again from floor 1 next time (Scott), and the hatch below opens.
export function pastBoss(child) {
  const { era } = visit;
  changeDig(child, { check: { ...digOf(child).check, [era]: 1 } });
  sendDig(child);
  Object.values(visit.rooms)[0].way = { x: 7 * 16, y: 9 * 16 + 8, open: true };
}

// The boss's room in this visit, with every heart back for the fight (Scott).
export function bossRoom(child) {
  if (!visit || visit.childId !== child.id) return null;
  return Object.values(visit.rooms).find((r) => r.kind === 'boss').id;
}
export const allRelics = (child, era) => relicsOf(era).every((r) => hasRelic(child, r.id));

export const visitRoom = (childId, id) => (visit && visit.childId === childId && visit.rooms[id]) || null;

// The visit going on (hearts, coins and every room), or null.
export const visitOf = (childId) => (visit && visit.childId === childId ? visit : null);

// Out of hearts: a tenth of the coins are lost (rounded down) and the visit is over. Returns how many.
export function endVisit(child) {
  const lost = Math.floor(coinsOf(child) / 10);
  changeDig(child, { coins: coinsOf(child) - lost });
  sendDig(child);
  visit = null;
  return lost;
}
