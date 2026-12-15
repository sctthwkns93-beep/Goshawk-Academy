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
