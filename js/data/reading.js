// Reading: the best finished score for each passage, for the passage list.
import { supabase } from '../supabase.js';

const WAIT_MS = 4000;

// Map of passage ID to best number right. null if it cannot be loaded quickly (offline).
export async function getReadingBests(childId) {
  let timer;
  try {
    const query = supabase.from('sessions').select('passage:details->>passage, correct')
      .eq('child_id', childId).eq('activity', 'english_reading').eq('details->>finished', 'true')
      .then(({ data, error }) => {
        if (error) throw error;
        const best = new Map();
        data.forEach((r) => { if (r.passage) best.set(r.passage, Math.max(best.get(r.passage) || 0, r.correct)); });
        return best;
      });
    return await Promise.race([query, new Promise((resolve) => { timer = setTimeout(() => resolve(null), WAIT_MS); })]);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
