// The lesson board shared by every subject (Maths progression, agreed with Scott 19 Dec 2026).
// Layout "F": rank card, today's lesson, topic dots per area (tap an area for its chalk path), then
// that subject's free choice, which earns stars only. The year chip (top right) switches year at any
// time; progress is saved per subject and year. Rules and numbers: js/balance.js,
// js/data/lessons.js and js/data/today.js.
//
// A subject's own board file calls showLessonBoard and supplies:
//   title        the screen title ('Maths board')
//   freeChoice(child, reopen)   the free choice section (an element)
//   afterLoad(body)             optional, runs once the board is drawn (for example the Question of the day tick)
//   reopen options              year, onBack
import { el, show, screen, openPopup } from '../../ui.js';
import { icon, rankPicture } from '../../icons.js';
import { applyTheme } from '../../themes.js';
import { getLessonProgress, yearSummary, lessonYears, subjectYearFor, rememberSubjectYear } from '../../data/lessons.js';
import { getToday } from '../../data/today.js';
import { lessonStars, feathersFor, RANKS } from '../../balance.js';
import { startLesson } from './lesson.js';
import { showAreaPath } from './path.js';

export function showLessonBoard(subject, child, { title, onBack, year = null, freeChoice, afterLoad = null }) {
  applyTheme(child.theme);
  const shownYear = year || subjectYearFor(subject, child);
  const again = (y) => showLessonBoard(subject, child, { title, onBack, year: y, freeChoice, afterLoad });
  const reopen = () => again(shownYear);
  const years = lessonYears(subject);

  // Tapping the chip opens a small list of the years that have lessons, so a year is never
  // changed by an accidental tap (Scott, 19 Dec 2026).
  const yearButton = el('button', {
    class: 'pm-year', 'aria-label': `Year ${shownYear}. Tap to choose a year`,
    onclick: () => chooseYear(years, shownYear, (picked) => {
      rememberSubjectYear(subject, child, picked);
      again(picked);
    }),
  }, `Year ${shownYear}`);
  if (years.length < 2) yearButton.disabled = true;

  const body = el('div', { class: 'pm-board' }, el('p', { class: 'bar-note centre-text' }, 'Loading'));
  show(screen({ title, onBack, actions: [yearButton] }, body));
  load();

  async function load() {
    let progress;
    try {
      progress = await getLessonProgress(subject, child.id);
    } catch {
      progress = { passed: new Set(), best: new Map(), offline: true };
    }
    const summary = yearSummary(subject, progress, shownYear);
    const today = getToday(child.id, summary);
    const open = (topicId) => startLesson(subject, child, topicId, { progress, onExit: reopen });
    body.replaceChildren(
      rankCard(summary, () => showRanks(summary)),
      todayCard(subject, summary, today, open),
      el('div', { class: 'pm-label' },
        el('span', { class: 'pm-label-main' }, 'My topics'),
        el('span', { class: 'pm-label-note' }, progress.offline ? 'Offline: showing this device' : 'Tap an area to see its path')),
      areaList(summary, (area) => showAreaPath(subject, child, { year: shownYear, area: area.key, progress, onBack: reopen, open })),
      legend(),
      freeChoice(child, reopen));
    if (afterLoad) afterLoad(body);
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

function rankCard(s, onOpen) {
  const next = s.nextRank;
  const into = next ? Math.min(1, s.feathers / next.feathers) : 1;
  const words = next ? `${s.feathers} of ${next.feathers} feathers to ${next.name}` : `${s.feathers} feathers. Year ${s.year} mastered!`;
  return el('button', { class: 'pm-rank', 'aria-label': `Your rank: ${s.rank.name}. ${words}. Tap to see every rank`, onclick: onOpen },
    el('div', { class: 'pm-rank-badge' }, rankPicture(s.rank.id, 'pm-feather')),
    el('div', { class: 'pm-rank-main' },
      el('div', { class: 'pm-rank-top' },
        el('span', { class: 'pm-rank-name' }, s.rank.name),
        el('span', { class: 'pm-rank-num' }, `Rank ${s.rankNumber} of ${RANKS.length}`)),
      el('div', { class: 'pm-bar', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(Math.round(into * 100)) },
        el('div', { class: 'pm-bar-fill', style: `width:${Math.round(into * 100)}%` })),
      el('div', { class: 'pm-rank-note' }, words)));
}

// ---------- All ranks ----------

// Lessons still to pass before a rank is reached, worked out the same way feathers are.
function lessonsToGo(s, rank) {
  let n = s.passed;
  while (n < s.total && feathersFor(n, s.total) < rank.feathers) n += 1;
  return n - s.passed;
}

// Tapping the rank card lists all five ranks. Ranks not reached yet are faded with a padlock
// (Scott, 27 Dec 2026).
function showRanks(s) {
  let done = false;
  const close = () => { if (done) return; done = true; forget(); overlay.remove(); };
  const forget = openPopup(close);
  const rows = RANKS.map((r) => {
    const reached = s.feathers >= r.feathers;
    const current = r.id === s.rank.id;
    const toGo = reached ? 0 : lessonsToGo(s, r);
    const note = current ? 'You are here'
      : reached ? 'Reached'
        : `${toGo} more ${toGo === 1 ? 'lesson' : 'lessons'} to go`;
    return el('li', { class: `pm-ladder-row${current ? ' is-current' : ''}${reached ? '' : ' is-locked'}` },
      el('span', { class: 'pm-ladder-badge' },
        rankPicture(r.id, 'pm-ladder-pic'),
        reached ? null : el('span', { class: 'pm-ladder-lock' }, icon('lock'))),
      el('span', { class: 'pm-ladder-words' },
        el('span', { class: 'pm-ladder-name' }, r.name),
        el('span', { class: 'pm-ladder-note' }, `${r.feathers} feathers · ${note}`)));
  });
  const overlay = el('div', { class: 'overlay', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'All ranks' },
    el('div', { class: 'dialog pm-ladder' },
      el('h2', {}, `Year ${s.year} ranks`),
      el('ol', {}, ...rows),
      el('button', { class: 'btn', onclick: close }, 'Close')));
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  document.body.append(overlay);
}

// ---------- Today's lesson ----------

function todayCard(subject, s, today, open) {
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
    : el('div', { class: 'pm-today-bonus' }, el('span', { class: 'pm-today-bonus-label' }, 'Bonus'), el('span', { class: 'pm-today-bonus-n' }, `+${lessonStars(subject).todaysSetDone} stars`));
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
