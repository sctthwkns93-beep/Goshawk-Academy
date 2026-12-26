// Letter Rain: settings, words and falling letters (design in app/arcade-design.md, agreed 21 Dec 2026).
// Words are 4 to 8 letters from the official spelling lists: Years 5 and 6 for Year 6 children
// (Scott, 23 Dec 2026), Year 2 and Year 3 children get their own year's words, Years 3 and 4 for everyone else.
import { findList } from './english/spelling-words.js';

export const LETTER_RAIN = {
  seconds: 60,
  penaltyMs: 2000, // a wrong letter, or Look again
  showMs: 2000, // how long the word is shown (the clock and the letters wait)
  fallMs: 5200, // top to bottom, the same on every screen size
  spawnMs: 480, // a new letter this often
  startWith: 4, // letters already on their way when a word is hidden, so the right one never falls alone
  wordBonus: 3, // points for finishing a word, on top of 1 a letter
};

// Lower case words of 4 to 8 letters, so nobody has to type a capital or gets stuck on a very long word.
const rainList = (key) => findList(key).words.map((w) => w.word).filter((w) => /^[a-z]{4,8}$/.test(w));
export const rainWords = (yearGroup) => rainList({ 2: 'y2', 3: 'y3', 6: 'y56' }[Number(yearGroup)] || 'y34');

// All the words for this year group in a new random order.
export function shuffledWords(yearGroup, rng = Math.random) {
  const list = rainWords(yearGroup);
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

const OTHERS = 'aaeeiioouurstlnchdgpmbyw';

// The next letter to drop. inReach: is the letter the child needs already falling, with time to tap it?
// If not, it comes within the next 3 letters, but not always straight away: otherwise the newest
// letter would always be the answer. waited: letters dropped since it was last in reach.
// The rest are letters from later in the word (mostly the next two) and other common letters.
export function nextLetter(word, at, inReach, waited, rng = Math.random) {
  if (!inReach && (waited >= 2 || rng() < 0.45)) return word[at];
  const later = word.slice(at + 1);
  const r = rng();
  if (later && r < 0.4) return later[Math.floor(rng() * Math.min(2, later.length))];
  if (later && r < 0.6) return later[Math.floor(rng() * later.length)];
  return OTHERS[Math.floor(rng() * OTHERS.length)];
}

export const scoreFor = (letters, words) => letters + words * LETTER_RAIN.wordBonus;
