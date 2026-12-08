// Runs an activity: shows questions one at a time, checks answers, gives feedback,
// then shows the end screen. Shared by every subject.
//
// runActivity({
//   child, subject: 'maths', activity: 'practice', title: 'Adding',
//   topicId: 'maths.y4.addition',
//   mode: 'practice' (untimed, hint then explanation) or 'quickfire' (one try, moves on),
//   count: 10,                     number of questions
//   secondsPerQuestion: 6,         optional time limit per question (quick-fire only)
//   startLevel: 3,                 difficulty to start at (1 to 10)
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
import { PRAISE, TRY_AGAIN, ANSWER_IS, TIME_UP, END_MESSAGES, pick } from '../data/feedback-messages.js';

const PAUSE_CORRECT = { practice: 1200, quickfire: 600 };
const PAUSE_WRONG_QUICKFIRE = 1800;

export function runActivity(config) {
  const { child, mode = 'practice', count = 10 } = config;
  applyTheme(child.theme);

  const state = {
    index: 0,
    level: config.startLevel || 1,
    results: [],
    startedAt: new Date(),
    finished: false,
  };
  let cleanup = () => {};

  function stop() {
    cleanup();
    cleanup = () => {};
  }

  async function exit() {
    const sure = await confirmBox({
      title: 'Stop now?',
      text: 'You can come back and try again any time.',
      confirmLabel: 'Stop',
      cancelLabel: 'Keep going',
    });
    if (!sure) return;
    stop();
    state.finished = true;
    config.onExit();
  }

  function askNext() {
    stop();
    if (state.index >= count) { finish(); return; }
    const question = config.nextQuestion({ index: state.index, level: state.level });
    showQuestion(question);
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
          el('p', { class: 'question-prompt' }, q.prompt)),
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
      state.results.push({
        questionId: q.id,
        topicId: q.topicId,
        level: q.level ?? state.level,
        correct,
        attempts,
        timeMs: Math.round(performance.now() - shownAt),
      });
    }

    function next(delay) {
      timer = setTimeout(() => { state.index += 1; askNext(); }, delay);
    }

    function say(cls, ...content) {
      feedback.className = `feedback ${cls}`;
      feedback.replaceChildren(...content);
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
        say('feedback-hint',
          el('p', { class: 'feedback-title', 'data-audio-id': TRY_AGAIN.id }, TRY_AGAIN.text),
          q.hint ? el('p', { class: 'feedback-text' }, q.hint) : null);
        return;
      }

      done = true;
      input.lock();
      record(false);
      say('feedback-wrong',
        el('p', { class: 'feedback-answer' }, `${ANSWER_IS.text} ${answerText(q)}`),
        q.explanation ? el('p', { class: 'feedback-text' }, q.explanation) : null,
        el('button', { class: 'btn', onclick: () => { state.index += 1; askNext(); } }, 'Next'));
    }
  }

  function finish() {
    stop();
    state.finished = true;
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

    if (config.onFinish) config.onFinish({ ...state, right, total });
  }

  askNext();
}
