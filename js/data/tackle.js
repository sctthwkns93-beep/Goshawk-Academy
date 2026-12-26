// Which rod and bait a child is using. What they own is in owned_items; what they last chose is
// remembered on this device only (Reset clears it, as the key holds the child id).
import { TACKLE, hasTackle } from '../content/tackle.js';

const keyOf = (childId) => `goshawk.tackle.${childId}`;

// { rod, bait } ids. Until the child chooses, the best they own. Never something they do not own.
export function chosenTackle(childId, owned) {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(keyOf(childId))) || {}; } catch { /* the best they own */ }
  const pick = (kind) => {
    const have = TACKLE[kind].filter((t) => hasTackle(owned, kind, t));
    return (have.find((t) => t.id === saved[kind]) || have[have.length - 1]).id;
  };
  return { rod: pick('rod'), bait: pick('bait') };
}

export function saveTackle(childId, chosen) {
  try { localStorage.setItem(keyOf(childId), JSON.stringify(chosen)); } catch { /* not important */ }
}
