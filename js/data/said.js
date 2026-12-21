// Which lines somebody in the school has already said, so nothing is repeated until every line has
// been heard. Kept on this device only. key: who is speaking (and to whom).
import { seasonOf, seasonChance } from '../content/world/seasons.js';

// A random line from the list that has not been said yet. idOf gives each line a name.
export function freshLine(key, lines, idOf, rng = Math.random) {
  if (!lines.length) return null;
  const store = `goshawk.said.${key}`;
  let said = [];
  try { said = JSON.parse(localStorage.getItem(store) || '[]'); } catch { /* nothing stored */ }
  if (!Array.isArray(said)) said = [];
  let left = lines.filter((l) => !said.includes(idOf(l)));
  if (!left.length) {
    // All heard: start again, but not with the one just said.
    const last = said[said.length - 1];
    said = [];
    left = lines.length > 1 ? lines.filter((l) => idOf(l) !== last) : lines;
  }
  const line = left[Math.floor(rng() * left.length)];
  try { localStorage.setItem(store, JSON.stringify([...said, idOf(line)])); } catch { /* storage full or blocked */ }
  return line;
}

// An everyday line or, now and then on special days, one for the time of year.
// special: { christmas: [lines], monday: [lines], ... }
export function lineFor(key, everyday, special, idOf, date = new Date(), rng = Math.random) {
  const season = seasonOf(date);
  const extra = (season && special && special[season]) || [];
  if (extra.length && rng() < seasonChance(season)) return freshLine(`${key}.${season}`, extra, idOf, rng);
  return freshLine(key, everyday, idOf, rng);
}
