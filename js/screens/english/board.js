// The English board: the one menu behind the big blackboard in the English library.
// Same layout as the Maths board (English progression, 19 Dec 2026): rank card, today's lesson,
// dots per area (Grammar, Punctuation, Vocabulary, Spelling, Reading; tap an area for its chalk
// path), then free choice, which earns stars only: Question of the day, Spelling, Topic practice
// and Quick-fire. Reading is played through its lessons (one per passage). The shared board is in
// js/screens/lessons/board.js. The mini games are the arcade cabinets in the room.
import { el, show, screen } from '../../ui.js';
import { icon } from '../../icons.js';
import { applyTheme } from '../../themes.js';
import { showSpelling } from './spelling.js';
import { showEnglishTopics } from './topics.js';
import { showEnglishQuickfire } from './quickfire.js';
import { showQotd } from '../maths/qotd.js';
import { getQotdAnswer } from '../../data/qotd.js';
import { AREAS, TOPICS } from '../../content/english/topics.js';
import { showLessonBoard } from '../lessons/board.js';
import { showAreaPath } from '../lessons/path.js';
import { startLesson } from '../lessons/lesson.js';
import { getLessonProgress, subjectYearFor } from '../../data/lessons.js';

export function showEnglishBoard(child, { onBack, year = null } = {}) {
  showLessonBoard('english', child, {
    title: 'English board', onBack, year,
    freeChoice,
    // Question of the day shows "New!" until this child has answered today's, then a tick.
    afterLoad: (body) => {
      const note = body.querySelector('.pm-qotd-note');
      getQotdAnswer(child.id, undefined, 'english').then((done) => {
        if (!note) return;
        note.replaceChildren(done ? icon('check') : 'New!');
        note.classList.toggle('is-new', !done);
      });
    },
  });
}

// The reading nook: straight to the Reading path (one lesson per passage). Each lesson plays in
// the open book look; the path itself is on the blackboard.
export async function showReadingLessons(child, { onBack }) {
  applyTheme(child.theme);
  const year = subjectYearFor('english', child);
  const reopen = () => showReadingLessons(child, { onBack });
  let progress;
  try {
    progress = await getLessonProgress('english', child.id);
  } catch {
    progress = { passed: new Set(), best: new Map(), offline: true };
  }
  showAreaPath('english', child, {
    year, area: 'reading', progress, onBack,
    open: (topicId) => startLesson('english', child, topicId, { progress, onExit: reopen }),
  });
}

// ---------- Free choice (stars only) ----------

function freeChoice(child, reopen) {
  const qotdNote = el('span', { class: 'pm-qotd-note' });
  const items = [
    { name: 'Question of the day', icon: 'star', open: () => showQotd(child, { onBack: reopen, subject: 'english' }), qotd: true },
    { name: 'Spelling', icon: 'target', open: () => showSpelling(child, { onBack: reopen }) },
    { name: 'Topic practice', icon: 'book', open: () => showEnglishAreas(child, { onBack: reopen }) },
    { name: 'Quick-fire', icon: 'bolt', open: () => showEnglishQuickfire(child, { onBack: reopen }) },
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

// Topic practice starts with Grammar, Punctuation or Vocabulary, so the topic list that follows
// is short enough to fit on the board. It uses the year chosen on the English board.
function showEnglishAreas(child, { onBack }) {
  applyTheme(child.theme);
  const shownYear = subjectYearFor('english', child);
  const reopen = () => showEnglishAreas(child, { onBack });
  const count = (area) => TOPICS.filter((t) => t.year === shownYear && t.area === area).length;
  show(screen({ title: 'Topic practice', onBack },
    el('div', { class: 'card' },
      el('div', { class: 'topic-list areas-list' }, ...AREAS.map((a) => el('button', {
        class: 'topic-row',
        onclick: () => showEnglishTopics(child, { onBack: reopen, year: shownYear, area: a.key, title: a.name }),
      },
        el('span', { class: 'topic-mark' }),
        el('span', { class: 'topic-name' }, a.name),
        el('span', { class: 'board-about' }, `${count(a.key)} topics`)))))));
}
