// Sort it ticks: units where this child has had a perfect round (10 out of 10).
import { supabase } from '../supabase.js';
import { SORT_ROUND } from '../content/science/sort.js';

// Returns a Set of sort topic IDs (science.sort.y4.states and so on), or null if it cannot be
// loaded (for example offline), so the list still shows without ticks.
export async function getSortTicks(childId) {
  try {
    const { data, error } = await supabase.from('sessions').select('topic_id')
      .eq('child_id', childId).eq('activity', 'science_sort').eq('details->>finished', 'true')
      .gte('correct', SORT_ROUND);
    if (error) throw error;
    return new Set(data.map((r) => r.topic_id));
  } catch {
    return null;
  }
}
