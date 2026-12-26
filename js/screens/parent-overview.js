// Parent area, Overview tab (Scott, 19 Dec 2026): one child's whole picture on one screen.
// One card per subject with a line per year (rank, feathers, lessons passed, feathers bar), and a
// stars card (average stars per day over the last 7 and 30 days, days used, stars earned). Ranks
// and feathers are worked out from lessons passed (js/data/lessons.js); nothing here is stored.
import { el, message } from '../ui.js';
import { icon } from '../icons.js';
import { supabase } from '../supabase.js';
import { allRows } from '../data/rows.js';
import { localDay } from '../data/progress.js';
import { SUBJECT_IDS, lessonSubject } from '../data/lesson-subjects.js';
import { getLessonProgress, yearSummary, lessonYears } from '../data/lessons.js';
import { FEATHERS, RANKS, PARENT_STAR_DAYS, LESSON, passMarkFor } from '../balance.js';

const DAY_MS = 86400000;

function check({ data, error }) {
  if (error) throw error;
  return data;
}

// Midnight at the start of the day n days before today (0 is today).
function dayStart(n) {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() - n);
}

// Stars earned (positive amounts only, so spending never lowers it) and days used.
export async function starStats(child) {
  const longest = Math.max(...PARENT_STAR_DAYS);
  const from = dayStart(longest - 1);
  const [earned, recent, days] = await Promise.all([
    allRows(() => supabase.from('star_transactions').select('amount').eq('child_id', child.id).gt('amount', 0).neq('reason', 'welcome')),
    allRows(() => supabase.from('star_transactions').select('amount, created_at').eq('child_id', child.id).gt('amount', 0).neq('reason', 'welcome').gte('created_at', from.toISOString())),
    supabase.from('activity_days').select('day').eq('child_id', child.id).gte('day', localDay(from)).then(check),
  ]);
  // A child added recently is averaged over the days since they were added (today counts as 1).
  const added = child.created_at ? new Date(child.created_at) : null;
  const sinceAdded = added ? Math.floor((dayStart(0) - new Date(added.getFullYear(), added.getMonth(), added.getDate())) / DAY_MS) + 1 : Infinity;
  const periods = PARENT_STAR_DAYS.map((n) => {
    const start = dayStart(n - 1);
    const startDay = localDay(start);
    const stars = recent.filter((r) => new Date(r.created_at) >= start).reduce((t, r) => t + r.amount, 0);
    const counted = Math.max(1, Math.min(n, sinceAdded));
    return { days: n, stars, average: Math.round(stars / counted), used: days.filter((d) => d.day >= startDay).length, counted };
  });
  return { total: earned.reduce((t, r) => t + r.amount, 0), periods };
}

function subjectCard(subject, progress) {
  const S = lessonSubject(subject);
  const lines = lessonYears(subject).map((year) => {
    const s = yearSummary(subject, progress, year);
    const share = Math.min(1, s.feathers / FEATHERS.perYear);
    return el('li', { class: 'ov-year' },
      el('div', { class: 'ov-year-top' },
        el('span', { class: 'ov-year-name' }, `Year ${year}`),
        el('span', { class: 'ov-rank' }, `${s.rank.name}`, el('span', { class: 'muted' }, ` (rank ${s.rankNumber} of ${RANKS.length})`))),
      el('div', { class: 'ov-bar', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(Math.round(share * 100)) },
        el('div', { class: 'ov-bar-fill', style: `width:${Math.round(share * 100)}%` })),
      el('div', { class: 'ov-year-note muted' },
        `${s.feathers} of ${FEATHERS.perYear} feathers. ${s.passed} of ${s.total} lessons passed.`));
  });
  return el('section', { class: 'card ov-subject' },
    el('h2', {}, icon('feather'), S.name),
    progress.offline ? el('p', { class: 'hint' }, 'Could not reach the internet: showing this device only.') : null,
    el('ul', { class: 'report-list' }, ...lines));
}

function starsCard(stats) {
  const tile = (value, label) => el('div', { class: 'stat' },
    el('span', { class: 'stat-value' }, value),
    el('span', { class: 'stat-label' }, label));
  return el('section', { class: 'card' },
    el('h2', {}, icon('star'), 'Stars'),
    el('div', { class: 'stat-grid' },
      ...stats.periods.map((p) => tile(p.average.toLocaleString('en-GB'), `stars a day, last ${p.days} days`)),
      ...stats.periods.map((p) => tile(`${p.used} of ${p.counted}`, `days used, last ${p.days} days`)),
      tile(stats.total.toLocaleString('en-GB'), 'stars earned altogether')),
    el('p', { class: 'hint' }, 'Averages count every day, so days off count as zero. Spending in the shop does not lower these numbers.'));
}

export async function loadOverview(child, body) {
  const [stars, ...progress] = await Promise.all([
    starStats(child).catch(() => null),
    ...SUBJECT_IDS.map((s) => getLessonProgress(s, child.id).catch(() => ({ passed: new Set(), best: new Map(), offline: true }))),
  ]);
  body.replaceChildren(...[
    ...SUBJECT_IDS.map((s, i) => subjectCard(s, progress[i])),
    stars ? starsCard(stars) : message('Could not load stars. Check the internet connection.'),
    el('section', { class: 'card' },
      el('h2', {}, icon('compass'), 'How ranks work'),
      el('p', { class: 'hint' }, `Each passed lesson earns feathers. Each year of each subject has ${FEATHERS.perYear} feathers in all, shared across its lessons. Ranks: ${RANKS.map((r) => `${r.name} ${r.feathers}`).join(', ')}. A lesson is passed with ${passMarkFor()} or more of ${LESSON.questions} right first time.`)),
  ]);
}
