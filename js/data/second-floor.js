// The second floor (Scott, 1 Jan 2027): Maths, English and Science move upstairs, reached by the grand
// staircase in the hall. Plan: the project doc app/second-floor-build-plan.md.
import { isTester } from './rewards.js';

// THE ONE SWITCH. false: only the Tester has the new layout, and every other child keeps the school as it
// was. true: everybody has it. No saved data depends on it, so it can be turned back at any time.
const FOR_EVERYONE = false;
export const secondFloorOn = (child) => FOR_EVERYONE || isTester(child.id);
