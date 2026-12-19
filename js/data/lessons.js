// Lessons: one lesson per unit of work, for every subject (Maths progression agreed with Scott
// 19 Dec 2026, shared with English and Science on the same day). Subjects are listed in
// js/data/lesson-subjects.js; everything below works for any of them.
//
// A lesson passes at LESSON.passPercent right FIRST time (js/balance.js). The first pass is saved
// in badges_earned as 'lesson.maths.y4.place_value' and so on (no database patch needed; the
// parent "Reset progress" already clears it). Every lesson attempt is also a normal session
// (activity 'maths_lesson', 'english_lesson' or 'science_lesson'), which gives the best score
// and the parent history. Feathers and rank are never saved: they are worked out from the
// passed lessons each time, separately for each subject and year.
//
// Years come from each subject's topic files, so when Year 3 or Year 6 topics are added later,
// their lessons, feathers and ranks appear automatically.
import { supabase } from '../supabase.js';
import { passMarkFor, feathersFor, rankFor, lessonStars, RANKS } from '../balance.js';
import { fixedId } from './ids.js';
import { LESSON_SUBJECTS, SUBJECT_IDS, lessonSubject } from './lesson-subjects.js';

export { LESSON_SUBJECTS, SUBJECT_IDS, lessonSubject };

// The activity name a subject's lesson sessions are saved under.
export const lessonActivity = (subject) => lessonSubject(subject).activity;

// Questions in a lesson are fixed at the subject's expected level (Scott, 19 Dec 2026: no easier
// or harder questions during a lesson, so a pass always means the topic is secure).
export const lessonLevel = (subject) => lessonSubject(subject).expectedLevel;

// The lesson areas of a subject for a year, in the order lessons are listed and unlocked in.
export const lessonAreas = (subject, year) => lessonSubject(subject).areas(year);

// The saved id for a passed lesson (the topic id already starts with the subject).
export const passId = (topicId) => `lesson.${topicId}`;

// Years that have lessons in a subject (today 4 and 5).
export const lessonYears = (subject) => lessonSubject(subject).years.slice();

// The year a child starts on: their own year, or the nearest year that has lessons so far.
export function lessonYearFor(subject, child) {
  const years = lessonSubject(subject).years;
  const own = Number(child && child.year_group);
  if (years.includes(own)) return own;
  return years.reduce((best, y) => (Math.abs(y - own) < Math.abs(best - own) ? y : best), years[0]);
}

// The year shown for a child on this device in a subject: the one last chosen with the year chip
// on that subject's board, else their own year (nearest with lessons). Certificates, the work
// board, bloom and the trophy room cup follow it too (Scott, 19 Dec 2026).
export function subjectYearFor(subject, child) {
  try {
    const saved = Number(localStorage.getItem(lessonSubject(subject).yearKey + child.id));
    if (lessonSubject(subject).years.includes(saved)) return saved;
  } catch { /* not important */ }
  return lessonYearFor(subject, child);
}
export function rememberSubjectYear(subject, child, year) {
  try { localStorage.setItem(lessonSubject(subject).yearKey + child.id, String(year)); } catch { /* not important */ }
}
// Maths only, kept so older code keeps working.
export const mathsYearFor = (child) => subjectYearFor('maths', child);
export const rememberMathsYear = (child, year) => rememberSubjectYear('maths', child, year);

// Every lesson for a year, in order: by area, then the topic order in the topic files.
// Each: { id (saved pass id), topicId, topic, name, year, area (area key), order }.
export function lessonsFor(subject, year) {
  const s = lessonSubject(subject);
  const list = [];
  for (const area of s.areas(year)) {
    for (const unit of s.units(year, area)) {
      list.push({ id: passId(unit.topicId), topicId: unit.topicId, topic: unit.topic, name: unit.name, year, area: area.key, order: list.length });
    }
  }
  return list;
}

// True when a lesson score (right first time) is a pass.
export const isPass = (right, questions) => right >= passMarkFor(questions);

// What a lesson's result adds to the saving payload when it is passed. The star bonus has a
// fixed id per child and lesson, so it is only ever paid once, even if the lesson is passed
// again, on two devices, or sent later from the outbox.
export function lessonPassFor(subject, childId, topicId) {
  return {
    badgeId: passId(topicId),
    stars: { id: fixedId(`${childId}|lesson-pass|${topicId}`), amount: lessonStars(subject).passed },
  };
}

// ---------- Reading progress ----------
// Maths keeps the device storage name it already had; other subjects add their name.
const cacheKey = (subject, childId) => (lessonSubject(subject).legacy ? `goshawk.lessons.${childId}` : `goshawk.lessons.${subject}.${childId}`);

// Every device storage name that holds a child's passed lessons (used by "Reset progress").
export const lessonCacheKeys = (childId) => SUBJECT_IDS.map((s) => cacheKey(s, childId));

function readCache(subject, childId) {
  try {
    const saved = JSON.parse(localStorage.getItem(cacheKey(subject, childId)) || 'null');
    return saved && Array.isArray(saved.passed) ? saved : { passed: [], best: {} };
  } catch { return { passed: [], best: {} }; }
}
function writeCache(subject, childId, passed, best) {
  try {
    localStorage.setItem(cacheKey(subject, childId), JSON.stringify({ passed: [...passed], best: Object.fromEntries(best) }));
  } catch { /* not important */ }
}

// Remember a result on this device straight away, so the board is right before saving finishes
// (and while offline).
export function noteLessonLocally(subject, childId, topicId, right, passed) {
  const c = readCache(subject, childId);
  const set = new Set(c.passed);
  const best = new Map(Object.entries(c.best || {}));
  if (passed) set.add(passId(topicId));
  if (right > (best.get(topicId) || 0)) best.set(topicId, right);
  writeCache(subject, childId, set, best);
}

// Lesson results still waiting in this device's outbox (js/data/outbox.js), read directly so
// this file does not need the browser only outbox module.
function pending(subject, childId) {
  let list = [];
  try { list = JSON.parse(localStorage.getItem('goshawk.outbox') || '[]'); } catch { list = []; }
  return list.filter((p) => p.childId === childId && p.activity === lessonActivity(subject));
}
function addBest(best, topicId, right) {
  if (topicId && right > (best.get(topicId) || 0)) best.set(topicId, right);
}

// Every lesson result for a child in a subject: { passed: Set of pass ids, best: Map topic id to
// best score, offline: true if the server could not be reached (device copy shown instead) }.
export async function getLessonProgress(subject, childId) {
  const passed = new Set();
  const best = new Map();
  let offline = false;
  try {
    const [passRows, sessionRows] = await Promise.all([
      supabase.from('badges_earned').select('badge_id').eq('child_id', childId).like('badge_id', `lesson.${subject}.%`),
      supabase.from('sessions').select('topic_id, correct').eq('child_id', childId).eq('activity', lessonActivity(subject)),
    ]);
    if (passRows.error) throw passRows.error;
    if (sessionRows.error) throw sessionRows.error;
    passRows.data.forEach((r) => passed.add(r.badge_id));
    sessionRows.data.forEach((r) => addBest(best, r.topic_id, Number(r.correct) || 0));
  } catch {
    offline = true;
    const c = readCache(subject, childId);
    c.passed.forEach((id) => passed.add(id));
    Object.entries(c.best || {}).forEach(([t, n]) => addBest(best, t, Number(n) || 0));
  }
  for (const p of pending(subject, childId)) {
    if (p.lessonPass) passed.add(p.lessonPass.badgeId);
    addBest(best, p.topicId, (p.results || []).filter((r) => r.correct).length);
  }
  if (!offline) writeCache(subject, childId, passed, best);
  return { passed, best, offline };
}

// ---------- One year at a glance ----------
// Everything the board, certificates and parent area need for one subject and year, from
// getLessonProgress. Each lesson: passed, best, state ('passed', 'next', 'locked'). Only the first
// unpassed lesson in each area is 'next' (the chalk path); `next` is the first unpassed lesson in
// the whole year.
export function yearSummary(subject, progress, year) {
  const lessons = lessonsFor(subject, year).map((l) => ({
    ...l,
    passed: progress.passed.has(l.id),
    best: progress.best.get(l.topicId) || 0,
  }));
  const areas = lessonAreas(subject, year).map((a) => {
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
    subject, year, lessons, areas,
    total: lessons.length, passed: passedCount,
    feathers, rank, nextRank,
    rankNumber: RANKS.indexOf(rank) + 1,
    mastered: lessons.length > 0 && passedCount === lessons.length,
    next: lessons.find((l) => !l.passed) || null,
  };
}
