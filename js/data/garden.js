// The nature garden (Scott, 2 Jan 2027): an outdoor room reached by the hall's Garden door.
// Plan: the project doc app/nature-garden-design.md.
import { isTester } from './rewards.js';

// THE ONE SWITCH. false: only the Tester can go in, and every other child still has the cone and the
// "not built yet" message at the door. true: everybody has it. No saved data depends on it.
const FOR_EVERYONE = false;
export const gardenOn = (child) => FOR_EVERYONE || isTester(child.id);
