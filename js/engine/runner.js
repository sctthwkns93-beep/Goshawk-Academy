// Runs an activity: shows questions one at a time, checks answers, gives feedback,
// adjusts difficulty, saves progress, then shows the end screen. Shared by every subject.
//
// runActivity({
//   child, subject: 'maths', activity: 'practice', title: 'Adding',
//   topicId: 'maths.y4.addition',  topic the activity practises (used for saved level)
//   topic: { expectedLevels },     optional topic settings (see js/engine/adaptive.js)
//   mode: 'practice' (untimed, hint then explanation) or 'quickfire' (one try, moves on),
//   count: 10,                     number of questions
//   secondsPerQuestion: 6,         optional time limit per question (quick-fire only)
//   adaptive: true,                false = fixed difficulty (for example quick-fire by year group)
//   level: 4,                      fixed level when adaptive is false
//   nextQuestion: ({ index, level }) => question   (see js/engine/questions.js)
//   onExit: () => {}               back to the subject page
// })
import { el, show, confirmBox } from '../ui.js';
import { icon } from '../icons.js';
import { applyTheme } from '../themes.js';
import { renderAvatar } from '../avatar.js';
import { isCorrect, answerText } from './questions.js';
import { makeInput } from './inputs.js';
import { playCorrect, playWrong, playFinish } from './sounds.js';
import { createLevelTracker, expectedLevel, clampLevel } from './adaptive.js';
import { canSpeak, speak, stopSpeaking, spokenForm } from './voice.js';
import { getTopicProgress, localDay } from '../data/progress.js';
import { saveOrKeep } from '../data/outbox.js';
import { PRAISE, TRY_AGAIN, ANSWER_IS, TIME_UP, END_MESSAGES, pick } from '../data/feedback-messages.js';

const PAUSE_CORRECT = { practice: 1200, quickfire: 600 };
const PAUSE_WRONG_QUICKFIRE = 1800;

function newId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  return '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) =>
    (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16));
}

// A speaker button that reads the given text aloud.
function speakerButton(text) {
  if (!canSpeak()) return null;
  return el('button', { class: 'speak-btn', 'aria-label': 'Read aloud', onclick: () => speak(spokenForm(text)) }, icon('speaker'));
}

async function startingLevel(config) {
  const { child } = config;
  if (config.adaptive === false) return clampLevel(config.level ?? expectedLevel(child.year_group, config.topic));
  try {
    const row = await getTopicProgress(child.id, config.subject, config.topicId);
    if (row) return clampLevel(Number(row.level));
  } catch {
    // Offline: start at the expected level for the year group.
  }
  return clampLevel(expectedLevel(child.year_group, config.topic));
}

export async function runActivity(config) {
  const { child, mode = 'practice', count = 10 } = config;
  applyTheme(child.theme);
  show(el('div', { class: 'screen' }, el('main', { class: 'screen-body centre-text' }, el('p', { class: 'bar-note' }, 'Getting ready'))));

  const level = await startingLevel(config);
  const tracker = createLevelTracker(level, { quickfire: mode === 'quickfire', secondsPerQuestion: config.secondsPerQuestion });

  const state = {
    sessionId: newId(),
    index: 0,
    results: [],
    startedAt: new Date(),
    saved: false,
  };
  let cleanup = () => {};

  function stop() {
    cleanup();
    cleanup = () => {};
    stopSpeaking();
  }

  function save(finished) {
    if (state.saved || !state.results.length) return;
    state.saved = true;
    const endedAt = new Date();
    saveOrKeep({
      sessionId: state.sessionId,
      childId: child.id,
      subject: config.subject,
      activity: config.activity || mode,
      topicId: config.topicId || null,
      mode,
      finished,
      startedAt: state.startedAt.toISOString(),
      endedAt: endedAt.toISOString(),
      durationSeconds: Math.max(0, Math.round((endedAt - state.startedAt) / 1000)),
      day: localDay(state.startedAt),
      results: state.results,
      levels: config.adaptive === false || !config.topicId ? {} : { [config.topicId]: tracker.level },
    });
  }

  async function exit() {
    const sure = await confirmBox({
      title: 'Stop now?',
      text: 'Your answers so far will still count.',
      confirmLabel: 'Stop',
      cancelLabel: 'Keep going',
    });
    if (!sure) return;
    stop();
    save(false);
    config.onExit();
  }

  function askNext() {
    stop();
    if (state.index >= count) { finish(); return; }
    showQuestion(config.nextQuestion({ index: state.index, level: tracker.level }));
  }

  function showQuestion(q) {
    let attempts = 0;
    let done = false;
    let timer = null;
    let countdown = null;
    const shownAt = performance.now();

    const feedback = el('div', { class: 'feedback', 'aria-live': 'assertive' });
    const input = makeInput(q, answer);
    const timeBar = config.secondsPerQuestion ? el('div', { class: 'time-bar' }, el('span', { class: 'time-fill' })) : null;

    cleanup = () => {
      clearTimeout(timer);
      clearTimeout(countdown);
      input.destroy();
    };

    show(el('div', { class: 'screen activity' },
      el('header', { class: 'bar' },
        el('button', { class: 'icon-btn', 'aria-label': 'Stop', onclick: exit }, icon('close')),
        el('div', { class: 'activity-progress' },
          el('span', { class: 'activity-count' }, `${state.index + 1} of ${count}`),
          el('span', { class: 'progress-track' }, el('span', { class: 'progress-fill', style: `width:${(state.index / count) * 100}%` }))),
        el('span', { class: 'bar-spacer' })),
      el('main', { class: 'screen-body activity-body' },
        timeBar,
        el('div', { class: 'question-card', 'data-question-id': q.id },
          el('p', { class: 'question-prompt' }, q.prompt),
          speakerButton(q.say || q.prompt)),
        input.node,
        feedback)));

    if (timeBar) {
      // Start the shrinking bar on the next frame so the animation runs.
      const fill = timeBar.firstChild;
      fill.style.transitionDuration = `${config.secondsPerQuestion}s`;
      requestAnimationFrame(() => requestAnimationFrame(() => fill.classList.add('time-running')));
      countdown = setTimeout(() => answer(null, true), config.secondsPerQuestion * 1000);
    }

    function record(correct) {
      const result = {
        questionId: q.id,
        topicId: q.topicId || config.topicId,
        level: q.level ?? tracker.level,
        correct,
        attempts,
        timeMs: Math.round(performance.now() - shownAt),
      };
      state.results.push(result);
      if (config.adaptive !== false) tracker.add(result);
    }

    function next(delay) {
      timer = setTimeout(() => { state.index += 1; askNext(); }, delay);
    }

    function say(cls, ...content) {
      feedback.className = `feedback ${cls}`;
      feedback.replaceChildren(...content);
      feedback.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }

    // Hint or explanation panel: the text, one speaker button that reads all of it, and any buttons.
    function panel(lines, ...after) {
      const text = lines.map(([, t]) => t).join(' ');
      return [el('div', { class: 'feedback-line' },
        el('div', { class: 'feedback-words' }, ...lines.map(([cls, t, id]) => el('p', { class: cls, 'data-audio-id': id || '' }, t))),
        speakerButton(text)), ...after];
    }

    function answer(value, timedOut = false) {
      if (done) return;
      attempts += 1;
      const right = !timedOut && isCorrect(q, value);

      if (right) {
        done = true;
        clearTimeout(countdown);
        input.lock();
        playCorrect();
        const p = pick(PRAISE);
        say('feedback-ok', el('p', { class: 'feedback-title', 'data-audio-id': p.id }, p.text));
        record(true);
        next(PAUSE_CORRECT[mode] || 1200);
        return;
      }

      playWrong();

      if (mode === 'quickfire') {
        done = true;
        clearTimeout(countdown);
        input.lock();
        say('feedback-wrong',
          timedOut ? el('p', { class: 'feedback-title', 'data-audio-id': TIME_UP.id }, TIME_UP.text) : null,
          el('p', { class: 'feedback-answer' }, `${ANSWER_IS.text} ${answerText(q)}`));
        record(false);
        next(PAUSE_WRONG_QUICKFIRE);
        return;
      }

      // Practice: one more try with a hint, then the worked explanation.
      if (attempts === 1) {
        input.markWrong(value);
        input.unlock();
        say('feedback-hint', ...panel([
          ['feedback-title', TRY_AGAIN.text, TRY_AGAIN.id],
          ...(q.hint ? [['feedback-text', q.hint, `${q.id}.hint`]] : []),
        ]));
        return;
      }

      done = true;
      input.lock();
      record(false);
      say('feedback-wrong', ...panel([
        ['feedback-answer', `${ANSWER_IS.text} ${answerText(q)}`, ANSWER_IS.id],
        ...(q.explanation ? [['feedback-text', q.explanation, `${q.id}.explanation`]] : []),
      ], el('button', { class: 'btn', onclick: () => { state.index += 1; askNext(); } }, 'Next')));
    }
  }

  function finish() {
    stop();
    save(true);
    const right = state.results.filter((r) => r.correct).length;
    const total = state.results.length;
    const message = END_MESSAGES.find((m) => total && right / total >= m.min) || END_MESSAGES[END_MESSAGES.length - 1];
    playFinish();

    show(el('div', { class: 'screen activity-end' },
      el('main', { class: 'screen-body end-body' },
        renderAvatar(child.avatar, { className: 'end-goshawk' }),
        el('div', { class: 'card centre-text end-card' },
          el('h2', { class: 'end-title', 'data-audio-id': message.id }, message.text),
          el('p', { class: 'end-score' }, `You got ${right} out of ${total}`),
          el('div', { class: 'row' },
            el('button', { class: 'btn btn-ghost', onclick: config.onExit }, 'Finish'),
            el('button', { class: 'btn', onclick: () => runActivity(config) }, 'Play again'))))));

    if (config.onFinish) config.onFinish({ ...state, right, total, level: tracker.level });
  }

  askNext();
}
