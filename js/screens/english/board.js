// The English board: the one menu behind the big blackboard in the Verbshire library.
// Question of the day, Spelling, Topic practice (choose Grammar, Punctuation or Vocabulary first), Reading (in the
// open book look) and Quick-fire.
// Each opens the normal English screen, which comes back here with Back. The mini games are the
// arcade cabinets in the room.
import { el, show, screen } from '../../ui.js';
import { icon } from '../../icons.js';
import { applyTheme } from '../../themes.js';
import { showSpelling } from './spelling.js';
import { showEnglishTopics, defaultYear } from './topics.js';
import { showEnglishQuickfire } from './quickfire.js';
import { showReading } from './reading.js';
import { switchSurface } from '../../surface.js';
import { showQotd } from '../maths/qotd.js';
import { getQotdAnswer } from '../../data/qotd.js';
import { AREAS, TOPICS, TOPIC_YEARS } from '../../content/english/topics.js';

export function showEnglishBoard(child, { onBack }) {
  applyTheme(child.theme);
  const reopen = () => showEnglishBoard(child, { onBack });
  const qotdNote = el('span', { class: 'topic-next board-qotd-note' });
  const items = [
    { name: 'Question of the day', about: 'New every day', icon: 'star', open: () => showQotd(child, { onBack: reopen, subject: 'english' }), qotd: true },
    { name: 'Spelling', about: 'Learn your words', icon: 'target', open: () => showSpelling(child, { onBack: reopen }) },
    { name: 'Topic practice', about: 'Learn step by step', icon: 'book', open: () => showEnglishAreas(child, { onBack: reopen }) },
    // Reading opens in the open book look, and the board comes back as a blackboard.
    { name: 'Reading', about: 'Stories, facts and poems', icon: 'compass', open: () => { switchSurface('book'); showReading(child, { onBack: () => { switchSurface('blackboard'); reopen(); } }); } },
    { name: 'Quick-fire', about: 'Beat the clock', icon: 'bolt', open: () => showEnglishQuickfire(child, { onBack: reopen }) },
  ];
  show(screen({ title: 'English board', onBack },
    el('div', { class: 'card board-menu' },
      el('div', { class: 'topic-list' }, ...items.map((it) => el('button', { class: `topic-row board-row${it.qotd ? ' board-qotd' : ''}`, onclick: it.open },
        el('span', { class: 'topic-mark board-icon' }, icon(it.icon)),
        el('span', { class: 'topic-name' }, it.name),
        it.qotd ? qotdNote : el('span', { class: 'board-about' }, it.about)))))));

  // "New!" until this child has answered today's English question, then a tick.
  getQotdAnswer(child.id, undefined, 'english').then((done) => {
    qotdNote.replaceChildren(done ? icon('check') : 'New!');
    qotdNote.classList.toggle('is-new', !done);
  });
}

// Topic practice starts with Grammar, Punctuation or Vocabulary, so the topic list that follows
// is short enough to fit on the board. Year chips choose Year 4 or Year 5 topics.
function showEnglishAreas(child, { onBack, year = null }) {
  applyTheme(child.theme);
  const shownYear = year || defaultYear(child);
  const reopen = () => showEnglishAreas(child, { onBack, year: shownYear });
  const count = (area) => TOPICS.filter((t) => t.year === shownYear && t.area === area).length;
  show(screen({ title: 'Topic practice', onBack },
    TOPIC_YEARS.length > 1 ? el('div', { class: 'chip-row topics-years' }, ...TOPIC_YEARS.map((y) => el('button', {
      class: 'chip', 'aria-pressed': String(y === shownYear),
      onclick: () => showEnglishAreas(child, { onBack, year: y }),
    }, `Year ${y}`))) : null,
    el('div', { class: 'card' },
      el('div', { class: 'topic-list areas-list' }, ...AREAS.map((a) => el('button', {
        class: 'topic-row',
        onclick: () => showEnglishTopics(child, { onBack: reopen, year: shownYear, area: a.key, title: a.name }),
      },
        el('span', { class: 'topic-mark' }),
        el('span', { class: 'topic-name' }, a.name),
        el('span', { class: 'board-about' }, `${count(a.key)} topics`)))))));
}
