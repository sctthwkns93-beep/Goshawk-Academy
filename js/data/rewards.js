// Rewards data: badges now, stars and streaks from Phase 7.
import { supabase } from '../supabase.js';

// Returns a Map of badge id to the date it was earned.
export async function getEarnedBadges(childId) {
  const { data, error } = await supabase.from('badges_earned').select('badge_id, earned_at').eq('child_id', childId);
  if (error) throw error;
  return new Map(data.map((row) => [row.badge_id, row.earned_at]));
}
