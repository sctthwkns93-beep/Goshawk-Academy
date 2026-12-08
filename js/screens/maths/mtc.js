// Times tables page: the full check (like the Year 4 MTC) and practice for one table.
import { el, show, screen } from '../../ui.js';
import { icon } from '../../icons.js';
import { applyTheme } from '../../themes.js';
import { runActivity } from '../../engine/runner.js';
import { getBestScore } from '../../data/progress.js';
import { MTC_QUESTIONS, MTC_SECONDS, MTC_PAUSE, TABLES, makeMtc, makeTablePractice } from '../../content/maths/tables.js';

export function showTimesTables(child, { onBack }) {
  applyTheme(child.theme);
  const reopen = () => showTimesTables(child, { onBack });
  const bestNote = el('p', { class: 'qf-best' });
  let best = null;

  function startCheck() {
    const questions = makeMtc();
    runActivity({
      child,
      subject: 'maths',
      activity: 'mtc',
      topicId: 'maths.mtc',
      mode: 'quickfire',
      count: MTC_QUESTIONS,
      secondsPerQuestion: MTC_SECONDS,
      silent: true,
      pauseSeconds: MTC_PAUSE,
      review: true,
      perfectBonus: true,
      adaptive: false,
      best: typeof best === 'number' ? best : undefined,
      nextQuestion: ({ index }) => questions[index],
      onExit: reopen,
    });
  }

  function practise(table) {
    const questions = makeTablePractice(table);
    runActivity({
      child,
      subject: 'maths',
      activity: 'tables_practice',
      topicId: `maths.tables.t${table}`,
      mode: 'practice',
      count: questions.length,
      adaptive: false,
      details: { table },
      nextQuestion: ({ index }) => questions[index],
      onExit: reopen,
    });
  }

  show(screen({ title: 'Times tables', onBack },
    el('div', { class: 'card qf-card' },
      el('h2', {}, 'Times tables check'),
      el('p', { class: 'lead' }, `${MTC_QUESTIONS} questions. ${MTC_SECONDS} seconds each. Type your answer and press Check.`),
      el('p', { class: 'muted' }, 'Just like the real check, you will see your answers at the end.'),
      bestNote,
      el('button', { class: 'btn btn-wide btn-big', onclick: startCheck }, icon('target'), el('span', {}, 'Start the check'))),
    el('div', { class: 'card qf-card' },
      el('h2', {}, 'Practise a table'),
      el('div', { class: 'table-grid' }, ...TABLES.map((t) => el('button', { class: 'table-btn', onclick: () => practise(t), 'aria-label': `Practise the ${t} times table` }, `${t}×`))))));

  getBestScore({ childId: child.id, activity: 'mtc' }).then((score) => {
    best = score;
    if (score) bestNote.replaceChildren(icon('star'), `Your best: ${score} out of ${MTC_QUESTIONS}`);
    else if (score === 0) bestNote.replaceChildren('No score yet. Have a go!');
  });
}
