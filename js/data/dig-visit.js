// One run in an era of the Time Machine: new floors every time (project doc
// app/time-dig-levels.md). It lasts until the child goes to an era again or closes the app.
import { VICTORIANS } from '../world/maps/victorians.js';
import { TUDORS } from '../world/maps/tudors.js';
import { VIKINGS } from '../world/maps/vikings.js';
import { SAXONS } from '../world/maps/saxons.js';
import { ROMANS } from '../world/maps/romans.js';
import { GREEKS } from '../world/maps/greeks.js';
import { EGYPT } from '../world/maps/egypt.js';
import { STONE_AGE } from '../world/maps/stone-age.js';
import { ICE_AGE } from '../world/maps/ice-age.js';
import { DINOSAURS } from '../world/maps/dinosaurs.js';
import { buildRoom } from '../world/maps/dig-rooms.js';
import { BOSSES } from '../world/dig-bosses.js';
import { FOES, BREAKABLES } from '../world/dig-play.js';
import { VICTORIAN_RELICS } from '../content/dig-victorians.js';
import { TUDOR_RELICS } from '../content/dig-tudors.js';
import { VIKING_RELICS } from '../content/dig-vikings.js';
import { SAXON_RELICS } from '../content/dig-saxons.js';
import { ROMAN_RELICS } from '../content/dig-romans.js';
import { GREEK_RELICS } from '../content/dig-greeks.js';
import { EGYPT_RELICS } from '../content/dig-egypt.js';
import { STONE_AGE_RELICS } from '../content/dig-stone-age.js';
import { ICE_AGE_RELICS } from '../content/dig-ice-age.js';
import { DINOSAURS_RELICS } from '../content/dig-dinosaurs.js';
import { BUN_LIVES, hasBun, hasLid } from '../content/dig-weapons.js';
import { bossBeaten, changeDig, coinsOf, digOf, dropCoins, hasRelic, sendDig } from './dig-save.js';

const LEVELS = {
  victorians: { ...VICTORIANS, relics: VICTORIAN_RELICS },
  tudors: { ...TUDORS, relics: TUDOR_RELICS },
  vikings: { ...VIKINGS, relics: VIKING_RELICS },
  saxons: { ...SAXONS, relics: SAXON_RELICS },
  romans: { ...ROMANS, relics: ROMAN_RELICS },
  greeks: { ...GREEKS, relics: GREEK_RELICS },
  egypt: { ...EGYPT, relics: EGYPT_RELICS },
  stone_age: { ...STONE_AGE, relics: STONE_AGE_RELICS },
  ice_age: { ...ICE_AGE, relics: ICE_AGE_RELICS },
  dinosaurs: { ...DINOSAURS, relics: DINOSAURS_RELICS },
};
export const relicsOf = (era) => LEVELS[era].relics;
const STEPS = { n: [0, -1], e: [1, 0], s: [0, 1], w: [-1, 0] };
const BACK = { n: 's', e: 'w', s: 'n', w: 'e' };

const HEARTS = 5;

let visit = null; // { childId, era, rooms: { id: room }, hearts, most, coins }

function shuffled(list, roll) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(roll() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// ---------- Floors (Scott, 27 Dec 2026) ----------
// A run goes down floor by floor until the child is out of hearts, like a mine. Each floor is 1 to 3
// joined rooms, new every time, with the way down hidden under something or carried by an enemy.
// Every tenth floor is the boss's. Relics and questions never stop anyone going down.
export const BOSS_EVERY = 10;
export const CHECKPOINT = 5; // reached once, a run may start here until the boss is beaten
export const WRONG_COINS = 3; // still in the chest after a wrong answer
export const BONUS_COINS = 15; // for the question after a boss

// The question after a boss: about a relic the child has found in that era, or any of them if none yet.
export function bonusQuestion(child, era, roll = Math.random) {
  const all = LEVELS[era].relics;
  const found = all.filter((r) => hasRelic(child, r.id));
  const relic = pick(found.length ? found : all, roll);
  return { relic, ask: pick(relic.asks, roll) };
}

// The museum's quiz on an era: ten different questions, spread over as many of its relics as there are.
export const QUIZ_LENGTH = 10;
export function quizQuestions(era, roll = Math.random) {
  const piles = shuffled(LEVELS[era].relics, roll).map((relic) => shuffled(relic.asks, roll).map((ask) => ({ relic, ask })));
  const deep = Math.max(...piles.map((p) => p.length));
  const inTurn = Array.from({ length: deep }, (_, n) => piles.map((p) => p[n]).filter(Boolean)).flat();
  return shuffled(inTurn.slice(0, QUIZ_LENGTH), roll);
}

// (gates: a child who had opened the old maze's boss gate starts with the checkpoint.)
// Floor 10 is one too: a child who has met the boss can go straight back to it until it is beaten (Scott,
// 28 Dec 2026). That is worked out from the deepest floor, so it counts for anyone who met it before.
export const checkpointOf = (child, era) => (deepestOf(child, era) >= BOSS_EVERY && !bossBeaten(child, era) ? BOSS_EVERY : lowerCheck(child, era));
const lowerCheck = (child, era) => (digOf(child).check || {})[era] || ((digOf(child).gates || {})[era] ? CHECKPOINT : 1);
export const deepestOf = (child, era) => (digOf(child).deepest || {})[era] || 0;

const pick = (list, roll) => list[Math.floor(roll() * list.length)];

// Rooms side by side, joined up: [{ x, y, doors: { n: index } }], the one climbed down into first.
function planFloor(count, roll = Math.random) {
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
  // From the shop: a currant bun is one more life to begin with, and a dustbin lid takes the first hit.
  // Neither works on a boss, so a bun is not used up by going straight to one.
  const dig = digOf(child);
  const bun = hasBun(dig) && floor % BOSS_EVERY !== 0;
  if (bun) { changeDig(child, { bun: false }); sendDig(child); }
  visit = { childId: child.id, era, floor, sinceChest: 0, rooms: {}, designs: [], notes: [], hearts: HEARTS + (bun ? BUN_LIVES : 0), bun, lid: hasLid(dig), most: HEARTS, limit: HEARTS + 1, get coins() { return coinsOf(child); }, set coins(n) { changeDig(child, { coins: Math.max(0, n) }); } };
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
    visit.rooms[id('boss')] = { kind: 'boss', doors: {}, seen: false, boss: { era, hp: BOSSES[era].hits, hits: BOSSES[era].hits }, ...buildRoom({ id: id('boss'), name, design: level.boss[0], doors: {}, kind: 'boss' }) };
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
    if (kind === 'dig' && !visit.designs.length) visit.designs = shuffled(level.designs, roll); // all of them before any repeats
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

// The boss is beaten: the level starts again from floor 1 next time (Scott).
export function pastBoss(child) {
  const { era } = visit;
  changeDig(child, { check: { ...digOf(child).check, [era]: 1 } });
  sendDig(child);
}
// And the hatch in the boss's room opens, to go on deeper.
export function openBelow() { Object.values(visit.rooms)[0].way = { x: 7 * 16, y: 9 * 16 + 8, open: true }; }

export const visitRoom = (childId, id) => (visit && visit.childId === childId && visit.rooms[id]) || null;

// The visit going on (hearts, coins and every room), or null.
export const visitOf = (childId) => (visit && visit.childId === childId ? visit : null);

// Out of hearts: a tenth of the coins are lost (rounded down) and the visit is over. Returns how many.
export function endVisit(child) {
  const lost = dropCoins(child);
  visit = null;
  return lost;
}
