// Saved goes of Corridor Dash: sessions with activity 'game_dash', subject 'plaza' (js/data/arcade.js).
import { readFinished } from './arcade.js';

export const DASH_ACTIVITY = 'game_dash';

// Finished goes for one or more children: [{ childId, score, at, stars }].
export function readDashes(childIds) {
  return readFinished(DASH_ACTIVITY, childIds, (d) => ({ score: Number(d.score) || 0 }));
}

// The highest scoring go in a list, or null.
export function bestDash(goes) {
  return goes.reduce((best, g) => (!best || g.score > best.score ? g : best), null);
}
