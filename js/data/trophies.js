// Everything the trophy room shows apart from the badges (js/world/maps/trophy.js):
// the big star (stars earned), the three subject cups, certificates, the album cabinet
// (a light for each finished page), and the child's own best scores. All read from data that already exists.
// The whole room will be redesigned later (Scott, 18 Dec 2026), so the rules live here in one place.
import { supabase } from '../supabase.js';
import { allRows } from './rows.js';
import { certificateState } from '../screens/maths/certificates.js';
import { loadAlbum, pageCount, PAGE_IDS } from './album.js';
import { getHighlights } from './reports.js';
import { getLessonProgress, yearSummary, lessonYears, subjectYearFor } from './lessons.js';

// The big star (all stars ever earned, so shopping never dims it). Always the same large size
// (Scott, 18 Dec 2026): it appears at 100 stars, shines at 500 and sparkles at 1,000.
export const STAR_STEPS = [
  { at: 100, look: 'plain', words: 'Your star is up on its plinth.' },
  { at: 500, look: 'shining', words: 'Your star is shining.' },
  { at: 1000, look: 'sparkling', words: 'Your star is sparkling. Superstar!' },
];

// Subject cups: share of this year's lessons passed (the same counting as the certificates).
// Next to each cup the room shows the subject's rank for every year with feathers, and always for the
// year chosen on that subject's board (ranksFor below).
// Once won, a cup is kept (saved in badges_earned as 'cup.maths.y4.silver' and so on).
export const CUP_SUBJECTS = [
  { key: 'maths', name: 'Maths' },
  { key: 'english', name: 'English' },
  { key: 'science', name: 'Science' },
];
export const CUP_TIERS = [
  { key: 'bronze', name: 'Bronze', share: 0.25 },
  { key: 'silver', name: 'Silver', share: 0.5 },
  { key: 'gold', name: 'Gold', share: 1 },
];
const TIER_RANK = { bronze: 1, silver: 2, gold: 3 };

function check({ data, error }) {
  if (error) throw error;
  return data;
}

async function starsEarned(childId) {
  const rows = await allRows(() => supabase.from('star_transactions').select('amount').eq('child_id', childId).gt('amount', 0).neq('reason', 'welcome'));
  return rows.reduce((n, r) => n + r.amount, 0);
}

async function savedCups(childId) {
  try {
    const rows = check(await supabase.from('badges_earned').select('badge_id').eq('child_id', childId).like('badge_id', 'cup.%'));
    return rows.map((r) => r.badge_id);
  } catch { return []; }
}

// One subject's cup from its certificate areas, keeping the best cup saved before.
function cupFor(subject, areas, saved, childId, toSave) {
  const done = areas.reduce((n, a) => n + (a.done || 0), 0);
  const total = areas.reduce((n, a) => n + (a.total || 0), 0);
  const year = areas.length ? areas[0].year : null;
  const share = total ? done / total : 0;
  let now = null;
  for (const t of CUP_TIERS) if (total && share >= t.share) now = t.key;
  let best = now;
  for (const id of saved) {
    const m = /^cup\.([a-z]+)\.y\d\.([a-z]+)$/.exec(id);
    if (m && m[1] === subject && (!best || TIER_RANK[m[2]] > TIER_RANK[best])) best = m[2];
  }
  if (now && year && !saved.includes(`cup.${subject}.y${year}.${now}`)) toSave.push({ child_id: childId, badge_id: `cup.${subject}.y${year}.${now}` });
  const next = CUP_TIERS.find((t) => !best || TIER_RANK[t.key] > TIER_RANK[best]);
  return { subject, done, total, year, tier: best, next: next ? { ...next, need: Math.ceil(next.share * total) } : null };
}

// One subject's rank for each year that has feathers, plus the board's year. Rules live in
// js/balance.js (feathers, ranks); nothing is stored, it is worked out from lessons passed.
async function ranksFor(child, subject) {
  const progress = await getLessonProgress(subject, child.id);
  const boardYear = subjectYearFor(subject, child);
  return lessonYears(subject)
    .map((year) => ({ year, ...yearSummary(subject, progress, year) }))
    .filter((s) => s.year === boardYear || s.feathers > 0)
    .map((s) => ({ year: s.year, feathers: s.feathers, rank: s.rank, rankNumber: s.rankNumber, passed: s.passed, total: s.total }));
}

// Everything at once. Parts that cannot load are left null, so the rest still shows.
export async function museumState(child) {
  const safe = (p) => p.catch(() => null);
  const [stars, maths, english, science, album, bests, saved, rMaths, rEnglish, rScience] = await Promise.all([
    safe(starsEarned(child.id)),
    safe(certificateState(child, 'maths')),
    safe(certificateState(child, 'english')),
    safe(certificateState(child, 'science')),
    safe(loadAlbum(child)),
    safe(getHighlights(child.id)),
    savedCups(child.id),
    safe(ranksFor(child, 'maths')),
    safe(ranksFor(child, 'english')),
    safe(ranksFor(child, 'science')),
  ]);
  const certs = { maths, english, science };
  const toSave = [];
  const cups = CUP_SUBJECTS.map((s) => (certs[s.key] ? cupFor(s.key, certs[s.key], saved, child.id, toSave) : null));
  if (toSave.length) {
    try { await supabase.from('badges_earned').upsert(toSave, { onConflict: 'child_id,badge_id', ignoreDuplicates: true }); } catch { /* saved next visit */ }
  }
  return { stars, star: stars == null ? null : starStep(stars), certs, cups, finds: album && album.supplies, goldPages: album ? PAGE_IDS.filter((p) => pageCount(album, p).full) : [], bests, ranks: { maths: rMaths, english: rEnglish, science: rScience } };
}

export function starStep(stars) {
  return [...STAR_STEPS].reverse().find((s) => stars >= s.at) || null;
}
