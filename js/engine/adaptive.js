// Adaptive difficulty and mastery. Children never see their level.
//
// Levels run from 1 to 10 for every topic, in steps of half a level.
// Move up: 3 right in a row (since the last change).
// Move down: 2 wrong out of the last 3 (since the last change).
// In quick-fire, a right answer only counts towards moving up if it was quick.

export const LEVEL_MIN = 1;
export const LEVEL_MAX = 10;
export const STEP = 0.5;
export const UP_AFTER = 3;
export const DOWN_WRONG = 2;
export const DOWN_WINDOW = 3;

// Level expected for each year group, used as the starting point and for mastery.
// A topic can set its own with expectedLevels: { 3: 1, 4: 3, 5: 5, 6: 7 }.
export const EXPECTED_LEVEL = { 2: 1, 3: 2, 4: 4, 5: 6, 6: 8 };

// Mastery: at least 80% right across the last 20 answers, at or above the expected level.
export const MASTERY_ANSWERS = 20;
export const MASTERY_SHARE = 0.8;

// Quick-fire: "quick" means within half the time limit, or 5 seconds when there is no limit.
export function wasQuick(timeMs, secondsPerQuestion) {
  const limit = secondsPerQuestion ? secondsPerQuestion * 500 : 5000;
  return timeMs <= limit;
}

export function expectedLevel(yearGroup, topic = {}) {
  const map = topic.expectedLevels || EXPECTED_LEVEL;
  return map[yearGroup] ?? EXPECTED_LEVEL[4];
}

export function clampLevel(level) {
  return Math.min(LEVEL_MAX, Math.max(LEVEL_MIN, Math.round(level * 2) / 2));
}

// Tracks answers since the last change of level and decides when to move.
export function createLevelTracker(startLevel, { quickfire = false, secondsPerQuestion = null } = {}) {
  let level = clampLevel(startLevel);
  let window = [];
  return {
    get level() { return level; },
    add(result) {
      const counts = result.correct && (!quickfire || wasQuick(result.timeMs, secondsPerQuestion));
      window.push(counts ? 1 : result.correct ? 0.5 : 0);
      const last = window.slice(-DOWN_WINDOW);
      if (window.length >= UP_AFTER && window.slice(-UP_AFTER).every((v) => v === 1)) {
        level = clampLevel(level + STEP);
        window = [];
      } else if (last.filter((v) => v === 0).length >= DOWN_WRONG) {
        level = clampLevel(level - STEP);
        window = [];
      }
      return level;
    },
  };
}

// recent is the saved list of answers, newest first: [{ c: 1 or 0, l: level }, ...]
export function isMastered(recent, level, expected) {
  if (!recent || recent.length < MASTERY_ANSWERS) return false;
  const last = recent.slice(0, MASTERY_ANSWERS);
  const share = last.reduce((n, r) => n + (r.c ? 1 : 0), 0) / last.length;
  return share >= MASTERY_SHARE && level >= expected;
}
