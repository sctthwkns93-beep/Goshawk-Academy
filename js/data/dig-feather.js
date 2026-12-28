// The golden hourglass that opens the hatch to the Old History Room (Scott, 28 Dec 2026). It was a golden
// feather for its first day, so the code and what is saved still say feather: keep those names, as they are
// in the children's saved data. (Bosses still drop a real golden feather, js/world/dig-play.js.) One is hidden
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

// Each place is behind something, so only the top half of the hourglass shows: x and y are the floor
// tile, ox and oy nudge it by pixels. If that furniture moves, choose a new place for the hourglass.
// (The dorm has none, as every child furnishes it differently.)
export const FEATHER_PLACES = {
  atrium: [[16, 20, -5, 4], [11, 6, 3, 1], [23, 17, 0, 5], [27, 6, 3, 1], [33, 15, 5, 4], [34, 11, 2, -1], [20, 7, 5, 8], [29, 11, -2, 7]],
  sumerset: [[18, 12, -2, 3], [16, 3, -2, 1], [6, 11, 2, -1], [6, 5, 0, 3], [15, 8, -2, 3], [18, 3, 7, -1], [20, 4, 0, 7], [10, 5, 0, 3]],
  verbshire: [[13, 12, 7, -1], [11, 10, 2, -1], [7, 5, -2, -1], [5, 7, -2, 3], [3, 8, 7, 0], [3, 11, 3, -6], [22, 7, -2, 5], [19, 4, 0, 3]],
  fossil_falls: [[7, 13, -2, 1], [5, 11, 2, -1], [12, 14, 0, -1], [22, 6, 6, 8], [17, 5, 0, 5], [16, 11, 0, 1], [23, 9, 0, -3], [6, 8, -2, 3]],
  trophy: [[2, 4, -2, -1], [5, 5, -2, 5], [22, 9, -2, 7], [25, 22, 3, 0], [11, 19, -7, -2], [10, 13, -2, 5], [2, 17, -2, 7], [25, 4, 7, -1]],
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
  return hidingPlace(child, 'feather', moves, day);
}

// The same for the golden compass (js/data/compass.js). salt: a word that shuffles the places its own way.
// notIn: a room to keep out of.
export function hidingPlace(child, salt, moves, day, notIn = null) {
  const all = Object.entries(FEATHER_PLACES).flatMap(([room, list]) => list.map(([x, y, ox, oy]) => ({ room, x, y, ox, oy })));
  const cheese = cheeseFor(day);
  const others = [{ room: cheese.room, ...cheese.place }, { room: 'trophy', ...coinFor(day) }, { room: 'atrium', ...lostFor(day).place }];
  // Days count on through a list shuffled for the child, so all 40 places come up before any repeats.
  const order = all.map((p, i) => [hash(`${child.id}|${salt}|${i}`), p]).sort((a, b) => a[0] - b[0]).map(([, p]) => p);
  const count = Math.round(Date.parse(`${day}T00:00:00Z`) / 86400000);
  const free = order.map((_, i) => order[(count + i * 7) % order.length])
    .filter((p) => p.room !== notIn && !others.some((o) => o.room === p.room && o.x === p.x && o.y === p.y));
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
