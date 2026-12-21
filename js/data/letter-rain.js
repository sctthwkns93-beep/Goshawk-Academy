// Saved goes of Letter Rain. Each go is a session (activity 'game_letters', subject 'plaza'), like the
// racer, so no extra table is needed. A finished go keeps its score, words spelled and slips.
import { readFinished, readTrouble, thisWeek } from './arcade.js';

export const LETTERS_ACTIVITY = 'game_letters';

// Finished goes for one or more children: [{ childId, score, at, stars }].
export function readGoes(childIds) {
  return readFinished(LETTERS_ACTIVITY, childIds, (d) => ({ score: Number(d.score) || 0 }));
}

// The highest scoring go in a list, or null.
export function bestGo(goes) {
  return goes.reduce((best, g) => (!best || g.score > best.score ? g : best), null);
}

// For the parent area: one child's scores, and the words they slipped on most lately.
export async function lettersSummary(childId) {
  const [goes, trouble] = await Promise.all([readGoes(childId), readTrouble(LETTERS_ACTIVITY, childId, (d) => d.slips)]);
  return { count: goes.length, best: bestGo(goes), weekBest: bestGo(thisWeek(goes)), trouble };
}
