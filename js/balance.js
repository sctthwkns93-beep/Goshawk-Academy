// Goshawk Academy balance settings.
// Every number that decides how fast children earn stars, feathers and ranks lives here,
// so the balance can be tuned after real use. Change the numbers only, not the names.
// Agreed with Scott on 19 Dec 2026 (see app/maths-progression-build-brief.md).

// ---------- Lessons (one per topic) ----------
export const LESSON = {
  questions: 10, // questions in each lesson
  passPercent: 90, // percent right FIRST time needed to pass, rounded up (10 questions = 9)
  // Questions are set at each topic's expected level and do not get easier or harder
  // during the lesson, so a pass always means the topic is secure.
  fixedLevel: true,
};

// Right first time answers needed to pass a lesson of this many questions.
export const passMarkFor = (questions = LESSON.questions) => Math.ceil((questions * LESSON.passPercent) / 100);

// ---------- Feathers (they move the rank, they are NOT a currency) ----------
export const FEATHERS = {
  perYear: 500, // split evenly across that year's topics; only passed lessons give feathers
};

// Feathers for a year, worked out from lessons passed (never added up), so passing every
// lesson always gives exactly perYear, whatever the number of topics.
export function feathersFor(passed, total) {
  if (!total) return 0;
  if (passed >= total) return FEATHERS.perYear;
  return Math.round((passed / total) * FEATHERS.perYear);
}

// ---------- Ranks (per subject, per year) ----------
// Feathers needed for each rank. Mastery always means every lesson in the year is passed,
// so it follows FEATHERS.perYear if that number changes.
export const RANKS = [
  { id: 'egg', name: 'Egg', feathers: 0 },
  { id: 'hatchling', name: 'Hatchling', feathers: 25 },
  { id: 'nestling', name: 'Nestling', feathers: 100 },
  { id: 'fledgling', name: 'Fledgling', feathers: 250 },
  { id: 'mastery', name: 'Mastery', feathers: FEATHERS.perYear },
];

// The rank for a number of feathers (highest rank reached).
export function rankFor(feathers) {
  let rank = RANKS[0];
  for (const r of RANKS) if (feathers >= r.feathers) rank = r;
  return rank;
}

// ---------- Stars (the only currency) ----------
// Learning activities and games. Moved here from js/data/rewards.js; amounts unchanged.
export const STARS = {
  perRightAnswer: 1,
  readingPerRight: 2, // reading comprehension: each right answer
  finishRound: 5,
  newBest: 5,
  perfectCheck: 10, // 25 out of 25 in the times tables check, 10 out of 10 in a spelling test or Sort it
  // Memory Pairs: 1 star per pair found (perRightAnswer), finishing (finishRound), plus a bonus for few turns.
  pairsQuick: 10, // board finished in pairsQuickTurns turns or fewer
  pairsQuickTurns: 9,
  pairsGood: 5, // board finished in pairsGoodTurns turns or fewer
  pairsGoodTurns: 13,
};

// Lesson bonuses (on top of the normal stars for right answers and finishing), set separately
// for each subject so one subject can be tuned without touching the others (Scott, 19 Dec 2026:
// the same amounts to start with).
//   passed: only the FIRST time each lesson is passed; replays earn normal stars only
//   todaysSetDone: once a day per subject, when every lesson in that subject's set for today has
//   been played to the end (pass or not)
export const LESSON_STARS = {
  maths: { passed: 20, todaysSetDone: 30 },
  english: { passed: 20, todaysSetDone: 30 },
  science: { passed: 20, todaysSetDone: 30 },
};
export const lessonStars = (subject) => LESSON_STARS[subject];

// Today's lesson set: the next lesson plus the lesson in the area with the lowest mastery.
// Refreshed on the next day the app is used; missed days carry no penalty.
export const TODAY = {
  lessons: 2,
};

// Daily notice board in the atrium. Moved here from js/data/daily.js; amounts unchanged.
export const DAILY_STARS = {
  task: 1, // each finished learning task
  fish: 1, // the daily "Catch a fish" task
  cheese: 1, // the secret cheese string, found in a different room each day
  allTasks: 2, // bonus when every task on the board is finished
  lost: 3, // handing in the lost item
  coin: 1, // the gold coin hidden in the trophy room
};

// Collection album: a one-off bonus the first time each page is finished (js/data/album.js).
export const ALBUM_STARS = { fish: 100, more_fish: 100, supplies: 100, pets: 100, treasures: 200 };

// Lost treasures (js/data/treasure-hunt.js): the first pass of a lesson may hide a treasure from that
// subject somewhere in the school.
export const TREASURE_HUNT = {
  chance: 1 / 3, // each first pass
  sureBy: 3, // always by this many passes in a subject without one
};

// Daily streak (reworked 21 Dec 2026): a flat amount for every day in a row, a shield that forgives
// one missed day (a new one after every shieldEvery days in a row, one held at a time), and
// one-off milestone prizes. A milestone pays once per child, ever. item is a streak-only dorm item
// (id in js/data/dorm.js, which gives the same day), which cannot be bought. After day 30 there are
// stars every further 30 days, and day 100 is the rarest prize in the game (Scott, 26 Dec 2026).
export const STREAK = {
  daily: 10,
  shieldEvery: 7,
  milestones: [
    { day: 7, stars: 100, item: 'streak_flame' },
    { day: 14, stars: 100, item: 'streak_rug' },
    { day: 21, stars: 100, item: 'streak_trophy' },
    { day: 30, stars: 300, item: 'streak_lamp' },
    { day: 100, stars: 500, item: 'goshawk_statue' },
    ...Array.from({ length: 12 }, (_, i) => ({ day: 60 + i * 30, stars: 100 })), // 60, 90 and on to 390
  ].sort((a, b) => a.day - b.day),
};

// Parent area Overview: average stars per day over these periods (days, counting today). Every
// calendar day counts, so days off count as zero (Scott, 19 Dec 2026). A child added more recently
// is averaged over the days since they were added.
export const PARENT_STAR_DAYS = [7, 30];

// ---------- The tester profile (Scott, 26 Dec 2026) ----------
// A child with exactly this name (capitals do not matter) always has this many stars and is never
// charged, so every shop can be tried without playing.
export const TESTER = { name: 'tester', stars: 9999 };

// ---------- House points jar (the whole family's, js/data/house-jar.js; Scott, 22 Dec 2026) ----------
export const HOUSE = {
  lesson: 5, // finishing a lesson (passed or not)
  practice: 3, // finishing any other learning activity...
  minQuestions: 5, // ...with at least this many questions
  task: 2, // a daily Maths, English or Science task collected at the notice board
  dayCap: 20, // the most one child can add in a day
  team: 10, // extra on a day when every child adds something
  sizePerChild: 100, // the usual jar: about a week when everyone learns most days
  fullStars: 50, // for every child when the jar is full (Scott, 23 Dec 2026)
  partyDays: 3, // how long the hall party lasts
};
