// Saved goes of Lab Rush: sessions with activity 'game_lab', subject 'plaza' (js/data/arcade.js).
// A finished go keeps its score, how many were sorted, and the ones that went wrong.
import { readFinished, readTrouble, thisWeek } from './arcade.js';

export const LAB_ACTIVITY = 'game_lab';

// Finished goes for one or more children: [{ childId, score, at, stars }].
export function readLabGoes(childIds) {
  return readFinished(LAB_ACTIVITY, childIds, (d) => ({ score: Number(d.score) || 0 }));
}

// The highest scoring go in a list, or null.
export function bestLab(goes) {
  return goes.reduce((best, g) => (!best || g.score > best.score ? g : best), null);
}

// For the parent area: one child's scores, and the facts they slipped on most lately.
export async function labSummary(childId) {
  const [goes, trouble] = await Promise.all([readLabGoes(childId), readTrouble(LAB_ACTIVITY, childId, (d) => d.slips)]);
  return { count: goes.length, best: bestLab(goes), weekBest: bestLab(thisWeek(goes)), trouble };
}
