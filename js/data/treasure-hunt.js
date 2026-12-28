// Finding the lost treasures (app/album-design.md, Part D). The first pass of a lesson sometimes
// makes a treasure for that subject sparkle somewhere in the school, where it waits to be found.
//
// Nothing extra is saved while a treasure waits: it is worked out from the lessons a child has
// passed (badges_earned) and the treasures already found (fishing_finds), so every device agrees
// and a treasure can never be lost. The chance is a steady number made from the child and the
// lesson, so opening the app again never changes the result.
import { supabase } from '../supabase.js';
import { TREASURE_HUNT } from '../balance.js';
import { TREASURES, foundIn } from '../content/treasures.js';
import { hash } from './ids.js';
import { localDay } from './progress.js';
import { readFinds, saveTreasure } from './fishing.js';
import { CHEESE_PLACES, cheeseFor, coinFor, lostFor } from './daily.js';

const SUBJECTS = ['maths', 'english', 'science'];
const roll = (text) => hash(text) / 4294967296; // 0 up to 1, always the same for the same text

// A swapped treasure keeps the old one's turn and hiding place, so nothing else a child has won changes.
const luckId = (t) => (t.old ? t.old.id : t.id);

// A subject's treasures in the order this child will find them.
function orderFor(childId, subject) {
  return TREASURES.filter((t) => t.subject === subject)
    .map((t) => [hash(`${childId}|treasure-order|${luckId(t)}`), t])
    .sort((a, b) => a[0] - b[0]).map(([, t]) => t);
}

// Every treasure earned so far, oldest first: [{ treasure, passId, at }].
// passes: rows of { badge_id, earned_at } for the lessons passed.
export function treasuresEarned(childId, passes) {
  const out = [];
  for (const subject of SUBJECTS) {
    const order = orderFor(childId, subject);
    const rows = passes.filter((p) => p.badge_id.startsWith(`lesson.${subject}.`))
      .sort((a, b) => (Date.parse(a.earned_at) - Date.parse(b.earned_at)) || (a.badge_id < b.badge_id ? -1 : 1));
    let without = 0; // passes in a row that brought nothing
    for (const row of rows) {
      if (!order.length) break;
      without += 1;
      if (without < TREASURE_HUNT.sureBy && roll(`${childId}|treasure|${row.badge_id}`) >= TREASURE_HUNT.chance) continue;
      without = 0;
      out.push({ treasure: order.shift(), passId: row.badge_id, at: row.earned_at });
    }
  }
  return out.sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
}

// The treasures earned but not picked up yet, oldest first. Throws when offline.
export async function treasuresWaiting(childId) {
  const [passes, finds] = await Promise.all([
    supabase.from('badges_earned').select('badge_id, earned_at').eq('child_id', childId).like('badge_id', 'lesson.%'),
    readFinds(childId),
  ]);
  if (passes.error) throw passes.error;
  return treasuresEarned(childId, passes.data).filter((e) => !foundIn(e.treasure, finds.treasures));
}

// Where a treasure is hiding: { room, place }. It uses the cheese string's checked places, and
// steps along if today's cheese, coin or lost property is on the same tile.
export function treasurePlace(childId, treasure, day = localDay()) {
  const rooms = Object.keys(CHEESE_PLACES);
  const n = hash(`${childId}|treasure-place|${luckId(treasure)}`);
  const room = rooms[n % rooms.length];
  const cheese = cheeseFor(day);
  const taken = [];
  if (cheese.room === room) taken.push(cheese.place);
  if (room === 'trophy') taken.push(coinFor(day));
  if (room === 'atrium') taken.push(lostFor(day).place);
  const list = CHEESE_PLACES[room];
  const first = Math.floor(n / rooms.length) % list.length;
  for (let i = 0; i < list.length; i += 1) {
    const place = list[(first + i) % list.length];
    if (!taken.some((t) => t.x === place.x && t.y === place.y)) return { room, place };
  }
  return { room, place: list[first] };
}

// Pick a treasure up: it goes in the album. Needs a connection.
export const collectTreasure = (childId, treasure) => saveTreasure(childId, treasure.id);
