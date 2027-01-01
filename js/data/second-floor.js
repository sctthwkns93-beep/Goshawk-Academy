// The second floor (Scott, 1 Jan 2027): Maths, English and Science move upstairs, reached by the grand
// staircase in the hall. Plan: the project doc app/second-floor-build-plan.md.
import { isTester } from './rewards.js';

// THE ONE SWITCH. true: everybody has the new layout (Scott, 1 Jan 2027). false: only the Tester has it, and
// every other child has the school as it was. No saved data depends on it, so it can be turned back at any time.
const FOR_EVERYONE = true;
export const secondFloorOn = (child) => FOR_EVERYONE || isTester(child.id);

// Hiding places (the cheese string and lost treasures, CHEESE_PLACES in js/data/daily.js) that the stairs
// were built over, and the open floor used instead. The shared list itself must not change.
const MOVED = [{ room: 'atrium', x: 20, y: 3, to: { x: 25, y: 6 } }];
export function openPlace(child, room, place) {
  const m = secondFloorOn(child) && MOVED.find((p) => p.room === room && p.x === place.x && p.y === place.y);
  return m ? m.to : place;
}
