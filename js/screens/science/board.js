// The Science board: the one menu behind the big blackboard in the Fossil Falls lab.
// Question of the day (shared with Maths, its own Science questions), Topic practice (choose a
// unit first), Quick-fire and Sort it. Each opens the
// normal Science screen, which comes back here with Back. The Science games join
// when they are built (Science part D).
import { el, show, screen } from '../../ui.js';
import { icon } from '../../icons.js';
import { applyTheme } from '../../themes.js';
import { showScienceTopics, defaultYear } from './topics.js';
import { showScienceQuickfire } from './quickfire.js';
import { showSortUnits } from './sort.js';
import { unitsFor, TOPICS, TOPIC_YEARS } from '../../content/science/topics.js';
import { showQotd } from '../maths/qotd.js';
import { getQotdAnswer } from '../../data/qotd.js';

export function showScienceBoard(child, { onBack }) {
  applyTheme(child.theme);
  const reopen = () => showScienceBoard(child, { onBack });
  const qotdNote = el('span', { class: 'topic-next board-qotd-note' });
  const items = [
    { name: 'Question of the day', about: 'New every day', icon: 'star', open: () => showQotd(child, { onBack: reopen, subject: 'science' }), qotd: true },
    { name: 'Topic practice', about: 'Learn step by step', icon: 'book', open: () => showScienceAreas(child, { onBack: reopen }) },
    { name: 'Quick-fire', about: 'Beat the clock', icon: 'bolt', open: () => showScienceQuickfire(child, { onBack: reopen }) },
    { name: 'Sort it', about: 'Group them up', icon: 'target', open: () => showSortUnits(child, { onBack: reopen }) },
  ];
  show(screen({ title: 'Science board', onBack },
    el('div', { class: 'card board-menu' },
      el('div', { class: 'topic-list' }, ...items.map((it) => el('button', { class: `topic-row board-row${it.qotd ? ' board-qotd' : ''}`, onclick: it.open },
        el('span', { class: 'topic-mark board-icon' }, icon(it.icon)),
        el('span', { class: 'topic-name' }, it.name),
        it.qotd ? qotdNote : el('span', { class: 'board-about' }, it.about)))))));

  // "New!" until this child has answered today's Science question, then a tick.
  getQotdAnswer(child.id, undefined, 'science').then((done) => {
    qotdNote.replaceChildren(done ? icon('check') : 'New!');
    qotdNote.classList.toggle('is-new', !done);
  });
}

// Topic practice starts by choosing one of the year's five units, so every topic list that
// follows is short enough to fit without scrolling. Year 4 and Year 5 have different units,
// so the Year chips change the list.
function showScienceAreas(child, { onBack, year = null }) {
  applyTheme(child.theme);
  const shownYear = year || defaultYear(child);
  const reopen = () => showScienceAreas(child, { onBack, year: shownYear });
  const count = (unit) => TOPICS.filter((t) => t.year === shownYear && t.unit === unit).length;
  show(screen({ title: 'Topic practice', onBack },
    TOPIC_YEARS.length > 1 ? el('div', { class: 'chip-row topics-years' }, ...TOPIC_YEARS.map((y) => el('button', {
      class: 'chip', 'aria-pressed': String(y === shownYear),
      onclick: () => showScienceAreas(child, { onBack, year: y }),
    }, `Year ${y}`))) : null,
    el('div', { class: 'card' },
      el('div', { class: 'topic-list areas-list' }, ...unitsFor(shownYear).map((u) => el('button', {
        class: 'topic-row',
        onclick: () => showScienceTopics(child, { onBack: reopen, year: shownYear, area: u.key, title: u.short }),
      },
        el('span', { class: 'topic-mark' }),
        el('span', { class: 'topic-name' }, u.short),
        el('span', { class: 'board-about' }, count(u.key) === 1 ? '1 topic' : `${count(u.key)} topics`)))))));
}
