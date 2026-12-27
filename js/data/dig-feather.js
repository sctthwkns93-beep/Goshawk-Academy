// The golden feather that opens the hatch to the Old History Room (Scott, 27 Dec 2026). One is hidden
// in the school every day, in a different place for each child. The hatch stays open for the rest of
// that day and seals itself again at midnight. Kept with the rest of the dig (js/data/dig-save.js):
//   feather: the day it was found. hatch: the day the lid was opened with it.
//   looking: when the child first tried the sealed hatch that day, in milliseconds.
import { localDay } from './progress.js';
import { hash } from './ids.js';
import { changeDig, digOf, sendDig } from './dig-save.js';
import { isTester } from './rewards.js';
import { cheeseFor, coinFor, lostFor } from './daily.js';

// Each place is behind something, so only the top half of the feather shows: x and y are the floor
// tile, ox and oy nudge it by pixels. If that furniture moves, choose a new place for the feather.
// (The dorm has none, as every child furnishes it differently.)
export const FEATHER_PLACES = {
  atrium: [[16, 20, -5, 3], [11, 6, 3, 4], [23, 17, 0, 8], [27, 6, 3, 4], [33, 15, 5, 4], [34, 11, 2, 2], [20, 7, -2, 8], [29, 11, -2, 10]],
  sumerset: [[18, 12, -2, 6], [16, 3, -2, 4], [6, 11, 2, 2], [6, 5, 0, 6], [15, 8, -2, 6], [18, 3, 7, 2], [20, 4, 0, 10], [10, 5, 0, 6]],
  verbshire: [[13, 12, 7, 2], [11, 10, 2, 2], [7, 5, -2, 2], [5, 7, -2, 6], [3, 8, 7, 3], [3, 11, 2, 0], [22, 7, -2, 8], [19, 4, 0, 6]],
  fossil_falls: [[7, 13, -2, 4], [5, 11, 2, 2], [12, 14, 0, 2], [22, 6, 6, 11], [17, 5, 0, 8], [16, 11, 0, 4], [23, 9, 0, 0], [6, 8, -2, 6]],
  trophy: [[2, 4, -2, 2], [5, 5, -2, 8], [22, 9, -2, 10], [25, 22, 3, 0], [11, 19, 0, 8], [10, 13, -2, 8], [2, 17, -2, 10], [25, 4, 7, 2]],
};

// The Tester profile's is always in plain sight beside the hall pond, so testing is quick (Scott).
const TESTER_PLACE = { room: 'atrium', x: 18, y: 16, ox: 0, oy: 0 };
const CLUE_AFTER = 10 * 60 * 1000;

// Where today's is for this child: { room, x, y, ox, oy }. Never the same place two days running, and
// never on the tile of something else hidden today.
export function featherFor(childId, day = localDay()) {
  if (isTester(childId)) return TESTER_PLACE;
  const all = Object.entries(FEATHER_PLACES).flatMap(([room, list]) => list.map(([x, y, ox, oy]) => ({ room, x, y, ox, oy })));
  const cheese = cheeseFor(day);
  const others = [{ room: cheese.room, ...cheese.place }, { room: 'trophy', ...coinFor(day) }, { room: 'atrium', ...lostFor(day).place }];
  // Days count on through a list shuffled for the child, so all 40 places come up before any repeats.
  const order = all.map((p, i) => [hash(`${childId}|feather|${i}`), p]).sort((a, b) => a[0] - b[0]).map(([, p]) => p);
  const count = Math.round(Date.parse(`${day}T00:00:00Z`) / 86400000);
  for (let i = 0; i < order.length; i++) {
    const p = order[(count + i * 7) % order.length];
    if (!others.some((o) => o.room === p.room && o.x === p.x && o.y === p.y)) return p;
  }
  return order[count % order.length];
}

export const featherFound = (child) => digOf(child).feather === localDay();
export const hatchOpen = (child) => digOf(child).hatch === localDay();
export function findFeather(child) { changeDig(child, { feather: localDay() }); sendDig(child); }
export function openHatch(child) { changeDig(child, { hatch: localDay() }); sendDig(child); }

// Called each time the sealed hatch is tried. Ten minutes after the first try of the day it gives the
// room away, so nobody is locked out all day (Scott). Returns that room's id, or null.
export function featherClue(child) {
  const since = Number(digOf(child).looking) || 0;
  if (!since || localDay(new Date(since)) !== localDay()) { changeDig(child, { looking: Date.now() }); sendDig(child); return null; }
  return Date.now() - since >= CLUE_AFTER ? featherFor(child.id).room : null;
}
