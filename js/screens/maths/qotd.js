// Question of the day on the Maths board, the Science board (subject: 'science') and the
// English board (subject: 'english'). One question a day; each child answers it once.
// After answering (or coming back later the same day) the child sees their answer, the right
// answer and why. Uses the normal question and answer styles, so it suits every surface.
import { el, show, screen } from '../../ui.js';
import { icon } from '../../icons.js';
import { applyTheme } from '../../themes.js';
import { canSpeak, speak, spokenForm } from '../../engine/voice.js';
import { playCorrect, playWrong } from '../../engine/sounds.js';
import { questionForDay as mathsQuestion } from '../../content/maths/qotd.js';
import { questionForDay as scienceQuestion } from '../../content/science/qotd.js';
import { questionForDay as englishQuestion } from '../../content/english/qotd.js';
import { getQotdAnswer, saveQotdAnswer } from '../../data/qotd.js';
import { createWorkings } from '../../engine/workings.js';
import { newId } from './games/kit.js';

const QUESTION_FOR = { maths: mathsQuestion, science: scienceQuestion, english: englishQuestion };

export function showQotd(child, { onBack, subject = 'maths' }) {
  applyTheme(child.theme);
  const startedAt = new Date();
  const q = QUESTION_FOR[subject](startedAt);
  const answers = el('div', { class: 'answer-grid qotd-answers' });
  const result = el('div', { class: 'qotd-result' });

  const body = el('div', { class: 'activity-body qotd-body' },
    el('div', { class: 'question-card', 'data-question-id': q.id },
      el('div', { class: 'question-line' },
        el('p', { class: `question-prompt${q.prompt.length > 40 ? ' question-long' : ''}` }, q.prompt),
        canSpeak() ? el('button', { class: 'speak-btn', 'aria-label': 'Read aloud', onclick: () => speak(spokenForm(q.prompt)) }, icon('speaker')) : null)),
    answers,
    result);
  show(screen({ title: 'Question of the day', onBack }, body));

  getQotdAnswer(child.id, undefined, subject).then((done) => {
    if (done) return showDone(done, false);
    if (subject === 'maths') createWorkings(body);
    answers.replaceChildren(...q.options.map((o) => el('button', { class: 'answer-btn answer-choice', onclick: () => pick(o) }, o)));
  });

  function pick(choice) {
    const correct = choice === q.answer;
    if (correct) playCorrect(); else playWrong();
    saveQotdAnswer({ child, question: q, choice, correct, sessionId: newId(), startedAt, subject });
    showDone({ choice, correct }, true);
  }

  // Show every option, marking the right one and the child's choice.
  function showDone({ choice, correct }, justNow) {
    answers.replaceChildren(...q.options.map((o) => el('button', {
      class: `answer-btn answer-choice${o === q.answer ? ' qotd-right' : ''}${o === choice && !correct ? ' qotd-wrong' : ''}`,
      disabled: true,
    }, o)));
    const title = correct ? (justNow ? 'Brilliant, that is right!' : 'You got it right today!') : `The answer is ${q.answer}.`;
    result.replaceChildren(el('div', { class: `feedback ${correct ? 'feedback-ok' : 'feedback-wrong'}` },
      el('div', { class: 'feedback-line' },
        el('div', { class: 'feedback-words' },
          el('p', { class: 'feedback-title' }, title),
          el('p', { class: 'feedback-text' }, q.why),
          el('p', { class: 'feedback-text qotd-again' }, 'A new question comes tomorrow.')),
        canSpeak() ? el('button', { class: 'speak-btn', 'aria-label': 'Read aloud', onclick: () => speak(spokenForm(`${title} ${q.why}`)) }, icon('speaker')) : null),
      el('button', { class: 'btn', onclick: onBack }, 'Back to the board')));
  }
}
