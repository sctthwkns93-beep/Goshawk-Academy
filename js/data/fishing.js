// Saved progress for the fishing game: the school supplies a child has found.
// The sessions themselves (time, catches) go through saveActivity like every other game.
import { supabase } from '../supabase.js';
import { allRows } from './rows.js';

// The same table also holds the album's lost treasures, saved with 'treasure_' in front of the id.
const TREASURE = 'treasure_';

// Everything a child has found: { supplies, treasures }, each a Map of id to the date found.
// Throws if it cannot be read.
export async function readFinds(childId) {
  const { data, error } = await supabase.from('fishing_finds').select('item_id, found_at').eq('child_id', childId);
  if (error) throw error;
  const supplies = new Map();
  const treasures = new Map();
  for (const r of data) {
    if (r.item_id.startsWith(TREASURE)) treasures.set(r.item_id.slice(TREASURE.length), r.found_at);
    else supplies.set(r.item_id, r.found_at);
  }
  return { supplies, treasures };
}

// Save a lost treasure (js/data/treasure-hunt.js). Safe to repeat.
export async function saveTreasure(childId, id) {
  const { error } = await supabase.from('fishing_finds').upsert(
    { child_id: childId, item_id: TREASURE + id, found_at: new Date().toISOString() },
    { onConflict: 'child_id,item_id', ignoreDuplicates: true });
  if (error) throw error;
}

// Just the school supplies, for the fishing game. If the table is not there yet (patch 003 not run)
// or the device is offline, the game still plays: it just starts with nothing found.
export async function getFishingFinds(childId) {
  try { return (await readFinds(childId)).supplies; } catch { return new Map(); }
}

// The album's fish page: for each kind of fish, the biggest length (cm) and how many have been caught.
// Worked out from the lengths saved with every fishing round (details.catches), so no extra table.
// Returns a Map of fish id to { cm, count }. Throws if it cannot be read.
export async function readFishRecords(childId) {
  const data = await allRows(() => supabase.from('sessions').select('details')
    .eq('child_id', childId).eq('activity', 'game_fishing'));
  const records = new Map();
  for (const row of data) {
    for (const c of (row.details && row.details.catches) || []) noteCatch(records, c.id, c.cm);
  }
  return records;
}

// Adds one caught fish to a records Map. Returns 'new' (first of its kind), 'record' (longest so far) or null.
export function noteCatch(records, id, cm) {
  const old = records.get(id);
  if (!old) { records.set(id, { cm, count: 1 }); return 'new'; }
  old.count += 1;
  if (cm > old.cm) { old.cm = cm; return 'record'; }
  return null;
}
