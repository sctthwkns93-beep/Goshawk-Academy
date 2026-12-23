// The Maths board: the one menu behind the big blackboard in the Maths classroom.
// Layout "F" (agreed with Scott 19 Dec 2026): rank card, today's lesson, topic dots per area
// (tap an area for its chalk path), then free choice (Question of the day, Topic practice, Times
// tables, Quick-fire, Word problems), which earns stars only. The shared board is in
// js/screens/lessons/board.js; this file adds the Maths free choice. (The mini games are the
// arcade cabinets in the room.)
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
import { showLessonBoard } from '../lessons/board.js';
import { subjectYearFor } from '../../data/lessons.js';

export function showMathsBoard(child, { onBack, year = null } = {}) {
  showLessonBoard('maths', child, {
    title: 'Maths board', onBack, year,
    freeChoice: freeChoice,
    // Question of the day shows "New!" until this child has answered today's, then a tick.
    afterLoad: (body) => {
      const note = body.querySelector('.pm-qotd-note');
      getQotdAnswer(child.id).then((done) => {
        if (!note) return;
        note.replaceChildren(done ? icon('check') : 'New!');
        note.classList.toggle('is-new', !done);
      });
    },
  });
}

// ---------- Free choice (stars only) ----------

function freeChoice(child, reopen) {
  const qotdNote = el('span', { class: 'pm-qotd-note' });
  const items = [
    { name: 'Question of the day', icon: 'star', open: () => showQotd(child, { onBack: reopen }), qotd: true },
    { name: 'Topic practice', icon: 'book', open: () => showTopicAreas(child, { onBack: reopen }) },
    { name: 'Times tables', icon: 'target', open: () => showTimesTables(child, { onBack: reopen }) },
    { name: 'Quick-fire', icon: 'bolt', open: () => showQuickfireSetup(child, { onBack: reopen }) },
    { name: 'Word problems', icon: 'compass', open: () => showWordProblems(child, { onBack: reopen }) },
  ];
  return el('section', { class: 'pm-free', 'aria-label': 'Free choice' },
    el('div', { class: 'pm-label' },
      el('span', { class: 'pm-label-main' }, 'Free choice'),
      el('span', { class: 'pm-label-note' }, 'Always open. Right answers earn stars.')),
    el('div', { class: 'pm-free-grid' }, ...items.map((it) => el('button', { class: `pm-free-btn${it.qotd ? ' is-qotd' : ''}`, onclick: it.open },
      el('span', { class: 'pm-free-icon' }, icon(it.icon)),
      el('span', { class: 'pm-free-name' }, it.name),
      it.qotd ? qotdNote : null))));
}

// Topic practice (free choice, stars only) starts by choosing a subject area on the board (six
// rows, so every list that follows is short enough to fit without scrolling). Shape and data
// share one row. Ratio and algebra is a seventh row when the board shows Year 6.
const BOARD_AREAS = [
  { area: 'number', name: 'Number and place value' },
  { area: 'addsub', name: 'Adding and taking away' },
  { area: 'muldiv', name: 'Times and dividing' },
  { area: 'fractions', name: 'Fractions, decimals and percentages' },
  { area: 'measure', name: 'Measurement' },
  { area: 'shape,data', name: 'Shape and data' },
  { area: 'ratio', name: 'Ratio and algebra', years: [6] },
].map((a) => ({ ...a, name: a.area.includes(',') ? a.name : (AREAS.find((x) => x.key === a.area) || a).name }));

function showTopicAreas(child, { onBack }) {
  applyTheme(child.theme);
  const reopen = () => showTopicAreas(child, { onBack });
  const year = subjectYearFor('maths', child);
  const areas = BOARD_AREAS.filter((a) => !a.years || a.years.includes(year));
  show(screen({ title: 'Topic practice', onBack },
    el('div', { class: 'card' },
      el('div', { class: 'topic-list areas-list' }, ...areas.map((a) => el('button', {
        class: 'topic-row',
        onclick: () => showTopics(child, { onBack: reopen, area: a.area, title: a.name }),
      },
        el('span', { class: 'topic-mark' }),
        el('span', { class: 'topic-name' }, a.name)))))));
}
