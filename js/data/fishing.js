// Saved progress for the fishing game: the school supplies a child has found.
// The sessions themselves (time, catches) go through saveActivity like every other game.
import { supabase } from '../supabase.js';

// A Map of supply id to the date it was found, for one child.
// If the table is not there yet (patch 003 not run) or the device is offline, the game
// still plays: it just starts with nothing found.
export async function getFishingFinds(childId) {
  try {
    const { data, error } = await supabase.from('fishing_finds').select('item_id, found_at').eq('child_id', childId);
    if (error) throw error;
    return new Map(data.map((r) => [r.item_id, r.found_at]));
  } catch {
    return new Map();
  }
}

// The fish book: for each kind of fish, the biggest length (cm) and how many have been landed.
// Worked out from the lengths saved with every fishing round (details.catches), so no extra table.
// Returns a Map of fish id to { cm, count }. Empty if offline: the game still plays.
export async function getFishRecords(childId) {
  const records = new Map();
  try {
    const { data, error } = await supabase.from('sessions').select('details')
      .eq('child_id', childId).eq('activity', 'game_fishing');
    if (error) throw error;
    for (const row of data) {
      for (const c of (row.details && row.details.catches) || []) noteCatch(records, c.id, c.cm);
    }
  } catch {
    // keep whatever was read
  }
  return records;
}

// Adds one landed fish to a records Map. Returns 'new' (first of its kind), 'record' (longest so far) or null.
export function noteCatch(records, id, cm) {
  const old = records.get(id);
  if (!old) { records.set(id, { cm, count: 1 }); return 'new'; }
  old.count += 1;
  if (cm > old.cm) { old.cm = cm; return 'record'; }
  return null;
}
