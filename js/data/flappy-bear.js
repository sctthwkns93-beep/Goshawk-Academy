// Saved goes of Flappy Bear: sessions with activity 'game_bear', subject 'plaza' (js/data/arcade.js).
import { readFinished } from './arcade.js';

export const BEAR_ACTIVITY = 'game_bear';

// Finished goes for one or more children: [{ childId, score, at, stars }].
export function readFlights(childIds) {
  return readFinished(BEAR_ACTIVITY, childIds, (d) => ({ score: Number(d.score) || 0 }));
}

// The highest scoring go in a list, or null.
export function bestFlight(goes) {
  return goes.reduce((best, g) => (!best || g.score > best.score ? g : best), null);
}
