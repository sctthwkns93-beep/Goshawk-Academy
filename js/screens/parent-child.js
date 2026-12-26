// Parent area: one child's Overview (ranks, feathers, lessons, stars; js/screens/parent-overview.js),
// topic progress (strengths, work on next, every topic) and session history.
import { nearestYear } from '../config.js';
import { el, show, screen, message } from '../ui.js';
import { icon } from '../icons.js';
import { isMastered } from '../engine/adaptive.js';
import { AREAS, areaName, TOPICS, TOPIC_YEARS, TOPIC_EXPECTED_LEVEL } from '../content/maths/topics/index.js';
import * as EN from '../content/english/topics.js';
import { PASSAGES, readingTopicId } from '../content/english/reading.js';
import { SPELLING_LISTS } from '../content/english/spelling-words.js';
import * as SC from '../content/science/topics.js';
import { SORT_SETS } from '../content/science/sort.js';
import { groupWords } from '../data/spelling.js';
import { getAllTopicProgress, localDay } from '../data/progress.js';
import { loadOverview } from './parent-overview.js';
import { DECOR, PET_SLOTS, dormOf, petsOf } from '../data/dorm.js';
import { racerSummary } from '../data/racer.js';
import { lettersSummary } from '../data/letter-rain.js';
import { labSummary } from '../data/lab-rush.js';
import { TROUBLE_GOES } from '../data/arcade.js';
import { timeText as raceTime } from '../content/racer.js';
import { getSessions, hasOlderSessions, getHighlights, activityName, minutesText, scoreText } from '../data/reports.js';

const HISTORY_DAYS = 30;
const MIN_ANSWERS = 5; // answers needed before a topic counts as a strength or something to work on
const STATUS = {
  mastered: { text: 'Mastered', cls: 'status-mastered' },
  ontrack: { text: 'On track', cls: 'status-ontrack' },
  towards: { text: 'Working towards', cls: 'status-towards' },
  new: { text: 'Not started', cls: 'status-new' },
};

function topicYearFor(child, years = TOPIC_YEARS) {
  if (years.includes(child.year_group)) return child.year_group;
  return nearestYear(years, child.year_group);
}

function clockText(nest) {
  return nest ? `${nest.q} qs, ${Math.floor(nest.s / 60)}:${String(nest.s % 60).padStart(2, '0')}` : null;
}

// What the Progress tab shows for each subject: its topics by year and areas, and best-score tiles.
// English adds a "Reading comprehension" topic for each year (saved under english.reading.y4 and so on).
// areas can be a list, or a function of the year (Science units differ between years).
const REPORTS = {
  maths: {
    name: 'Maths',
    years: TOPIC_YEARS,
    areas: (year) => AREAS.map((a) => ({ ...a, name: areaName(a.key, year) })),
    topics: TOPICS,
    tiles: (best) => [
      ['Quick-fire best', best.quickfire],
      ['Times tables check best', best.mtc === null ? null : `${best.mtc} of 25`],
      ['Tables practised', `${best.tables} of 11`],
      ['Goshawk Swoop best', best.swoop],
      ['Memory Pairs fewest turns', best.pairs],
      ['Flight to the Nest best', clockText(best.nest)],
    ],
  },
  english: {
    name: 'English',
    years: EN.TOPIC_YEARS,
    areas: [...EN.AREAS, { key: 'reading', name: 'Reading' }],
    topics: [...EN.TOPICS, ...EN.TOPIC_YEARS.map((y) => ({ id: readingTopicId(y), year: y, area: 'reading', name: 'Reading comprehension' }))],
    tiles: (best) => [
      ['Quick-fire best', best.english.quickfire],
      ['Spelling test best', best.english.spellingTest === null ? null : `${best.english.spellingTest} of 10`],
      ['Reading texts finished', `${best.english.passages} of ${PASSAGES.length}`],
      ['Word Swoop best', best.english.swoop],
      ['Word Pairs fewest turns', best.english.pairs],
      ['Flight to the Nest best', clockText(best.english.nest)],
    ],
  },
  science: {
    name: 'Science',
    years: SC.TOPIC_YEARS,
    areas: (year) => SC.unitsFor(year).map((u) => ({ key: u.key, name: u.short })),
    topics: SC.TOPICS,
    tiles: (best) => [
      ['Quick-fire best', best.science.quickfire],
      ['Sort it units perfect', `${best.science.sortPerfect} of ${SORT_UNITS}`],
      ['Science Swoop best', best.science.swoop],
      ['Science Pairs fewest turns', best.science.pairs],
      ['Flight to the Nest best', clockText(best.science.nest)],
    ],
  },
};
// Sort it units across both years (one tick each).
const SORT_UNITS = new Set(SORT_SETS.map((s) => `${s.year}.${s.unit}`)).size;
const MAX_TRICKY = 30;

// Status of one topic from its saved progress row.
export function topicReport(row) {
  if (!row || !row.attempts) return { status: 'new', share: null, answers: 0 };
  const recent = row.recent || [];
  const share = recent.length ? recent.filter((r) => r.c).length / recent.length : 0;
  const level = Number(row.level);
  let status = level >= TOPIC_EXPECTED_LEVEL ? 'ontrack' : 'towards';
  if (isMastered(recent, level, TOPIC_EXPECTED_LEVEL)) status = 'mastered';
  return { status, share, answers: recent.length, level };
}

// Strengths: best recent results (mastered first). Work on next: weakest recent results, then topics not started.
export function strengthsAndNext(topics, progress) {
  const rows = topics.map((t) => ({ topic: t, ...topicReport(progress.get(t.id)) }));
  const enough = rows.filter((r) => r.answers >= MIN_ANSWERS);
  const strengths = enough.slice()
    .sort((a, b) => (b.status === 'mastered') - (a.status === 'mastered') || b.share - a.share || b.level - a.level)
    .filter((r) => r.status === 'mastered' || r.share >= 0.6).slice(0, 3);
  const weak = enough.filter((r) => r.status !== 'mastered' && !strengths.includes(r)).sort((a, b) => a.share - b.share);
  const next = [...weak, ...rows.filter((r) => r.status === 'new')].slice(0, 3);
  return { rows, strengths, next };
}

function pct(share) { return share === null ? '' : `${Math.round(share * 100)}% right`; }

function dayLabel(day) {
  const today = localDay();
  const [y, m, d] = day.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  if (day === today) return 'Today';
  if (day === localDay(new Date(Date.now() - 86400000))) return 'Yesterday';
  return date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
}

function timeOfDay(iso) {
  const t = new Date(iso);
  const h = t.getHours();
  return `${h % 12 || 12}:${String(t.getMinutes()).padStart(2, '0')}${h < 12 ? 'am' : 'pm'}`;
}

function startOfDay(daysAgo) {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo);
}

export function showChildReport(child, { onBack, tab = 'overview', year = null, subject = 'maths' }) {
  const reopen = (changes) => showChildReport(child, { onBack, tab, year, subject, ...changes });
  const body = el('div', { class: 'report-body' }, el('p', { class: 'muted centre-text bar-note' }, 'Loading'));
  const tabs = el('div', { class: 'chip-row report-tabs', role: 'tablist' },
    ...[['overview', 'Overview'], ['progress', 'Progress'], ['history', 'History']].map(([key, name]) => el('button', {
      class: 'chip', role: 'tab', 'aria-selected': String(tab === key), 'aria-pressed': String(tab === key),
      onclick: () => { if (tab !== key) reopen({ tab: key }); },
    }, name)));

  show(screen({ title: child.nickname, onBack }, tabs, body));
  if (tab === 'history') loadHistory(child, body);
  else if (tab === 'overview') loadOverview(child, body);
  else {
    const report = REPORTS[subject] || REPORTS.maths;
    const shownYear = report.years.includes(year) ? year : topicYearFor(child, report.years);
    loadProgress(child, body, { subject, report, year: shownYear, changeYear: (y) => reopen({ year: y }), changeSubject: (s) => reopen({ subject: s }) });
  }
}

// ---------- Progress ----------

async function loadProgress(child, body, { subject, report, year, changeYear, changeSubject }) {
  let progress;
  let best;
  try {
    [progress, best] = await Promise.all([getAllTopicProgress(child.id, subject), getHighlights(child.id)]);
  } catch (err) {
    body.replaceChildren(message(`Could not load progress. ${err?.message || 'Check the internet connection.'}`));
    return;
  }
  const topics = report.topics.filter((t) => t.year === year);
  const { rows, strengths, next } = strengthsAndNext(topics, progress);
  const mastered = rows.filter((r) => r.status === 'mastered').length;
  const started = rows.filter((r) => r.status !== 'new').length;
  const subjectWord = report.name;

  const stat = (label, value) => el('div', { class: 'stat' },
    el('span', { class: 'stat-value' }, value === null || value === undefined ? 'Not tried' : String(value)),
    el('span', { class: 'stat-label' }, label));

  const topicLine = (r, extra) => el('li', { class: 'report-topic' },
    el('span', { class: 'report-topic-name' }, r.topic.name),
    el('span', { class: 'muted' }, extra));

  body.replaceChildren(...[
    el('div', { class: 'chip-row report-subjects' }, ...Object.entries(REPORTS).map(([key, r]) => el('button', {
      class: 'chip', 'aria-pressed': String(key === subject), onclick: () => { if (key !== subject) changeSubject(key); },
    }, r.name))),
    el('section', { class: 'card' },
      el('h2', {}, report.name),
      el('div', { class: 'chip-row' }, ...report.years.map((y) => el('button', {
        class: 'chip', 'aria-pressed': String(y === year), onclick: () => { if (y !== year) changeYear(y); },
      }, `Year ${y} topics`))),
      el('p', { class: 'report-lead' },
        el('strong', {}, `${mastered} of ${topics.length}`), ` Year ${year} ${subjectWord} topics mastered, ${started} started.`),
      el('p', { class: 'hint' }, `Mastered means 80% of the last 20 answers right, at the level expected by the end of Year ${year}. Lessons passed and ranks are on the Overview tab.`
        + (child.year_group !== year ? ` ${child.nickname} is in Year ${child.year_group}.` : '')),
      el('div', { class: 'stat-grid' }, ...report.tiles(best).map(([label, value]) => stat(label, value)))),
    el('div', { class: 'report-pair' },
      el('section', { class: 'card' },
        el('h2', {}, icon('star'), 'Strengths'),
        strengths.length
          ? el('ul', { class: 'report-list' }, ...strengths.map((r) => topicLine(r, r.status === 'mastered' ? `Mastered, ${pct(r.share)}` : pct(r.share))))
          : el('p', { class: 'muted' }, `Shows once a topic has ${MIN_ANSWERS} or more answers.`)),
      el('section', { class: 'card' },
        el('h2', {}, icon('target'), 'Work on next'),
        next.length
          ? el('ul', { class: 'report-list' }, ...next.map((r) => topicLine(r, r.status === 'new' ? 'Not started yet' : `${pct(r.share)} (${STATUS[r.status].text.toLowerCase()})`)))
          : el('p', { class: 'muted' }, 'Every topic is mastered. Brilliant!'))),
    subject === 'english' ? spellingCard(progress) : null,
    subject === 'maths' ? racerCard(child) : null,
    subject === 'english' ? lettersCard(child) : null,
    subject === 'science' ? labCard(child) : null,
    dormCard(child),
    el('section', { class: 'card' },
      el('h2', {}, `All Year ${year} ${subjectWord} topics`),
      ...(typeof report.areas === 'function' ? report.areas(year) : report.areas).map((area) => {
        const list = rows.filter((r) => r.topic.area === area.key);
        if (!list.length) return null;
        return el('div', { class: 'report-area' },
          el('h3', {}, area.name),
          el('ul', { class: 'report-list' }, ...list.map((r) => el('li', { class: 'report-topic' },
            el('span', { class: 'report-topic-name' }, r.topic.name),
            el('span', { class: 'report-topic-detail' },
              r.answers ? el('span', { class: 'muted' }, pct(r.share)) : null,
              el('span', { class: `status ${STATUS[r.status].cls}` }, STATUS[r.status].text))))));
      }).filter(Boolean)),
  ].filter(Boolean));
}

// Spelling: words learnt from each statutory list, and the words to practise again.
// A word is learnt when it was last spelled right first time in a test (not in Practise).
function spellingCard(progress) {
  const lists = SPELLING_LISTS.map((l) => ({ list: l, groups: groupWords(l.words, progress) }));
  // A few words are on two lists, so each is shown once.
  const tricky = [...new Set(lists.flatMap(({ groups }) => groups.tricky.map((w) => w.word)))];
  return el('section', { class: 'card' },
    el('h2', {}, icon('target'), 'Spelling'),
    el('ul', { class: 'report-list' }, ...lists.map(({ list, groups }) => el('li', { class: 'report-topic' },
      el('span', { class: 'report-topic-name' }, list.name),
      el('span', { class: 'muted' }, `${groups.learnt.length} of ${list.words.length} learnt`)))),
    el('p', { class: 'hint' }, 'A word counts as learnt when it was last spelled right first time in a spelling test or tricky words round.'),
    el('h3', {}, 'Tricky words'),
    tricky.length
      ? el('div', { class: 'tricky-words' }, ...tricky.slice(0, MAX_TRICKY).map((w) => el('span', { class: 'tricky-word' }, w)),
        tricky.length > MAX_TRICKY ? el('span', { class: 'muted' }, `and ${tricky.length - MAX_TRICKY} more`) : null)
      : el('p', { class: 'muted' }, 'No tricky words right now.'));
}

// Arcade games, view only.
const racerCard = (child) => arcadeCard({
  title: 'Times tables racer', summary: racerSummary(child.id), text: (r) => raceTime(r.ms), noun: 'time', none: 'No race yet',
  played: 'races finished', practise: 'Times tables to practise', hint: `Facts answered wrongly in the last ${TROUBLE_GOES} races, most often first. View only.`,
});
const lettersCard = (child) => arcadeCard({
  title: 'Letter Rain', summary: lettersSummary(child.id), text: (g) => `${g.score} points`, noun: 'score', none: 'Not played yet',
  played: 'goes finished', practise: 'Spellings to practise', hint: `Words with a wrong letter in the last ${TROUBLE_GOES} goes, most often first. View only.`,
});
const labCard = (child) => arcadeCard({
  title: 'Lab Rush', summary: labSummary(child.id), text: (g) => `${g.score} points`, noun: 'score', none: 'Not played yet',
  played: 'goes finished', practise: 'Facts to practise', hint: `Sorted wrongly or missed in the last ${TROUBLE_GOES} goes, most often first, with the right answer. View only.`,
});

// One arcade game: best this week, best ever, times played and what to practise. Fills itself in
// once the goes are read.
function arcadeCard({ title, summary, text, noun, none, played, practise, hint }) {
  const inside = el('div', {}, el('p', { class: 'muted' }, 'Loading'));
  const stat = (label, value) => el('div', { class: 'stat' },
    el('span', { class: 'stat-value' }, value),
    el('span', { class: 'stat-label' }, label));
  summary.then(({ count, best, weekBest, trouble }) => {
    inside.replaceChildren(
      el('div', { class: 'stat-grid' },
        stat(`best ${noun} this week`, weekBest ? text(weekBest) : none),
        stat(`best ${noun} ever`, best ? text(best) : none),
        stat(played, String(count))),
      el('h3', {}, practise),
      trouble.length
        ? el('div', { class: 'tricky-words' }, ...trouble.map((f) => el('span', { class: 'tricky-word' }, f)))
        : el('p', { class: 'muted' }, count ? 'No slips lately.' : 'Shows once they have played.'),
      el('p', { class: 'hint' }, hint));
  }).catch(() => inside.replaceChildren(message('Could not load this game. Check the internet connection.')));
  return el('section', { class: 'card' }, el('h2', {}, icon('target'), title), inside);
}

// The child's dorm, view only: pets with arrival days and what is placed. Nothing here can be changed.
function dormCard(child) {
  const dorm = dormOf(child);
  const pets = petsOf(dorm);
  const owned = PET_SLOTS.filter((p) => pets[p.slot]);
  const placed = Object.values(dorm.spots).map((id) => DECOR.find((d) => d.id === id)).filter(Boolean);
  return el('section', { class: 'card' },
    el('h2', {}, icon('star'), 'Dorm and pets'),
    owned.length
      ? el('ul', { class: 'report-list' }, ...owned.map((p) => el('li', { class: 'report-topic' },
        el('span', { class: 'report-topic-name' }, `${pets[p.slot].name} the ${p.name.toLowerCase()}`),
        el('span', { class: 'muted' }, pets[p.slot].arrived ? `Arrived ${dayLabel(pets[p.slot].arrived).replace(/^(Today|Yesterday)$/, (w) => w.toLowerCase())}` : ''))))
      : el('p', { class: 'muted' }, `${child.nickname} has no pets yet.`),
    el('h3', {}, 'Placed in the dorm'),
    placed.length
      ? el('div', { class: 'tricky-words' }, ...placed.map((d) => el('span', { class: 'tricky-word' }, d.name)))
      : el('p', { class: 'muted' }, 'Nothing placed yet.'),
    el('p', { class: 'hint' }, 'View only. Pets and decorations are bought with stars earned in lessons, and missing a day has no penalty.'));
}

// ---------- History ----------

async function loadHistory(child, body) {
  const list = el('div', { class: 'history-days' });
  const summary = el('p', { class: 'report-lead' });
  const more = el('button', { class: 'btn btn-ghost btn-wide', hidden: true }, 'Show older');
  const note = el('div');
  body.replaceChildren(el('section', { class: 'card' }, summary, list, note, more));

  let to = startOfDay(-1); // tomorrow, so today is included
  let from = startOfDay(HISTORY_DAYS - 1);
  let shown = [];

  async function load() {
    note.replaceChildren();
    let sessions;
    let older;
    try {
      sessions = await getSessions(child.id, { from, to });
      older = await hasOlderSessions(child.id, from);
    } catch (err) {
      note.replaceChildren(message(`Could not load history. ${err?.message || 'Check the internet connection.'}`));
      return;
    }
    shown = shown.concat(sessions);
    draw();
    more.hidden = !older;
  }

  function draw() {
    const days = new Map();
    shown.forEach((s) => {
      const day = localDay(new Date(s.started_at));
      if (!days.has(day)) days.set(day, []);
      days.get(day).push(s);
    });
    const total = shown.reduce((n, s) => n + (Number(s.duration_seconds) || 0), 0);
    const since = from.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
    summary.replaceChildren(shown.length
      ? `Since ${since}: ${shown.length} ${shown.length === 1 ? 'activity' : 'activities'}, ${minutesText(total)}, on ${days.size} ${days.size === 1 ? 'day' : 'days'}.`
      : `No activities since ${since}.`);
    list.replaceChildren(...[...days].map(([day, items]) => el('div', { class: 'history-day' },
      el('h3', { class: 'history-date' },
        el('span', {}, dayLabel(day)),
        el('span', { class: 'muted' }, minutesText(items.reduce((n, s) => n + (Number(s.duration_seconds) || 0), 0)))),
      el('ul', { class: 'history-list' }, ...items.map((s) => el('li', { class: 'history-row' },
        el('span', { class: 'history-time muted' }, timeOfDay(s.started_at)),
        el('span', { class: 'history-what' },
          el('span', { class: `history-dot subject-${s.subject}` }),
          el('span', { class: 'history-name' }, activityName(s),
            s.finished ? null : el('span', { class: 'history-stopped' }, 'stopped early'))),
        el('span', { class: 'history-score' }, scoreText(s)),
        el('span', { class: 'history-mins muted' }, minutesText(s.duration_seconds))))))));
  }

  more.addEventListener('click', () => {
    to = from;
    from = new Date(from.getFullYear(), from.getMonth(), from.getDate() - HISTORY_DAYS);
    more.hidden = true;
    load();
  });

  load();
}
