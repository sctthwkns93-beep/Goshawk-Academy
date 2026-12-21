// Saved goes of Letter Rain. Each go is a session (activity 'game_letters', subject 'plaza'), like the
// racer, so no extra table is needed. A finished go keeps its score, words spelled and slips.
import { supabase } from '../supabase.js';
import { allRows } from './rows.js';

export const LETTERS_ACTIVITY = 'game_letters';

// Finished goes for one or more children: [{ childId, score, at, stars }], including any still
// waiting on this device to be sent. Throws if the database cannot be read.
export async function readGoes(childIds) {
  const ids = [].concat(childIds);
  const rows = await allRows(() => supabase.from('sessions').select('id, child_id, started_at, details')
    .in('child_id', ids).eq('activity', LETTERS_ACTIVITY));
  const goes = new Map();
  const add = (id, childId, at, d) => {
    if (!goes.has(id)) goes.set(id, { childId, score: Number(d.score) || 0, at, stars: Number(d.stars) || 0 });
  };
  for (const r of rows) if (r.details && r.details.finished) add(r.id, r.child_id, r.started_at, r.details);
  for (const p of waiting()) if (ids.includes(p.childId) && p.finished) add(p.sessionId, p.childId, p.startedAt, p.details);
  return [...goes.values()];
}

function waiting() {
  try {
    return JSON.parse(localStorage.getItem('goshawk.outbox') || '[]').filter((p) => p.activity === LETTERS_ACTIVITY && p.details);
  } catch { return []; }
}

// The highest scoring go in a list, or null.
export function bestGo(goes) {
  return goes.reduce((best, g) => (!best || g.score > best.score ? g : best), null);
}
