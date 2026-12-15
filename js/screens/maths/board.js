// The Maths board: the one menu behind the big blackboard in the Sumerset classroom.
// Four ways in: Topic practice, Times tables, Quick-fire and Word problems. Each opens the normal
// screen, which comes back here with Back. (The mini games are the arcade cabinets in the room.)
import { el, show, screen } from '../../ui.js';
import { icon } from '../../icons.js';
import { applyTheme } from '../../themes.js';
import { showQuickfireSetup } from './quickfire.js';
import { showTimesTables } from './mtc.js';
import { showTopics } from './topics.js';
import { showWordProblems } from './word.js';
import { AREAS } from '../../content/maths/topics/index.js';
import { showQotd } from './qotd.js';
import { getQotdAnswer } from '../../data/qotd.js';

export function showMathsBoard(child, { onBack }) {
  applyTheme(child.theme);
  const reopen = () => showMathsBoard(child, { onBack });
  const qotdNote = el('span', { class: 'topic-next board-qotd-note' });

  const items = [
    { name: 'Question of the day', about: 'New every day', icon: 'star', open: () => showQotd(child, { onBack: reopen }), qotd: true },
    { name: 'Topic practice', about: 'Learn step by step', icon: 'book', open: () => showTopicAreas(child, { onBack: reopen }) },
    { name: 'Times tables', about: 'Check and practise', icon: 'target', open: () => showTimesTables(child, { onBack: reopen }) },
    { name: 'Quick-fire', about: 'Beat the clock', icon: 'bolt', open: () => showQuickfireSetup(child, { onBack: reopen }) },
    { name: 'Word problems', about: 'Maths in real life', icon: 'compass', open: () => showWordProblems(child, { onBack: reopen }) },
  ];

  show(screen({ title: 'Maths board', onBack },
    el('div', { class: 'card board-menu' },
      el('div', { class: 'topic-list' }, ...items.map((it) => el('button', { class: `topic-row board-row${it.qotd ? ' board-qotd' : ''}`, onclick: it.open },
        el('span', { class: 'topic-mark board-icon' }, icon(it.icon)),
        el('span', { class: 'topic-name' }, it.name),
        it.qotd ? qotdNote : el('span', { class: 'board-about' }, it.about)))))));

  // Question of the day shows "New!" until this child has answered today's, then a tick.
  getQotdAnswer(child.id).then((done) => {
    qotdNote.replaceChildren(done ? icon('check') : 'New!');
    qotdNote.classList.toggle('is-new', !done);
  });
}

// Topic practice starts by choosing a subject area on the board (six rows, so every list that
// follows is short enough to fit without scrolling). Shape and data share one row.
const BOARD_AREAS = [
  { area: 'number', name: 'Number and place value' },
  { area: 'addsub', name: 'Adding and taking away' },
  { area: 'muldiv', name: 'Times and dividing' },
  { area: 'fractions', name: 'Fractions, decimals and percentages' },
  { area: 'measure', name: 'Measurement' },
  { area: 'shape,data', name: 'Shape and data' },
].map((a) => ({ ...a, name: a.area.includes(',') ? a.name : (AREAS.find((x) => x.key === a.area) || a).name }));

function showTopicAreas(child, { onBack }) {
  applyTheme(child.theme);
  const reopen = () => showTopicAreas(child, { onBack });
  show(screen({ title: 'Topic practice', onBack },
    el('div', { class: 'card' },
      el('div', { class: 'topic-list areas-list' }, ...BOARD_AREAS.map((a) => el('button', {
        class: 'topic-row',
        onclick: () => showTopics(child, { onBack: reopen, area: a.area, title: a.name }),
      },
        el('span', { class: 'topic-mark' }),
        el('span', { class: 'topic-name' }, a.name)))))));
}
