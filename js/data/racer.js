// Saved races for the Times tables racer. Each race is a session (activity 'game_racer',
// subject 'plaza') saved like every other game, so no extra table is needed. A finished race
// keeps its time and its step times (details.splits) for the leaderboard and ghost runners.
import { supabase } from '../supabase.js';
import { allRows } from './rows.js';
import { readFinished, thisWeek } from './arcade.js';

export const RACER_ACTIVITY = 'game_racer';

// Finished races for one or more children: [{ childId, ms, splits, at, stars }].
export function readRaces(childIds) {
  return readFinished(RACER_ACTIVITY, childIds, (d) => (Number(d.time_ms) > 0 ? { ms: Number(d.time_ms), splits: d.splits || [] } : null));
}

// The fastest race in a list, or null.
export function bestRace(races) {
  return races.reduce((best, r) => (!best || r.ms < best.ms ? r : best), null);
}

// For the parent area: one child's times, and the facts they tripped on most in their last
// TROUBLE_RACES races (stopped races count, so nothing they struggled with is lost).
export const TROUBLE_RACES = 10;
export async function racerSummary(childId) {
  const [races, rows] = await Promise.all([
    readRaces(childId),
    allRows(() => supabase.from('sessions').select('id, started_at, details').eq('child_id', childId).eq('activity', RACER_ACTIVITY)),
  ]);
  const counts = new Map();
  rows.sort((a, b) => new Date(b.started_at) - new Date(a.started_at)).slice(0, TROUBLE_RACES)
    .forEach((r) => ((r.details && r.details.missed) || []).forEach((id) => counts.set(id, (counts.get(id) || 0) + 1)));
  const trouble = [...counts].sort((a, b) => b[1] - a[1]).slice(0, 8)
    .map(([id]) => id.replace('racer.q.', '').replace('x', ' × '));
  return { count: races.length, best: bestRace(races), weekBest: bestRace(thisWeek(races)), trouble };
}
