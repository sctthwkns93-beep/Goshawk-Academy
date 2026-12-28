// One lesson in any subject (Maths progression Step 3, agreed with Scott 19 Dec 2026; shared by
// English and Science the same day).
// Runs through the shared runner (js/engine/runner.js), so every answer type, hints, read aloud,
// the time limit and quiet hours (guardPlay), "Stop now?" and the device Back button all work as
// in Topic practice. Differences: LESSON.questions questions, all at the subject's lesson level (no easier or
// harder during the lesson), and a pass needs passMarkFor() right FIRST time (a right second try
// counts as wrong, as everywhere). A failed lesson can be tried again straight away.
//
// First pass: saves the pass, gives the topic's feathers and the LESSON_STARS.passed bonus once.
// Passing again: normal stars only. Playing the last of today's lessons to the end (pass or
// not) adds the daily LESSON_STARS.todaysSetDone bonus once a day (js/data/today.js).
import { el, show, screen, message } from '../../ui.js';
import { icon, featherPicture, rankPicture } from '../../icons.js';
import { runActivity } from '../../engine/runner.js';
import { LESSON, lessonStars, passMarkFor, feathersFor, rankFor } from '../../balance.js';
import { treasuresWaiting } from '../../data/treasure-hunt.js';
import { treasureIsOut } from '../../data/hunts.js';
import { lessonSubject, lessonActivity, lessonLevel, lessonsFor, isPass, lessonPassFor, passId, noteLessonLocally, getLessonProgress, yearSummary } from '../../data/lessons.js';
import { lessonRunOptions, lessonBlocked, lessonSurface } from './options.js';
import { switchSurface } from '../../surface.js';
import { missedQuestions, keepMissed } from '../../data/missed.js';
import { playFanfare } from '../../engine/sounds.js';
import { LESSON_END } from '../../data/feedback-messages.js';
import { localDay } from '../../data/progress.js';
import { storedToday, completesToday, markPlayed, todayBonusFor, markBonusPaid } from '../../data/today.js';

// progress: from getLessonProgress (the board passes it; fetched here if not given).
// onExit: Finish, Back and "Stop now?" all go here.
export async function startLesson(subject, child, topicId, { progress = null, onExit } = {}) {
  const S = lessonSubject(subject);
  const stars = lessonStars(subject);
  const seen = new Set(); // questions already used in this play (English and Science banks)
  const topic = S.findTopic(topicId);
  if (!topic) { onExit(); return; }
  const blocked = lessonBlocked(topic);
  if (blocked) { show(screen({ title: topic.name, onBack: onExit }, message(blocked, 'info'))); return; }
  const extra = lessonRunOptions(topic);
  const look = lessonSurface(topic);
  if (look) switchSurface(look);
  const leave = () => { if (look) switchSurface('blackboard'); onExit(); };
  const known = progress || await getLessonProgress(subject, child.id);
  const id = passId(topicId);
  const alreadyPassed = known.passed.has(id);
  const best = known.best.get(topicId) || 0;
  const yearLessons = lessonsFor(subject, topic.year);
  const passedInYear = yearLessons.filter((l) => known.passed.has(l.id)).length;
  const passMark = passMarkFor(LESSON.questions);
  const day = localDay();
  const playedToEnd = (finished, total) => finished && total === LESSON.questions;

  // The rank this first pass would move the child up to, or null.
  const rankNow = rankFor(feathersFor(passedInYear, yearLessons.length));
  const rankThen = rankFor(feathersFor(passedInYear + 1, yearLessons.length));
  const newRank = !alreadyPassed && rankThen !== rankNow ? rankThen : null;

  // Questions missed last time come first (js/data/missed.js), then new ones.
  const again = topic.kind ? [] : missedQuestions(child.id, topicId);
  const asked = new Map(); // every question asked this time, by id
  function nextQuestion({ level, index }) {
    const old = again.shift();
    const q = old ? { ...old, again: true } : S.question(topic, level, seen, index);
    asked.set(q.id, q);
    return q;
  }

  function outcome({ right, total, finished }) {
    const passed = finished && total === LESSON.questions && isPass(right, LESSON.questions);
    const first = passed && !alreadyPassed;
    const feathers = first ? feathersFor(passedInYear + 1, yearLessons.length) - feathersFor(passedInYear, yearLessons.length) : 0;
    const details = { year: topic.year, score: right, passed, passMark };
    const setDone = playedToEnd(finished, total) && completesToday(subject, child.id, topic.year, topicId, day);
    let title = LESSON_END.notYet;
    if (passed) title = first ? LESSON_END.pass : LESSON_END.passAgain;
    else if (right === passMark - 1) title = LESSON_END.close;
    let line;
    if (first) line = el('p', { class: 'end-feathers' }, featherPicture('end-feather'), `+${feathers} feathers`);
    else if (passed) line = el('p', { class: 'end-note' }, 'You have already passed this lesson.');
    else line = el('p', { class: 'end-note', 'data-audio-id': 'lesson.need' }, `You need ${passMark} right first time to pass.`);
    const lines = [line];
    if (setDone) lines.push(el('p', { class: 'end-today', 'data-audio-id': 'lesson.today_done' }, icon('check'), `Today's lessons done! +${stars.todaysSetDone} bonus stars`));
    if (first && newRank) {
      lines.push(el('div', { class: 'end-rank', role: 'status' },
        rankPicture(newRank.id, 'end-rank-pic'),
        el('div', {}, el('p', { class: 'end-rank-up' }, 'New rank!'), el('p', { class: 'end-rank-name' }, `${S.name}: ${newRank.name}`))));
    }
    const payload = passed ? { lessonPass: lessonPassFor(subject, child.id, topicId), details } : { details };
    if (setDone) payload.extraStars = [todayBonusFor(subject, child.id, day)];
    return {
      title: title.text,
      titleId: title.id,
      lines,
      bonusStars: (first ? stars.passed : 0) + (setDone ? stars.todaysSetDone : 0),
      againLabel: passed ? 'Play again' : 'Have another go',
      payload,
    };
  }

  // The lesson to go on to from the end screen: the other one of today's, or after a pass the next
  // in the year. Null when there is none (Scott, 26 Dec 2026).
  function nextUp({ passed }) {
    const canPlay = (t) => t !== topicId && S.findTopic(t) && !lessonBlocked(S.findTopic(t));
    const today = storedToday(subject, child.id, topic.year, day);
    let next = today && today.topics.find((t) => !today.played.includes(t) && !known.passed.has(passId(t)) && canPlay(t));
    if (!next && passed) {
      const after = yearSummary(subject, known, topic.year).next;
      if (after && canPlay(after.topicId)) next = after.topicId;
    }
    if (!next) return null;
    return {
      main: passed, // after a lesson not passed, "Have another go" stays the main button
      start: () => {
        if (look) switchSurface('blackboard');
        startLesson(subject, child, next, { progress: known, onExit });
      },
    };
  }

  return runActivity({
    child,
    subject: subject,
    activity: lessonActivity(subject),
    title: topic.name,
    topicId,
    mode: 'practice',
    count: LESSON.questions,
    adaptive: false,
    level: lessonLevel(subject),
    saveLevels: {}, // a lesson never changes the topic's level
    best,
    speaker: extra.speaker,
    review: extra.review,
    reviewCard: extra.reviewCard,
    perRight: extra.perRight,
    details: { lesson: true, ...(extra.details || {}) },
    nextQuestion,
    result: outcome,
    onFinish: ({ right, total, results }) => {
      const passed = total === LESSON.questions && isPass(right, LESSON.questions);
      if (total === LESSON.questions) {
        const setDone = completesToday(subject, child.id, topic.year, topicId, day);
        markPlayed(subject, child.id, topic.year, topicId, day);
        if (setDone) markBonusPaid(subject, child.id, day);
      }
      if (!topic.kind) {
        const missed = passed ? [] : results.filter((r) => !r.correct).map((r) => asked.get(r.questionId)).filter(Boolean);
        keepMissed(child.id, topicId, missed.map(({ again: _, ...q }) => q));
      }
      if (passed && newRank) setTimeout(playFanfare, 600);
      noteLessonLocally(subject, child.id, topicId, right, passed);
      if (passed) known.passed.add(id);
      if (right > best) known.best.set(topicId, right);
      return nextUp({ passed });
    },
    // A first pass may have hidden a lost treasure in the school: say so, but not where.
    onSaved: async (card) => {
      if (alreadyPassed || !known.passed.has(id)) return;
      try {
        const waiting = await treasuresWaiting(child.id);
        if (!waiting.some((w) => w.passId === id)) return;
        // It may have to wait its turn (js/data/hunts.js).
        const out = await treasureIsOut(child);
        card.querySelector('.end-actions').before(el('p', { class: 'end-treasure', role: 'status', 'data-audio-id': out ? 'lesson.treasure' : 'lesson.treasure.waiting' },
          out ? 'Something is sparkling somewhere in the school!' : 'You have won a lost treasure! It will start sparkling once you have found everything else hidden in the school.'));
      } catch { /* it is still there next time the school opens */ }
    },
    // Play again starts fresh, knowing this result, so a second pass never shows the bonus again.
    playAgain: () => startLesson(subject, child, topicId, { progress: known, onExit }),
    onExit: leave,
  });
}
