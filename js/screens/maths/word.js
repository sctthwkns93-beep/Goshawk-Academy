// Word problems: choose a year, then a round of problems that adapts as you go.
import { el, show, screen } from '../../ui.js';
import { icon } from '../../icons.js';
import { applyTheme } from '../../themes.js';
import { runActivity } from '../../engine/runner.js';
import { WORD_YEARS, wordProblem } from '../../content/maths/word-problems.js';
import { TOPIC_START_LEVEL, TOPIC_EXPECTED_LEVEL } from '../../content/maths/topics/index.js';

const ROUND = 8;

export function showWordProblems(child, { onBack, year = null }) {
  applyTheme(child.theme);
  const shown = year || (WORD_YEARS.includes(child.year_group) ? child.year_group : WORD_YEARS.reduce((b, y) => (Math.abs(y - child.year_group) < Math.abs(b - child.year_group) ? y : b), WORD_YEARS[0]));
  const reopen = () => showWordProblems(child, { onBack, year: shown });

  function start() {
    const recent = [];
    runActivity({
      child, subject: 'maths', activity: 'word_problems', topicId: `maths.word.y${shown}`,
      topic: { startLevel: TOPIC_START_LEVEL, expectedLevels: { 2: TOPIC_EXPECTED_LEVEL, 3: TOPIC_EXPECTED_LEVEL, 4: TOPIC_EXPECTED_LEVEL, 5: TOPIC_EXPECTED_LEVEL, 6: TOPIC_EXPECTED_LEVEL } },
      mode: 'practice', count: ROUND,
      nextQuestion: ({ level }) => {
        const q = wordProblem(shown, level, recent);
        recent.push(q.templateId);
        return q;
      },
      onExit: reopen,
    });
  }

  show(screen({ title: 'Word problems', onBack },
    el('div', { class: 'chip-row topics-years' }, ...WORD_YEARS.map((y) => el('button', {
      class: 'chip', 'aria-pressed': String(y === shown), onclick: () => showWordProblems(child, { onBack, year: y }),
    }, `Year ${y}`))),
    el('div', { class: 'card qf-card' },
      el('p', { class: 'lead centre-text' }, `${ROUND} problems about shopping, baking, journeys and more.`),
      el('p', { class: 'muted centre-text' }, 'Read each one carefully. Tap the speaker to hear it. They get harder or easier as you go.'),
      el('button', { class: 'btn btn-wide btn-big', onclick: start }, icon('compass'), el('span', {}, 'Start')))));
}
