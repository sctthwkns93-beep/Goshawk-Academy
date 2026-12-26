// Shared by every arcade game (app/arcade-design.md): reading saved goes, the family leaderboard
// and stars. Each game saves a go as a session under its own activity name, so a new game needs no
// database change. A go here is { childId, at, stars, ...the game's own score }.
// pickBest: the game's own function that returns the best go in a list, or null.
import { supabase } from '../supabase.js';
import { allRows } from './rows.js';
import { localDay } from './progress.js';
import { isTester } from './rewards.js';

// Finished goes of one game for one or more children, including any still waiting on this device to
// be sent. read(details, { questions, seconds }) turns what was saved into the game's own fields, or
// null to leave it out (questions: how many were answered, seconds: how long the go took).
// Throws if the database cannot be read.
export async function readFinished(activity, childIds, read) {
  const ids = [].concat(childIds);
  const rows = await allRows(() => supabase.from('sessions').select('id, child_id, started_at, details, questions, duration_seconds')
    .in('child_id', ids).eq('activity', activity));
  const goes = new Map();
  const add = (id, childId, at, details, extra) => {
    const own = goes.has(id) ? null : read(details || {}, extra);
    if (own) goes.set(id, { id, childId, at, stars: Number((details || {}).stars) || 0, ...own });
  };
  for (const r of rows) if (r.details && r.details.finished) add(r.id, r.child_id, r.started_at, r.details, { questions: r.questions, seconds: r.duration_seconds });
  for (const p of waiting(activity)) if (ids.includes(p.childId) && p.finished) add(p.sessionId, p.childId, p.startedAt, p.details, { questions: (p.results || []).length, seconds: p.durationSeconds || 0 });
  return [...goes.values()];
}

function waiting(activity) {
  try {
    return JSON.parse(localStorage.getItem('goshawk.outbox') || '[]').filter((p) => p.activity === activity && p.details);
  } catch { return []; }
}

// The start of this week: Monday 00:00 on this device. The weekly board resets then.
export function weekStart(now = new Date()) {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
}

export const thisWeek = (goes, now = new Date()) => goes.filter((g) => new Date(g.at) >= weekStart(now));

// One row per child, best first, children with no go at the end: [{ child, go }] (go null if none).
export function leaderboard(children, goes, pickBest) {
  // The tester profile is never on a leaderboard (Scott, 26 Dec 2026).
  const rows = children.filter((c) => !isTester(c.id)).map((child) => ({ child, go: pickBest(goes.filter((g) => g.childId === child.id)) }));
  return rows.sort((a, b) => {
    if (!a.go || !b.go) return (a.go ? 0 : 1) - (b.go ? 0 : 1);
    const aWins = pickBest([a.go, b.go]) === a.go;
    const bWins = pickBest([b.go, a.go]) === b.go;
    return aWins === bWins ? 0 : aWins ? -1 : 1; // both "win" when they are level
  });
}

// Stars for a finished go (Scott, 21 Dec 2026): 1 for finishing, 2 for a new personal best, 3 for
// the best in the family this week. Each game has its own cap of this many a day.
export const ARCADE_STARS_A_DAY = 3;
// earnedToday null: saved goes could not be read (connection dropped), so the cap cannot be checked
// and a go earns 1 star (Scott, 26 Dec 2026).
export function arcadeStars({ isNew, topWeek, earnedToday }) {
  if (earnedToday === null) return 1;
  const stars = topWeek ? 3 : isNew ? 2 : 1;
  return Math.max(0, Math.min(stars, ARCADE_STARS_A_DAY - earnedToday));
}

// Stars one child has already earned today from the goes given (one game's).
export function starsToday(goes, childId, now = new Date()) {
  const today = localDay(now);
  return goes.filter((g) => g.childId === childId && localDay(new Date(g.at)) === today).reduce((n, g) => n + g.stars, 0);
}

// For the parent area: what one child got wrong most often in their last TROUBLE_GOES goes of a
// game, most often first (goes stopped early count, so nothing they struggled with is lost).
export const TROUBLE_GOES = 10;
export async function readTrouble(activity, childId, listOf) {
  const rows = await allRows(() => supabase.from('sessions').select('id, started_at, details').eq('child_id', childId).eq('activity', activity));
  const counts = new Map();
  rows.sort((a, b) => new Date(b.started_at) - new Date(a.started_at)).slice(0, TROUBLE_GOES)
    .forEach((r) => (listOf(r.details || {}) || []).forEach((x) => counts.set(x, (counts.get(x) || 0) + 1)));
  return [...counts].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([x]) => x);
}
