// Works out a child's numbers (activities, learning days, stars, items, mastery) and awards any
// badges they have newly earned. Runs after an activity or a purchase, when online.
// Badges missed while offline are caught up the next time it runs.
import { supabase } from '../supabase.js';
import { BADGES } from './badges.js';
import { allRows } from './rows.js';
import { wordStatus } from './spelling.js';
import { price, itemId } from './wardrobe.js';
import { characterOf } from '../world/character.js';
import { accentOf } from './accent.js';
import { digOf } from './dig-save.js';
import { QUIZ_LENGTH, relicsOf } from './dig-visit.js';
import { ERAS } from '../content/time-machine.js';

function check({ data, error }) {
  if (error) throw error;
  return data;
}

// Monday of the week a YYYY-MM-DD day falls in, as YYYY-MM-DD.
export function weekStart(day) {
  const [y, m, d] = day.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export async function childStats(child) {
  const [sessions, days, stars, items, topics, lessonPasses, englishPasses, sciencePasses] = await Promise.all([
    allRows(() => supabase.from('sessions').select('activity, subject, correct, questions, finished:details->>finished, table:details->>table, turns:details->>turns, passage:details->>passage').eq('child_id', child.id).neq('subject', 'plaza')),
    supabase.from('activity_days').select('day').eq('child_id', child.id).then(check),
    allRows(() => supabase.from('star_transactions').select('amount').eq('child_id', child.id).gt('amount', 0).neq('reason', 'welcome')),
    supabase.from('owned_items').select('item_id').eq('child_id', child.id).then(check),
    supabase.from('topic_progress').select('topic_id, level, recent').eq('child_id', child.id).in('subject', ['maths', 'english', 'science']).then(check),
    // Maths lessons passed, any year (Maths progression, 19 Dec 2026: replaces Maths topic mastery).
    supabase.from('badges_earned').select('badge_id').eq('child_id', child.id).like('badge_id', 'lesson.maths.%').then(check),
    // English lessons passed, any year (English progression, 19 Dec 2026).
    supabase.from('badges_earned').select('badge_id').eq('child_id', child.id).like('badge_id', 'lesson.english.%').then(check),
    // Science lessons passed, any year (Science progression, 19 Dec 2026).
    supabase.from('badges_earned').select('badge_id').eq('child_id', child.id).like('badge_id', 'lesson.science.%').then(check),
  ]);

  const done = sessions.filter((s) => String(s.finished) === 'true');
  const perWeek = new Map();
  days.forEach(({ day }) => { const w = weekStart(day); perWeek.set(w, (perWeek.get(w) || 0) + 1); });
  const best = (activity) => Math.max(0, ...done.filter((s) => s.activity === activity).map((s) => s.correct));

  return {
    ...digStats(child),
    finished: done.length,
    subjects: new Set(done.map((s) => s.subject)),
    bestWeek: Math.max(0, ...perWeek.values()),
    goodWeeks: [...perWeek.values()].filter((n) => n >= 3).length,
    starsEarned: stars.reduce((n, r) => n + r.amount, 0),
    itemsOwned: items.length,
    fullyDressed: fullyDressed(child, new Set(items.map((r) => r.item_id))),
    mathsLessonsPassed: lessonPasses.length,
    bestQuickfire: best('quickfire'),
    bestMtc: best('mtc'),
    tablesPractised: new Set(done.filter((s) => s.activity === 'tables_practice' && s.table).map((s) => String(s.table))).size,
    perfectWord: done.some((s) => s.activity === 'word_problems' && s.questions > 0 && s.correct === s.questions),
    bestSwoop: best('game_swoop'),
    bestPairsTurns: Math.min(Infinity, ...done.filter((s) => s.activity === 'game_pairs' && Number(s.turns) > 0).map((s) => Number(s.turns))),
    nestFinished: done.filter((s) => s.activity === 'game_nest').length,
    // Maths games are game_*, English games english_game_*, Science games science_game_*. Each badge checks its own names.
    gamesFinished: new Set(done.filter((s) => /^(english_|science_)?game_/.test(s.activity)).map((s) => s.activity)),
    englishLessonsPassed: englishPasses.length,
    perfectSpelling: done.filter((s) => s.activity === 'english_spelling_test' && s.questions >= 10 && s.correct === s.questions).length,
    wordsLearnt: topics.filter((t) => t.topic_id.startsWith('english.spelling.word.') && wordStatus(t).learnt).length,
    perfectReading: done.some((s) => (s.activity === 'english_reading' || (s.activity === 'english_lesson' && s.passage)) && s.questions > 0 && s.correct === s.questions),
    readingLessonsPassed: englishPasses.filter((r) => r.badge_id.startsWith('lesson.english.reading.')).length,
    bestEnglishQuickfire: best('english_quickfire'),
    scienceLessonsPassed: sciencePasses.length,
    bestScienceQuickfire: best('science_quickfire'),
    perfectSort: done.some((s) => s.activity === 'science_sort' && s.correct >= 10),
  };
}

// The Victorians had only five relics until 28 Dec 2026. Anyone who had found them all by then keeps the Curator badge.
const FIRST_FIVE = ['slate', 'stamp', 'sweep_brush', 'penny_farthing', 'cracker'].map((id) => `victorians.${id}`);
const hadFirstFive = (dig) => FIRST_FIVE.every((id) => dig.relics[id] && dig.relics[id] <= '2026-12-28');

// The Time Machine's numbers, from what is saved for the child (js/data/dig-save.js).
function digStats(child) {
  const dig = digOf(child);
  return {
    digBosses: Object.keys(dig.bosses || {}).length,
    digRelics: Object.keys(dig.relics).length,
    digFullEra: hadFirstFive(dig) || ERAS.filter((e) => e.open).some((e) => relicsOf(e.id).every((r) => dig.relics[r.id])),
    digDeepest: Math.max(0, ...Object.values(dig.deepest || {})),
    digGold: Object.values(dig.quiz || {}).filter((best) => best >= QUIZ_LENGTH).length,
  };
}

// Award new badges. Returns the badges earned just now (empty if none, or if offline).
// With { report: true } a failure is thrown instead of hidden, so the Badges page can show it.
export async function checkBadges(child, { report = false } = {}) {
  try {
    const [stats, earnedRows] = await Promise.all([
      childStats(child),
      supabase.from('badges_earned').select('badge_id').eq('child_id', child.id).then(check),
    ]);
    const have = new Set(earnedRows.map((r) => r.badge_id));
    const fresh = BADGES.filter((b) => !have.has(b.id) && b.when && b.when(stats));
    if (fresh.length) {
      check(await supabase.from('badges_earned').upsert(
        fresh.map((b) => ({ child_id: child.id, badge_id: b.id })),
        { onConflict: 'child_id,badge_id', ignoreDuplicates: true }));
    }
    return fresh;
  } catch (e) {
    if (report) throw e;
    return [];
  }
}

// Days learnt this week (Monday to Sunday), as YYYY-MM-DD strings. Cached on the device for offline.
export async function daysThisWeek(child, today) {
  const key = `goshawk.week.${child.id}`;
  const monday = weekStart(today);
  try {
    const rows = check(await supabase.from('activity_days').select('day').eq('child_id', child.id).gte('day', monday));
    const list = rows.map((r) => r.day);
    try { localStorage.setItem(key, JSON.stringify({ monday, list })); } catch { /* not important */ }
    return list;
  } catch {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      return saved && saved.monday === monday ? saved.list : [];
    } catch { return []; }
  }
}

// Fully dressed: wearing a bought outfit, a bought extra and a bought colour at the same time.
function fullyDressed(child, owned) {
  const look = characterOf(child);
  const bought = (cat, style) => style && price(cat, style) > 0 && owned.has(itemId(cat, style));
  return bought('outfit', look.outfit[0]) && bought('acc', look.acc && look.acc[0]) && bought('colour', accentOf(child));
}
