// One Maths lesson (Maths progression Step 3, agreed with Scott 19 Dec 2026).
// Runs through the shared runner (js/engine/runner.js), so every answer type, hints, read aloud,
// the time limit and quiet hours (guardPlay), "Stop now?" and the device Back button all work as
// in Topic practice. Differences: LESSON.questions questions, all at LESSON_LEVEL (no easier or
// harder during the lesson), and a pass needs passMarkFor() right FIRST time (a right second try
// counts as wrong, as everywhere). A failed lesson can be tried again straight away.
//
// First pass: saves the pass, gives the topic's feathers and the LESSON_STARS.passed bonus once.
// Passing again: normal stars only. Playing the last of today's lessons to the end (pass or
// not) adds the daily LESSON_STARS.todaysSetDone bonus once a day (js/data/today.js).
import { el } from '../../ui.js';
import { icon, featherPicture } from '../../icons.js';
import { runActivity } from '../../engine/runner.js';
import { topicQuestion, findTopic } from '../../content/maths/topics/index.js';
import { LESSON, lessonStars, passMarkFor, feathersFor } from '../../balance.js';
import { lessonActivity, lessonLevel, lessonsFor, isPass, lessonPassFor, passId, noteLessonLocally, getLessonProgress } from '../../data/lessons.js';
import { LESSON_END } from '../../data/feedback-messages.js';
import { localDay } from '../../data/progress.js';
import { completesToday, markPlayed, todayBonusFor, markBonusPaid } from '../../data/today.js';

const SUBJECT = 'maths';

// progress: from getLessonProgress (the board passes it; fetched here if not given).
// onExit: Finish, Back and "Stop now?" all go here.
export async function startLesson(child, topicId, { progress = null, onExit } = {}) {
  const stars = lessonStars(SUBJECT);
  const topic = findTopic(topicId);
  if (!topic) { onExit(); return; }
  const known = progress || await getLessonProgress(SUBJECT, child.id);
  const id = passId(topicId);
  const alreadyPassed = known.passed.has(id);
  const best = known.best.get(topicId) || 0;
  const yearLessons = lessonsFor(SUBJECT, topic.year);
  const passedInYear = yearLessons.filter((l) => known.passed.has(l.id)).length;
  const passMark = passMarkFor(LESSON.questions);
  const day = localDay();
  const playedToEnd = (finished, total) => finished && total === LESSON.questions;

  function outcome({ right, total, finished }) {
    const passed = finished && total === LESSON.questions && isPass(right, LESSON.questions);
    const first = passed && !alreadyPassed;
    const feathers = first ? feathersFor(passedInYear + 1, yearLessons.length) - feathersFor(passedInYear, yearLessons.length) : 0;
    const details = { year: topic.year, score: right, passed, passMark };
    const setDone = playedToEnd(finished, total) && completesToday(SUBJECT, child.id, topic.year, topicId, day);
    let title = LESSON_END.notYet;
    if (passed) title = first ? LESSON_END.pass : LESSON_END.passAgain;
    else if (right === passMark - 1) title = LESSON_END.close;
    let line;
    if (first) line = el('p', { class: 'end-feathers' }, featherPicture('end-feather'), `+${feathers} feathers`);
    else if (passed) line = el('p', { class: 'end-note' }, 'You have already passed this lesson.');
    else line = el('p', { class: 'end-note', 'data-audio-id': 'lesson.need' }, `You need ${passMark} right first time to pass.`);
    const lines = [line];
    if (setDone) lines.push(el('p', { class: 'end-today', 'data-audio-id': 'lesson.today_done' }, icon('check'), `Today's lessons done! +${stars.todaysSetDone} bonus stars`));
    const payload = passed ? { lessonPass: lessonPassFor(SUBJECT, child.id, topicId), details } : { details };
    if (setDone) payload.extraStars = [todayBonusFor(SUBJECT, child.id, day)];
    return {
      title: title.text,
      titleId: title.id,
      lines,
      bonusStars: (first ? stars.passed : 0) + (setDone ? stars.todaysSetDone : 0),
      againLabel: passed ? 'Play again' : 'Have another go',
      payload,
    };
  }

  return runActivity({
    child,
    subject: SUBJECT,
    activity: lessonActivity(SUBJECT),
    title: topic.name,
    topicId,
    mode: 'practice',
    count: LESSON.questions,
    adaptive: false,
    level: lessonLevel(SUBJECT),
    saveLevels: {}, // a lesson never changes the topic's level
    best,
    details: { lesson: true },
    nextQuestion: ({ level }) => topicQuestion(topic, level),
    result: outcome,
    onFinish: ({ right, total }) => {
      const passed = total === LESSON.questions && isPass(right, LESSON.questions);
      if (total === LESSON.questions) {
        const setDone = completesToday(SUBJECT, child.id, topic.year, topicId, day);
        markPlayed(SUBJECT, child.id, topic.year, topicId, day);
        if (setDone) markBonusPaid(SUBJECT, child.id, day);
      }
      noteLessonLocally(SUBJECT, child.id, topicId, right, passed);
      if (passed) known.passed.add(id);
      if (right > best) known.best.set(topicId, right);
    },
    // Play again starts fresh, knowing this result, so a second pass never shows the bonus again.
    playAgain: () => startLesson(child, topicId, { progress: known, onExit }),
    onExit,
  });
}
