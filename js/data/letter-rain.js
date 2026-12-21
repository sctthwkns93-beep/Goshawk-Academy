// Saved goes of Letter Rain. Each go is a session (activity 'game_letters', subject 'plaza'), like the
// racer, so no extra table is needed. A finished go keeps its score, words spelled and slips.
import { readFinished } from './arcade.js';

export const LETTERS_ACTIVITY = 'game_letters';

// Finished goes for one or more children: [{ childId, score, at, stars }].
export function readGoes(childIds) {
  return readFinished(LETTERS_ACTIVITY, childIds, (d) => ({ score: Number(d.score) || 0 }));
}

// The highest scoring go in a list, or null.
export function bestGo(goes) {
  return goes.reduce((best, g) => (!best || g.score > best.score ? g : best), null);
}
