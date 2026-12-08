// Parent area: one child's progress (strengths, work on next, every topic) and session history.
import { el, show, screen, message } from '../ui.js';
import { icon } from '../icons.js';
import { isMastered } from '../engine/adaptive.js';
import { AREAS, TOPICS, TOPIC_YEARS, TOPIC_EXPECTED_LEVEL } from '../content/maths/topics/index.js';
import { getAllTopicProgress, localDay } from '../data/progress.js';
import { getSessions, hasOlderSessions, getHighlights, activityName, minutesText, scoreText } from '../data/reports.js';

const HISTORY_DAYS = 30;
const MIN_ANSWERS = 5; // answers needed before a topic counts as a strength or something to work on
const STATUS = {
  mastered: { text: 'Mastered', cls: 'status-mastered' },
  ontrack: { text: 'On track', cls: 'status-ontrack' },
  towards: { text: 'Working towards', cls: 'status-towards' },
  new: { text: 'Not started', cls: 'status-new' },
};

function topicYearFor(child) {
  if (TOPIC_YEARS.includes(child.year_group)) return child.year_group;
  return TOPIC_YEARS.reduce((b, y) => (Math.abs(y - child.year_group) < Math.abs(b - child.year_group) ? y : b), TOPIC_YEARS[0]);
}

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

export function showChildReport(child, { onBack, tab = 'progress', year = null }) {
  const reopen = (changes) => showChildReport(child, { onBack, tab, year, ...changes });
  const body = el('div', { class: 'report-body' }, el('p', { class: 'muted centre-text bar-note' }, 'Loading'));
  const tabs = el('div', { class: 'chip-row report-tabs', role: 'tablist' },
    ...[['progress', 'Progress'], ['history', 'History']].map(([key, name]) => el('button', {
      class: 'chip', role: 'tab', 'aria-selected': String(tab === key), 'aria-pressed': String(tab === key),
      onclick: () => { if (tab !== key) reopen({ tab: key }); },
    }, name)));

  show(screen({ title: child.nickname, onBack }, tabs, body));
  if (tab === 'history') loadHistory(child, body);
  else loadProgress(child, body, year || topicYearFor(child), (y) => reopen({ year: y }));
}

// ---------- Progress ----------

async function loadProgress(child, body, year, changeYear) {
  let progress;
  let best;
  try {
    [progress, best] = await Promise.all([getAllTopicProgress(child.id, 'maths'), getHighlights(child.id)]);
  } catch (err) {
    body.replaceChildren(message(`Could not load progress. ${err?.message || 'Check the internet connection.'}`));
    return;
  }
  const topics = TOPICS.filter((t) => t.year === year);
  const { rows, strengths, next } = strengthsAndNext(topics, progress);
  const mastered = rows.filter((r) => r.status === 'mastered').length;
  const started = rows.filter((r) => r.status !== 'new').length;

  const stat = (label, value) => el('div', { class: 'stat' },
    el('span', { class: 'stat-value' }, value === null || value === undefined ? 'Not tried' : String(value)),
    el('span', { class: 'stat-label' }, label));
  const nestText = best.nest ? `${best.nest.q} qs, ${Math.floor(best.nest.s / 60)}:${String(best.nest.s % 60).padStart(2, '0')}` : null;

  const topicLine = (r, extra) => el('li', { class: 'report-topic' },
    el('span', { class: 'report-topic-name' }, r.topic.name),
    el('span', { class: 'muted' }, extra));

  body.replaceChildren(
    el('section', { class: 'card' },
      el('h2', {}, 'Maths'),
      el('div', { class: 'chip-row' }, ...TOPIC_YEARS.map((y) => el('button', {
        class: 'chip', 'aria-pressed': String(y === year), onclick: () => { if (y !== year) changeYear(y); },
      }, `Year ${y} topics`))),
      el('p', { class: 'report-lead' },
        el('strong', {}, `${mastered} of ${topics.length}`), ` Year ${year} topics mastered, ${started} started.`),
      el('p', { class: 'hint' }, `Mastered means 80% of the last 20 answers right, at the level expected by the end of Year ${year}.`
        + (child.year_group !== year ? ` ${child.nickname} is in Year ${child.year_group}.` : '')),
      el('div', { class: 'stat-grid' },
        stat('Quick-fire best', best.quickfire),
        stat('Times tables check best', best.mtc === null ? null : `${best.mtc} of 25`),
        stat('Tables practised', `${best.tables} of 11`),
        stat('Goshawk Swoop best', best.swoop),
        stat('Memory Pairs fewest turns', best.pairs),
        stat('Flight to the Nest best', nestText))),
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
    el('section', { class: 'card' },
      el('h2', {}, `All Year ${year} topics`),
      ...AREAS.map((area) => {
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
    el('section', { class: 'card' },
      el('h2', {}, 'English and Science'),
      el('p', { class: 'muted' }, 'Progress for English and Science will show here once those subjects are built.')),
  );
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
