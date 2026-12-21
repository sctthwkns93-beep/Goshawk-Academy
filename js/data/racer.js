// Saved races for the Times tables racer. Each race is a session (activity 'game_racer',
// subject 'plaza') saved like every other game, so no extra table is needed. A finished race
// keeps its time and its step times (details.splits) for the leaderboard and ghost runners.
import { readFinished, readTrouble, thisWeek } from './arcade.js';

export const RACER_ACTIVITY = 'game_racer';

// Finished races for one or more children: [{ childId, ms, splits, at, stars }].
export function readRaces(childIds) {
  return readFinished(RACER_ACTIVITY, childIds, (d) => (Number(d.time_ms) > 0 ? { ms: Number(d.time_ms), splits: d.splits || [] } : null));
}

// The fastest race in a list, or null.
export function bestRace(races) {
  return races.reduce((best, r) => (!best || r.ms < best.ms ? r : best), null);
}

// For the parent area: one child's times, and the facts they tripped on most lately.
export async function racerSummary(childId) {
  const [races, trouble] = await Promise.all([readRaces(childId), readTrouble(RACER_ACTIVITY, childId, (d) => d.missed)]);
  return {
    count: races.length, best: bestRace(races), weekBest: bestRace(thisWeek(races)),
    trouble: trouble.map((id) => id.replace('racer.q.', '').replace('x', ' × ')),
  };
}
