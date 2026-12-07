// Reading and saving what each child owns and wears.
import { supabase } from '../supabase.js';
import { ITEMS } from './items.js';

// Ids of every item the child can wear: items bought in the shop plus free items.
export async function getOwnedItemIds(childId) {
  const { data, error } = await supabase.from('owned_items').select('item_id').eq('child_id', childId);
  if (error) throw error;
  const ids = new Set(data.map((row) => row.item_id));
  ITEMS.filter((item) => item.free).forEach((item) => ids.add(item.id));
  return ids;
}

export async function saveAvatar(childId, avatar) {
  const { error } = await supabase.from('child_profiles').update({ avatar }).eq('id', childId);
  if (error) throw error;
}
