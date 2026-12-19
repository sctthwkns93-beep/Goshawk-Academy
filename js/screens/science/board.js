// The Science board: the one menu behind the big blackboard in the Science lab.
// Same layout as the Maths board (Science progression, 19 Dec 2026): rank card, today's lesson,
// dots per unit (tap a unit for its chalk path), then free choice, which earns stars only:
// Question of the day, Topic practice, Quick-fire and Sort it. The shared board is in
// js/screens/lessons/board.js. The Science mini games are the arcade cabinets in the room.
import { el, show, screen } from '../../ui.js';
import { icon } from '../../icons.js';
import { applyTheme } from '../../themes.js';
import { showScienceTopics } from './topics.js';
import { showScienceQuickfire } from './quickfire.js';
import { showSortUnits } from './sort.js';
import { unitsFor, TOPICS } from '../../content/science/topics.js';
import { showQotd } from '../maths/qotd.js';
import { getQotdAnswer } from '../../data/qotd.js';
import { showLessonBoard } from '../lessons/board.js';
import { subjectYearFor } from '../../data/lessons.js';

export function showScienceBoard(child, { onBack, year = null } = {}) {
  showLessonBoard('science', child, {
    title: 'Science board', onBack, year,
    freeChoice,
    // Question of the day shows "New!" until this child has answered today's, then a tick.
    afterLoad: (body) => {
      const note = body.querySelector('.pm-qotd-note');
      getQotdAnswer(child.id, undefined, 'science').then((done) => {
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
    { name: 'Question of the day', icon: 'star', open: () => showQotd(child, { onBack: reopen, subject: 'science' }), qotd: true },
    { name: 'Topic practice', icon: 'book', open: () => showScienceAreas(child, { onBack: reopen }) },
    { name: 'Quick-fire', icon: 'bolt', open: () => showScienceQuickfire(child, { onBack: reopen }) },
    { name: 'Sort it', icon: 'target', open: () => showSortUnits(child, { onBack: reopen }) },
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

// Topic practice starts by choosing one of the year's five units, so every topic list that
// follows is short enough to fit without scrolling. It uses the year chosen on the Science board.
function showScienceAreas(child, { onBack }) {
  applyTheme(child.theme);
  const shownYear = subjectYearFor('science', child);
  const reopen = () => showScienceAreas(child, { onBack });
  const count = (unit) => TOPICS.filter((t) => t.year === shownYear && t.unit === unit).length;
  show(screen({ title: 'Topic practice', onBack },
    el('div', { class: 'card' },
      el('div', { class: 'topic-list areas-list' }, ...unitsFor(shownYear).map((u) => el('button', {
        class: 'topic-row',
        onclick: () => showScienceTopics(child, { onBack: reopen, year: shownYear, area: u.key, title: u.short }),
      },
        el('span', { class: 'topic-mark' }),
        el('span', { class: 'topic-name' }, u.short),
        el('span', { class: 'board-about' }, count(u.key) === 1 ? '1 topic' : `${count(u.key)} topics`)))))));
}
