// Saved races for the Times tables racer. Each race is a session (activity 'game_racer',
// subject 'plaza') saved like every other game, so no extra table is needed. A finished race
// keeps its time and its step times (details.splits) for the leaderboard and ghost runners.
import { supabase } from '../supabase.js';
import { allRows } from './rows.js';
import { pendingCount } from './outbox.js';
import { localDay } from './progress.js';

export const RACER_ACTIVITY = 'game_racer';

// Finished races for one or more children: [{ childId, ms, splits, at, stars }]. Includes races still
// waiting on this device to be sent. Throws if the database cannot be read.
export async function readRaces(childIds) {
  const ids = [].concat(childIds);
  const rows = await allRows(() => supabase.from('sessions').select('id, child_id, started_at, details')
    .in('child_id', ids).eq('activity', RACER_ACTIVITY));
  const races = new Map();
  for (const r of rows) {
    const d = r.details || {};
    if (d.finished && Number(d.time_ms) > 0) races.set(r.id, { childId: r.child_id, ms: Number(d.time_ms), splits: d.splits || [], at: r.started_at, stars: Number(d.stars) || 0 });
  }
  for (const p of waiting()) {
    if (ids.includes(p.childId) && p.finished && !races.has(p.sessionId)) {
      races.set(p.sessionId, { childId: p.childId, ms: Number(p.details.time_ms), splits: p.details.splits || [], at: p.startedAt, stars: Number(p.details.stars) || 0 });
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

// The start of this week: Monday 00:00 on this device. The weekly board resets then.
export function weekStart(now = new Date()) {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
}

export const thisWeek = (races, now = new Date()) => races.filter((r) => new Date(r.at) >= weekStart(now));

// The family leaderboard: one row per child, fastest first, children with no race at the end.
// [{ child, race }] where race is that child's best (null if none).
export function leaderboard(children, races) {
  const rows = children.map((child) => ({ child, race: bestRace(races.filter((r) => r.childId === child.id)) }));
  return rows.sort((a, b) => (a.race ? a.race.ms : Infinity) - (b.race ? b.race.ms : Infinity));
}

// Stars for a finished race (Scott, 21 Dec 2026): 1 for finishing, 2 for a new personal best,
// 3 for the fastest time in the family this week. At most RACE_STARS_A_DAY a day from racing.
export const RACE_STARS_A_DAY = 3;
export function raceStars({ ms, myBest, weekBest, earnedToday }) {
  let stars = 1;
  if (!myBest || ms < myBest.ms) stars = 2;
  if (!weekBest || ms < weekBest.ms) stars = 3;
  return Math.max(0, Math.min(stars, RACE_STARS_A_DAY - earnedToday));
}

// Stars already earned from racing today by one child.
export function starsToday(races, childId, now = new Date()) {
  const today = localDay(now);
  return races.filter((r) => r.childId === childId && localDay(new Date(r.at)) === today).reduce((n, r) => n + r.stars, 0);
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
