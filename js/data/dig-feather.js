// The golden feather that opens the hatch to the Old History Room (Scott, 27 Dec 2026). One is hidden
// in the school every day, in a different place for each child. The hatch stays open for the rest of
// that day and seals itself again at midnight. Kept with the rest of the dig (js/data/dig-save.js):
//   feather: the day it was found. hatch: the day the lid was opened with it.
//   fled: { day, n }, how many times it has moved that day, after a wrong answer.
//   sum: { day, n, a, b }, the times table asked when it is found (kept, so closing it is no way round).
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

// The Tester profile's is always in plain sight beside the hall pond, so testing is quick (Scott). It
// moves between these two.
const TESTER_PLACES = [{ room: 'atrium', x: 18, y: 16, ox: 0, oy: 0 }, { room: 'atrium', x: 23, y: 16, ox: 0, oy: 0 }];

const fledToday = (child) => { const { fled } = digOf(child); return fled && fled.day === localDay() ? fled.n : 0; };

// Where it is now for this child: { room, x, y, ox, oy }. Never the same place two days running, and
// never on the tile of something else hidden today. Each time it moves it goes to another room.
export function featherFor(child, day = localDay()) {
  const moves = fledToday(child);
  if (isTester(child.id)) return TESTER_PLACES[moves % 2];
  const all = Object.entries(FEATHER_PLACES).flatMap(([room, list]) => list.map(([x, y, ox, oy]) => ({ room, x, y, ox, oy })));
  const cheese = cheeseFor(day);
  const others = [{ room: cheese.room, ...cheese.place }, { room: 'trophy', ...coinFor(day) }, { room: 'atrium', ...lostFor(day).place }];
  // Days count on through a list shuffled for the child, so all 40 places come up before any repeats.
  const order = all.map((p, i) => [hash(`${child.id}|feather|${i}`), p]).sort((a, b) => a[0] - b[0]).map(([, p]) => p);
  const count = Math.round(Date.parse(`${day}T00:00:00Z`) / 86400000);
  const free = order.map((_, i) => order[(count + i * 7) % order.length])
    .filter((p) => !others.some((o) => o.room === p.room && o.x === p.x && o.y === p.y));
  let at = 0;
  for (let n = 0; n < moves; n++) {
    const { room } = free[at % free.length];
    do at += 1; while (free[at % free.length].room === room);
  }
  return free[at % free.length];
}

// The times table that frees it (Scott, 27 Dec 2026): from the tables for the child's year.
const YEAR_TABLES = { 2: [2, 5, 10], 3: [2, 3, 4, 5, 8, 10] };
const ALL_TABLES = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
export function featherSum(child) {
  const n = fledToday(child);
  const { sum } = digOf(child);
  if (sum && sum.day === localDay() && sum.n === n) return sum;
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const table = pick(YEAR_TABLES[Number(child.year_group)] || ALL_TABLES);
  const by = 2 + Math.floor(Math.random() * 11);
  const [a, b] = Math.random() < 0.5 ? [table, by] : [by, table];
  const fresh = { day: localDay(), n, a, b };
  changeDig(child, { sum: fresh });
  return fresh;
}
// A wrong answer: it goes to a new hiding place.
export function featherFlees(child) { changeDig(child, { fled: { day: localDay(), n: fledToday(child) + 1 } }); sendDig(child); }

export const featherFound = (child) => digOf(child).feather === localDay();
export const hatchOpen = (child) => digOf(child).hatch === localDay();
export function findFeather(child) { changeDig(child, { feather: localDay() }); sendDig(child); }
export function openHatch(child) { changeDig(child, { hatch: localDay() }); sendDig(child); }
