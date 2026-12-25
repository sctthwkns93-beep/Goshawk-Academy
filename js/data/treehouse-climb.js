// Saved goes of Treehouse Climb: sessions with activity 'game_climb', subject 'plaza' (js/data/arcade.js).
import { readFinished } from './arcade.js';

export const CLIMB_ACTIVITY = 'game_climb';

// Finished goes for one or more children: [{ childId, score, at, stars }]. score: metres.
export function readClimbs(childIds) {
  return readFinished(CLIMB_ACTIVITY, childIds, (d) => ({ score: Number(d.score) || 0 }));
}

// The highest go in a list, or null.
export function bestClimb(goes) {
  return goes.reduce((best, g) => (!best || g.score > best.score ? g : best), null);
}
