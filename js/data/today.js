// Today's lessons (Maths progression Step 4, agreed with Scott 19 Dec 2026, shared by every
// subject: each subject has its own set, its own played ticks and its own daily bonus).
// The set is the next lesson (the first lesson not yet passed, in year order) plus the first
// unpassed lesson in the area with the lowest share of lessons passed. If the next lesson is
// already in the lowest area, the next lowest area is used, so the two are always from different
// areas; ties go to the earlier area in the subject's list of areas. TODAY.lessons (js/balance.js) sets how many.
//
// The set is chosen the first time the board is opened on a day and stays the same all day.
// It is kept on the child's own device (localStorage), one set per year, and refreshes on the
// next day the app is used. Missed days carry no penalty. When every lesson in the set has been
// played to the end (pass or not), that subject's LESSON_STARS todaysSetDone is paid once per day
// under a fixed id, through the normal saving (so it also works offline and can never be paid twice).
import { localDay } from './progress.js';
import { fixedId } from './ids.js';
import { TODAY, lessonStars } from '../balance.js';

// Maths keeps the device storage names and star ids it already had (so a day already in progress
// carries on); other subjects add their name.
const tag = (subject) => (subject === 'maths' ? '' : `.${subject}`);
const key = (subject, childId, day, year) => `goshawk.today.${childId}.${day}${tag(subject)}.y${year}`;
const paidKey = (subject, childId, day) => `goshawk.today.${childId}.${day}${tag(subject)}.paid`;

function read(k) {
  try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; }
}
function write(k, value) {
  try { localStorage.setItem(k, JSON.stringify(value)); } catch { /* not important */ }
}

// Pick today's lessons from a yearSummary (js/data/lessons.js). Returns lessons from the summary.
export function pickToday(summary, how = TODAY.lessons) {
  const picked = [];
  if (summary.next) picked.push(summary.next);
  const usedAreas = new Set(picked.map((l) => l.area));
  // Areas still to finish, lowest share passed first; sort is stable so ties keep area order.
  const open = summary.areas.filter((a) => !a.complete).slice().sort((a, b) => a.share - b.share);
  for (const area of open) {
    if (picked.length >= how) break;
    if (usedAreas.has(area.key)) continue;
    const lesson = area.lessons.find((l) => !l.passed);
    if (lesson) { picked.push(lesson); usedAreas.add(area.key); }
  }
  return picked.slice(0, how);
}

// Today's set for a child and year: chosen once per day, then kept. Each lesson gets `played`
// (played to the end today). Also says whether the daily bonus has been paid on this device.
export function getToday(childId, summary, day = localDay()) {
  const subject = summary.subject;
  const k = key(subject, childId, day, summary.year);
  let saved = read(k);
  if (!saved || !Array.isArray(saved.topics)) {
    saved = { topics: pickToday(summary).map((l) => l.topicId), played: [] };
    write(k, saved);
  }
  const byTopic = new Map(summary.lessons.map((l) => [l.topicId, l]));
  const lessons = saved.topics.map((t) => byTopic.get(t)).filter(Boolean)
    .map((l) => ({ ...l, played: saved.played.includes(l.topicId) }));
  return {
    day,
    year: summary.year,
    lessons,
    allPlayed: lessons.length > 0 && lessons.every((l) => l.played),
    bonusPaid: Boolean(read(paidKey(subject, childId, day))),
    bonus: lessonStars(subject).todaysSetDone,
  };
}

// For the lesson screen: today's stored set for a year (null if the board has not set one today).
export function storedToday(subject, childId, year, day = localDay()) {
  const saved = read(key(subject, childId, day, year));
  return saved && Array.isArray(saved.topics) ? { day, ...saved } : null;
}

// Would finishing this lesson complete today's set (and the bonus is not paid yet)?
export function completesToday(subject, childId, year, topicId, day = localDay()) {
  const saved = storedToday(subject, childId, year, day);
  if (!saved || !saved.topics.includes(topicId) || read(paidKey(subject, childId, day))) return false;
  return saved.topics.every((t) => t === topicId || saved.played.includes(t));
}

// Record that a lesson in today's set was played to the end.
export function markPlayed(subject, childId, year, topicId, day = localDay()) {
  const k = key(subject, childId, day, year);
  const saved = read(k);
  if (!saved || !saved.topics.includes(topicId) || saved.played.includes(topicId)) return;
  saved.played.push(topicId);
  write(k, saved);
}

// The daily bonus as a star row for the saving payload (fixed id: one per child, subject and day).
export function todayBonusFor(subject, childId, day = localDay()) {
  return { id: fixedId(`${childId}|today-set${tag(subject)}|${day}`), amount: lessonStars(subject).todaysSetDone, ref: `today.${subject}.${day}` };
}

export function markBonusPaid(subject, childId, day = localDay()) {
  write(paidKey(subject, childId, day), true);
}
