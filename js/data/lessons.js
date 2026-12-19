// Maths lessons: one lesson per topic (Maths progression, agreed with Scott 19 Dec 2026).
// A lesson passes at LESSON.passPercent right FIRST time (js/balance.js). The first pass is saved
// in badges_earned as 'lesson.maths.y4.place_value' and so on (no database patch needed; the
// parent "Reset progress" already clears it). Every lesson attempt is also a normal session
// (activity 'maths_lesson'), which gives the best score and the parent history.
// Feathers and rank are never saved: they are worked out from the passed lessons each time.
//
// Years come from the Maths topics, so when Year 3 or Year 6 topics are added later, their
// lessons, feathers and ranks appear automatically.
import { supabase } from '../supabase.js';
import { TOPICS, TOPIC_YEARS, TOPIC_EXPECTED_LEVEL } from '../content/maths/topics/index.js';
import { LESSON_STARS, passMarkFor, feathersFor, rankFor, RANKS } from '../balance.js';
import { fixedId } from './ids.js';

export const LESSON_ACTIVITY = 'maths_lesson';

// Questions in a lesson are fixed at this level (Scott, 19 Dec 2026: no easier or harder
// questions during a lesson, so a pass always means the topic is secure).
export const LESSON_LEVEL = TOPIC_EXPECTED_LEVEL;

// Six lesson areas, the same as the Maths certificates and stations: Shape and Data are one area.
// Order here is the order lessons are listed and unlocked in.
export const LESSON_AREAS = [
  { key: 'number', name: 'Number and place value', short: 'Number', topicAreas: ['number'] },
  { key: 'addsub', name: 'Adding and taking away', short: 'Adding and taking away', topicAreas: ['addsub'] },
  { key: 'muldiv', name: 'Times and dividing', short: 'Times and dividing', topicAreas: ['muldiv'] },
  { key: 'fractions', name: 'Fractions, decimals and percentages', short: 'Fractions', topicAreas: ['fractions'] },
  { key: 'measure', name: 'Measurement', short: 'Measurement', topicAreas: ['measure'] },
  { key: 'shape_data', name: 'Shape and data', short: 'Shape and data', topicAreas: ['shape', 'data'] },
];

// The saved id for a passed lesson.
export const passId = (topicId) => `lesson.${topicId}`;

// Years that have lessons (today 4 and 5).
export const lessonYears = () => TOPIC_YEARS.slice();

// The year a child starts on: their own year, or the nearest year that has lessons so far.
export function lessonYearFor(child) {
  const own = Number(child && child.year_group);
  if (TOPIC_YEARS.includes(own)) return own;
  return TOPIC_YEARS.reduce((best, y) => (Math.abs(y - own) < Math.abs(best - own) ? y : best), TOPIC_YEARS[0]);
}

// The Maths year shown for a child on this device: the one last chosen with the year chip on the
// Maths board, else their own year (nearest with lessons). Certificates, the work board, bloom and
// the trophy room cup follow it too (Scott, 19 Dec 2026).
const yearKey = (childId) => `goshawk.mathsYear.${childId}`;
export function mathsYearFor(child) {
  try {
    const saved = Number(localStorage.getItem(yearKey(child.id)));
    if (TOPIC_YEARS.includes(saved)) return saved;
  } catch { /* not important */ }
  return lessonYearFor(child);
}
export function rememberMathsYear(child, year) {
  try { localStorage.setItem(yearKey(child.id), String(year)); } catch { /* not important */ }
}

// Every lesson for a year, in order: by area, then the topic order in the topic files.
export function lessonsFor(year) {
  const list = [];
  for (const area of LESSON_AREAS) {
    for (const topic of TOPICS) {
      if (topic.year === year && area.topicAreas.includes(topic.area)) {
        list.push({ id: passId(topic.id), topicId: topic.id, topic, year, area: area.key, order: list.length });
      }
    }
  }
  return list;
}

// True when a lesson score (right first time) is a pass.
export const isPass = (right, questions) => right >= passMarkFor(questions);

// What a lesson's result adds to the saving payload when it is passed. The star bonus has a
// fixed id per child and lesson, so it is only ever paid once, even if the lesson is passed
// again, on two devices, or sent later from the outbox.
export function lessonPassFor(childId, topicId) {
  return {
    badgeId: passId(topicId),
    stars: { id: fixedId(`${childId}|lesson-pass|${topicId}`), amount: LESSON_STARS.passed },
  };
}

// ---------- Reading progress ----------

const cacheKey = (childId) => `goshawk.lessons.${childId}`;

function readCache(childId) {
  try {
    const saved = JSON.parse(localStorage.getItem(cacheKey(childId)) || 'null');
    return saved && Array.isArray(saved.passed) ? saved : { passed: [], best: {} };
  } catch { return { passed: [], best: {} }; }
}

function writeCache(childId, passed, best) {
  try {
    localStorage.setItem(cacheKey(childId), JSON.stringify({ passed: [...passed], best: Object.fromEntries(best) }));
  } catch { /* not important */ }
}

// Remember a result on this device straight away, so the board is right before saving finishes
// (and while offline).
export function noteLessonLocally(childId, topicId, right, passed) {
  const c = readCache(childId);
  const set = new Set(c.passed);
  const best = new Map(Object.entries(c.best || {}));
  if (passed) set.add(passId(topicId));
  if (right > (best.get(topicId) || 0)) best.set(topicId, right);
  writeCache(childId, set, best);
}

// Lesson results still waiting in this device's outbox (js/data/outbox.js), read directly so
// this file does not need the browser only outbox module.
function pending(childId) {
  let list = [];
  try { list = JSON.parse(localStorage.getItem('goshawk.outbox') || '[]'); } catch { list = []; }
  return list.filter((p) => p.childId === childId && p.activity === LESSON_ACTIVITY);
}

function addBest(best, topicId, right) {
  if (topicId && right > (best.get(topicId) || 0)) best.set(topicId, right);
}

// Every lesson result for a child: { passed: Set of pass ids, best: Map topic id to best score,
// offline: true if the server could not be reached (device copy shown instead) }.
export async function getLessonProgress(childId) {
  const passed = new Set();
  const best = new Map();
  let offline = false;
  try {
    const [passRows, sessionRows] = await Promise.all([
      supabase.from('badges_earned').select('badge_id').eq('child_id', childId).like('badge_id', 'lesson.maths.%'),
      supabase.from('sessions').select('topic_id, correct').eq('child_id', childId).eq('activity', LESSON_ACTIVITY),
    ]);
    if (passRows.error) throw passRows.error;
    if (sessionRows.error) throw sessionRows.error;
    passRows.data.forEach((r) => passed.add(r.badge_id));
    sessionRows.data.forEach((r) => addBest(best, r.topic_id, Number(r.correct) || 0));
  } catch {
    offline = true;
    const c = readCache(childId);
    c.passed.forEach((id) => passed.add(id));
    Object.entries(c.best || {}).forEach(([t, n]) => addBest(best, t, Number(n) || 0));
  }
  for (const p of pending(childId)) {
    if (p.lessonPass) passed.add(p.lessonPass.badgeId);
    addBest(best, p.topicId, (p.results || []).filter((r) => r.correct).length);
  }
  if (!offline) writeCache(childId, passed, best);
  return { passed, best, offline };
}

// ---------- One year at a glance ----------

// Everything the board, certificates and parent area need for one year, from getLessonProgress.
// Each lesson: passed, best, state ('passed', 'next', 'locked'). Only the first unpassed lesson in
// each area is 'next' (the chalk path); `next` is the first unpassed lesson in the whole year.
export function yearSummary(progress, year) {
  const lessons = lessonsFor(year).map((l) => ({
    ...l,
    passed: progress.passed.has(l.id),
    best: progress.best.get(l.topicId) || 0,
  }));
  const areas = LESSON_AREAS.map((a) => {
    const own = lessons.filter((l) => l.area === a.key);
    let nextGiven = false;
    own.forEach((l) => {
      if (l.passed) l.state = 'passed';
      else if (!nextGiven) { l.state = 'next'; nextGiven = true; } else l.state = 'locked';
    });
    const passedCount = own.filter((l) => l.passed).length;
    return {
      key: a.key, name: a.name, short: a.short,
      lessons: own, total: own.length, passed: passedCount,
      share: own.length ? passedCount / own.length : 1,
      complete: own.length > 0 && passedCount === own.length,
    };
  }).filter((a) => a.total > 0);
  const passedCount = lessons.filter((l) => l.passed).length;
  const feathers = feathersFor(passedCount, lessons.length);
  const rank = rankFor(feathers);
  const nextRank = RANKS.find((r) => r.feathers > feathers) || null;
  return {
    year, lessons, areas,
    total: lessons.length, passed: passedCount,
    feathers, rank, nextRank,
    rankNumber: RANKS.indexOf(rank) + 1,
    mastered: lessons.length > 0 && passedCount === lessons.length,
    next: lessons.find((l) => !l.passed) || null,
  };
}
