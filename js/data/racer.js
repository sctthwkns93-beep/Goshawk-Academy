// Saved races for the Times tables racer. Each race is a session (activity 'game_racer',
// subject 'plaza') saved like every other game, so no extra table is needed. A finished race
// keeps its time and its step times (details.splits) for the leaderboard and ghost runners.
import { supabase } from '../supabase.js';
import { allRows } from './rows.js';
import { pendingCount } from './outbox.js';

export const RACER_ACTIVITY = 'game_racer';

// Finished races for one or more children: [{ childId, ms, splits, at }]. Includes races still
// waiting on this device to be sent. Throws if the database cannot be read.
export async function readRaces(childIds) {
  const ids = [].concat(childIds);
  const rows = await allRows(() => supabase.from('sessions').select('id, child_id, started_at, details')
    .in('child_id', ids).eq('activity', RACER_ACTIVITY));
  const races = new Map();
  for (const r of rows) {
    const d = r.details || {};
    if (d.finished && Number(d.time_ms) > 0) races.set(r.id, { childId: r.child_id, ms: Number(d.time_ms), splits: d.splits || [], at: r.started_at });
  }
  for (const p of waiting()) {
    if (ids.includes(p.childId) && p.finished && !races.has(p.sessionId)) {
      races.set(p.sessionId, { childId: p.childId, ms: Number(p.details.time_ms), splits: p.details.splits || [], at: p.startedAt });
    }
  }
  return [...races.values()];
}

// Races kept on this device that have not been sent yet.
function waiting() {
  if (!pendingCount()) return [];
  try {
    return JSON.parse(localStorage.getItem('goshawk.outbox') || '[]').filter((p) => p.activity === RACER_ACTIVITY && p.details);
  } catch { return []; }
}

// The fastest race in a list, or null.
export function bestRace(races) {
  return races.reduce((best, r) => (!best || r.ms < best.ms ? r : best), null);
}
