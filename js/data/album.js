// The collection album's data (app/album-design.md): what a child has found, which pages are
// finished, and the one-off star bonus for each finished page. Amounts are in js/balance.js.
import { supabase } from '../supabase.js';
import { ALBUM_STARS } from '../balance.js';
import { FISH, SUPPLIES } from '../content/fishing-art.js';
import { TREASURES, foundIn } from '../content/treasures.js';
import { readFinds, readFishRecords } from './fishing.js';
import { dormOf, petsOf, PETS } from './dorm.js';
import { addStarsLocally } from './rewards.js';
import { fixedId } from './ids.js';

// The rare koi are a bonus: the Fish page can be finished without them.
const FISH_NEEDED = FISH.filter((f) => !f.rare).map((f) => f.id);

// What counts towards each page, as [ids needed, collection holding them].
const NEEDED = {
  fish: FISH_NEEDED,
  more_fish: FISH_NEEDED,
  supplies: SUPPLIES.map((s) => s.id),
  pets: PETS.map((p) => p.kind),
  treasures: TREASURES.map((t) => t.id),
};
// The Fish page has two prizes (Scott merged its two tabs, 26 Dec 2026): 'fish' for any six kinds, and
// 'more_fish' for every kind. Every other page has one prize, for finding everything.
export const FIRST_FISH = 6;
const GOAL = { fish: FIRST_FISH };
export const PAGE_IDS = Object.keys(NEEDED); // the prizes, each with its own lamp on the cabinet

// Everything in the album: Maps of id to its details. Throws when it cannot be checked (offline),
// so a full album is never shown as an empty one.
// records and found: this visit's fishing, which may not have been saved yet (js/screens/fishing.js).
export async function loadAlbum(child, { records = null, found = null } = {}) {
  const [finds, fish] = await Promise.all([readFinds(child.id), records || readFishRecords(child.id)]);
  const supplies = new Map(finds.supplies);
  for (const id of found || []) if (!supplies.has(id)) supplies.set(id, new Date().toISOString());
  return { fish, more_fish: fish, supplies, pets: new Map(Object.entries(petsOf(dormOf(child)))), treasures: finds.treasures };
}

// How many of a page's things have been found, out of how many.
export function pageCount(data, page) {
  const need = NEEDED[page];
  const have = page === 'treasures' ? TREASURES.filter((t) => foundIn(t, data.treasures)).length : need.filter((id) => data[page].has(id)).length;
  return { have, total: need.length, full: have >= (GOAL[page] || need.length) };
}

// Pays the star bonus for every finished page not paid yet (of the prizes asked for). The fixed id means a page can never
// be paid twice, even from two devices. Returns { paid: pages paid just now, waiting: finished
// pages that could not be paid (offline: they are paid the next time the album is opened) }.
export async function payFullPages(childId, data, prizes = PAGE_IDS) {
  const full = prizes.filter((p) => pageCount(data, p).full);
  if (!full.length) return { paid: [], waiting: [] };
  const refOf = (page) => `album:${page}`;
  let had;
  try {
    const { data: rows, error } = await supabase.from('star_transactions').select('ref').eq('child_id', childId).in('ref', full.map(refOf));
    if (error) throw error;
    had = new Set(rows.map((r) => r.ref));
  } catch { return { paid: [], waiting: full }; }
  const paid = [];
  const waiting = [];
  for (const page of full.filter((p) => !had.has(refOf(p)))) {
    const { error } = await supabase.from('star_transactions').upsert(
      { id: fixedId(`${childId}|${refOf(page)}`), child_id: childId, amount: ALBUM_STARS[page], reason: 'bonus', ref: refOf(page) },
      { onConflict: 'id', ignoreDuplicates: true });
    if (error) { waiting.push(page); continue; }
    addStarsLocally(childId, ALBUM_STARS[page]);
    paid.push(page);
  }
  return { paid, waiting };
}
