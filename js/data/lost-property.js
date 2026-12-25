// Saved goes of Lost Property: sessions with activity 'game_lost', subject 'plaza' (js/data/arcade.js).
// Each level has its own times. Times from before the levels last changed (EDITION) are left out.
import { readFinished } from './arcade.js';
import { EDITION } from '../content/lost-property.js';

export const LOST_ACTIVITY = 'game_lost';

// Finished goes for one or more children: [{ childId, level, ms, at, stars }].
export function readLost(childIds) {
  return readFinished(LOST_ACTIVITY, childIds, (d) => (Number(d.time_ms) > 0 && d.edition === EDITION ? { level: d.level, ms: Number(d.time_ms) } : null));
}

export const onLevel = (goes, level) => goes.filter((g) => g.level === level);

// The quickest go in a list, or null.
export function bestLost(goes) {
  return goes.reduce((best, g) => (!best || g.ms < best.ms ? g : best), null);
}
