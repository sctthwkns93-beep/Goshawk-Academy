// Which subject the school points a child to next ("Next lesson" button and gold arrow, Scott,
// 21 Dec 2026): a subject whose lessons for today are not all played. One already started today comes
// first, then the subjects take turns to lead, a different one each day. Null when today's lessons
// are done in every subject (or the year is mastered), so nobody is nagged to carry on.
import { SUBJECT_IDS, lessonSubject, getLessonProgress, yearSummary, subjectYearFor } from './lessons.js';
import { getToday } from './today.js';
import { localDay } from './progress.js';

// { subject, name, lesson: the lesson's name, room }
const ROOM = { maths: 'sumerset', english: 'verbshire', science: 'fossil_falls' };

export async function nextLesson(child, now = new Date()) {
  const day = localDay(now);
  const first = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000) % SUBJECT_IDS.length;
  const order = [...SUBJECT_IDS.slice(first), ...SUBJECT_IDS.slice(0, first)];
  const open = (await Promise.all(order.map(async (subject) => {
    const progress = await getLessonProgress(subject, child.id);
    // Offline with nothing kept on this device: do not guess, or it would fix today's set wrongly.
    if (progress.offline && !progress.passed.size) return null;
    const { lessons } = getToday(child.id, yearSummary(subject, progress, subjectYearFor(subject, child)), day);
    const todo = lessons.find((l) => !l.played);
    return todo ? { subject, name: lessonSubject(subject).name, lesson: todo.name, room: ROOM[subject], started: lessons.some((l) => l.played) } : null;
  }))).filter(Boolean);
  return open.find((o) => o.started) || open[0] || null;
}
