// The Maths board: the one menu behind the big blackboard in the Sumerset classroom.
// Layout "F" (agreed with Scott 19 Dec 2026): rank card, today's lesson, topic dots per area
// (tap an area for its chalk path), then free choice (Question of the day, Topic practice, Times
// tables, Quick-fire, Word problems), which earns stars only. The year chip (top right) switches
// year at any time; progress is saved per year. Rules and numbers: js/balance.js,
// js/data/lessons.js and js/data/today.js. (The mini games are the arcade cabinets in the room.)
import { el, show, screen, openPopup } from '../../ui.js';
import { icon, featherPicture } from '../../icons.js';
import { applyTheme } from '../../themes.js';
import { showQuickfireSetup } from './quickfire.js';
import { showTimesTables } from './mtc.js';
import { showTopics } from './topics.js';
import { showWordProblems } from './word.js';
import { AREAS } from '../../content/maths/topics/index.js';
import { showQotd } from './qotd.js';
import { getQotdAnswer } from '../../data/qotd.js';
import { getLessonProgress, yearSummary, lessonYears, lessonYearFor } from '../../data/lessons.js';
import { getToday } from '../../data/today.js';
import { LESSON_STARS, RANKS } from '../../balance.js';
import { startLesson } from './lesson.js';
import { showAreaPath } from './path.js';

const yearKey = (childId) => `goshawk.mathsYear.${childId}`;

// The year last shown for this child on this device, else their own year (nearest with lessons).
function chosenYear(child) {
  try {
    const saved = Number(localStorage.getItem(yearKey(child.id)));
    if (lessonYears().includes(saved)) return saved;
  } catch { /* not important */ }
  return lessonYearFor(child);
}

function rememberYear(child, year) {
  try { localStorage.setItem(yearKey(child.id), String(year)); } catch { /* not important */ }
}

export function showMathsBoard(child, { onBack, year = null } = {}) {
  applyTheme(child.theme);
  const shownYear = year || chosenYear(child);
  const reopen = () => showMathsBoard(child, { onBack, year: shownYear });
  const years = lessonYears();

  // Tapping the chip opens a small list of the years that have lessons, so a year is never
  // changed by an accidental tap (Scott, 19 Dec 2026).
  const yearButton = el('button', {
    class: 'pm-year', 'aria-label': `Year ${shownYear}. Tap to choose a year`,
    onclick: () => chooseYear(years, shownYear, (picked) => {
      rememberYear(child, picked);
      showMathsBoard(child, { onBack, year: picked });
    }),
  }, `Year ${shownYear}`);
  if (years.length < 2) yearButton.disabled = true;

  const body = el('div', { class: 'pm-board' }, el('p', { class: 'bar-note centre-text' }, 'Loading'));
  show(screen({ title: 'Maths board', onBack, actions: [yearButton] }, body));
  load();

  async function load() {
    let progress;
    try {
      progress = await getLessonProgress(child.id);
    } catch {
      progress = { passed: new Set(), best: new Map(), offline: true };
    }
    const summary = yearSummary(progress, shownYear);
    const today = getToday(child.id, summary);
    const open = (topicId) => startLesson(child, topicId, { progress, onExit: reopen });
    body.replaceChildren(
      rankCard(summary),
      todayCard(summary, today, open),
      el('div', { class: 'pm-label' },
        el('span', { class: 'pm-label-main' }, 'My topics'),
        el('span', { class: 'pm-label-note' }, progress.offline ? 'Offline: showing this device' : 'Tap an area to see its path')),
      areaList(summary, (area) => showAreaPath(child, { year: shownYear, area: area.key, progress, onBack: reopen, open })),
      legend(),
      freeChoice(child, reopen));
    // Question of the day shows "New!" until this child has answered today's, then a tick.
    const note = body.querySelector('.pm-qotd-note');
    getQotdAnswer(child.id).then((done) => {
      if (!note) return;
      note.replaceChildren(done ? icon('check') : 'New!');
      note.classList.toggle('is-new', !done);
    });
  }
}

// ---------- Year list ----------

function chooseYear(years, current, onPick) {
  let done = false;
  const close = () => { if (done) return; done = true; forget(); overlay.remove(); };
  const forget = openPopup(close);
  const overlay = el('div', { class: 'overlay', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Choose a year' },
    el('div', { class: 'dialog pm-year-list' },
      el('h2', {}, 'Choose a year'),
      ...years.map((y) => el('button', {
        class: y === current ? 'btn' : 'btn btn-ghost', 'aria-pressed': String(y === current),
        onclick: () => { close(); if (y !== current) onPick(y); },
      }, `Year ${y}`)),
      el('button', { class: 'btn btn-ghost pm-year-cancel', onclick: close }, 'Cancel')));
  document.body.append(overlay);
}

// ---------- Rank card ----------

function rankCard(s) {
  const next = s.nextRank;
  const into = next ? Math.min(1, s.feathers / next.feathers) : 1;
  const words = next ? `${s.feathers} of ${next.feathers} feathers to ${next.name}` : `${s.feathers} feathers. Year ${s.year} mastered!`;
  return el('section', { class: 'pm-rank', 'aria-label': 'Your rank' },
    el('div', { class: 'pm-rank-badge' }, featherPicture('pm-feather')),
    el('div', { class: 'pm-rank-main' },
      el('div', { class: 'pm-rank-top' },
        el('span', { class: 'pm-rank-name' }, s.rank.name),
        el('span', { class: 'pm-rank-num' }, `Rank ${s.rankNumber} of ${RANKS.length}`)),
      el('div', { class: 'pm-bar', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(Math.round(into * 100)) },
        el('div', { class: 'pm-bar-fill', style: `width:${Math.round(into * 100)}%` })),
      el('div', { class: 'pm-rank-note' }, words)));
}

// ---------- Today's lesson ----------

function todayCard(s, today, open) {
  const lessons = today.lessons;
  if (!lessons.length) {
    return el('section', { class: 'pm-today pm-today-rest' },
      el('div', { class: 'pm-today-main' },
        el('div', { class: 'pm-today-head' }, `Year ${s.year} mastered!`),
        el('div', { class: 'pm-today-name' }, 'Every lesson passed. Well done!')));
  }
  const played = lessons.filter((l) => l.played).length;
  const current = lessons.find((l) => !l.played);
  // When today's set is finished, Go carries on with the next lesson in the year (no bonus).
  const target = current || s.next;
  const done = !current;
  const bonus = today.bonusPaid || (done && today.allPlayed)
    ? el('div', { class: 'pm-today-bonus is-got' }, icon('check'), el('span', {}, 'Bonus earned'))
    : el('div', { class: 'pm-today-bonus' }, el('span', { class: 'pm-today-bonus-label' }, 'Bonus'), el('span', { class: 'pm-today-bonus-n' }, `+${LESSON_STARS.todaysSetDone} stars`));
  return el('section', { class: 'pm-today', 'aria-label': "Today's lesson" },
    el('div', { class: 'pm-today-main' },
      el('div', { class: 'pm-today-head' }, done ? `Today's lessons done · ${played} of ${lessons.length}` : `Today's lesson · ${played} of ${lessons.length}`),
      el('div', { class: 'pm-today-name' }, done ? (target ? `Next: ${target.topic.name}` : 'All done') : current.topic.name),
      el('div', { class: 'pm-steps', 'aria-hidden': 'true' }, ...lessons.map((l) => el('span', { class: `pm-step${l.played ? ' is-done' : ''}` })))),
    bonus,
    target ? el('button', { class: 'pm-go', onclick: () => open(target.topicId) }, done ? 'More' : 'Go') : null);
}

// ---------- Topic dots per area ----------

function areaList(s, onOpen) {
  return el('div', { class: 'pm-areas' }, ...s.areas.map((a) => el('button', { class: `pm-area${a.complete ? ' is-complete' : ''}`, onclick: () => onOpen(a), 'aria-label': `${a.name}: ${a.passed} of ${a.total} lessons passed` },
    el('span', { class: 'pm-area-name' }, a.short),
    el('span', { class: 'pm-dots', 'aria-hidden': 'true' }, ...a.lessons.map((l) => el('span', { class: `pm-dot ${l.passed ? 'is-passed' : l.best > 0 ? 'is-trying' : 'is-new'}` }))),
    el('span', { class: 'pm-area-count' }, `${a.passed}/${a.total}`),
    a.complete
      ? el('span', { class: 'pm-cert', 'aria-label': 'Certificate earned' }, icon('medal'))
      : el('span', { class: 'pm-cert pm-cert-empty', 'aria-hidden': 'true' }))));
}

function legend() {
  return el('div', { class: 'pm-legend', 'aria-hidden': 'true' },
    el('span', {}, el('i', { class: 'pm-dot is-passed' }), 'Passed'),
    el('span', {}, el('i', { class: 'pm-dot is-trying' }), 'Getting there'),
    el('span', {}, el('i', { class: 'pm-dot is-new' }), 'Not started'));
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
// share one row.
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
