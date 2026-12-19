// Daily hooks in the atrium (Phase E): three tasks on the notice board and a lost property item.
// Rules agreed with Scott (16 Dec 2026): three tasks a day that each need a real learning
// activity, 1 star each plus a small bonus for all three; one lost item a day to find and hand
// in at the reception desk for a small fixed reward. Nothing here counts towards the daily time
// limit, and the board tasks and the lost item are hidden in quiet hours.
//
// No extra database table is needed. A task is done when a session for it was saved today
// (or is waiting in the outbox). Rewards are star_transactions with an id made from the child,
// the day and the reward, so claiming twice (two devices, a retry) can never pay twice.
import { supabase } from '../supabase.js';
import { localDay } from './progress.js';
import { addStarsLocally } from './rewards.js';

// Edit freely.
export const DAILY_STARS = {
  task: 1, // each finished task
  allTasks: 2, // bonus when all three are finished
  lost: 3, // handing in the lost item
  coin: 1, // the gold coin hidden in the trophy room
};

// Daily streak (Scott, 19 Dec 2026): every day in a row with a finished learning activity pays
// more. Day 1 = 5 stars, day 2 = 10, day 3 = 15 and so on, up to day 7 (35 stars), then 35 a day
// while the streak lasts. A missed day starts again at day 1. Collected at the notice board.
export const STREAK = { step: 5, capDay: 7 };
export const streakStars = (day) => STREAK.step * Math.min(Math.max(day, 1), STREAK.capDay);

// Days in a row, from the days learnt (YYYY-MM-DD strings). If today is not in the list yet, the
// run is counted back from yesterday, so a streak is still shown until the day is missed.
export function streakFrom(days, today) {
  const set = new Set(days);
  const playedToday = set.has(today);
  const [y, m, d] = today.split('-').map(Number);
  let n = 0;
  for (let back = playedToday ? 0 : 1; ; back += 1) {
    if (!set.has(localDay(new Date(y, m - 1, d - back)))) break;
    n += 1;
  }
  return { length: n, playedToday };
}

// The child's streak now. Never throws: offline gives null.
export async function currentStreak(childId, now = new Date()) {
  try {
    const today = localDay(now);
    const from = localDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 120));
    const { data, error } = await supabase.from('activity_days').select('day').eq('child_id', childId).gte('day', from);
    if (error) throw error;
    const days = data.map((r) => r.day);
    if (pendingSessions(childId, today).length) days.push(today);
    return streakFrom(days, today);
  } catch { return null; }
}

// Each day has one Maths, one English and one Science task, picked from these lists by date.
// activities: which saved activity names count (leave out to count any activity in the subject).
// go: the room to walk to for it.
const POOLS = {
  maths: [
    { id: 'maths_any', text: 'Do any Maths activity', go: 'sumerset' },
    { id: 'maths_tables', text: 'Practise your times tables', go: 'sumerset', activities: ['mtc', 'tables_practice'] },
    { id: 'maths_quick', text: 'Play a Maths quick-fire round', go: 'sumerset', activities: ['quickfire'] },
    { id: 'maths_topic', text: 'Practise a Maths topic', go: 'sumerset', activities: ['practice', 'mixed_practice', 'word_problems'] },
  ],
  english: [
    { id: 'english_any', text: 'Do any English activity', go: 'verbshire' },
    { id: 'english_spell', text: 'Take a spelling test', go: 'verbshire', activities: ['english_spelling_test'] },
    { id: 'english_read', text: 'Read a story and answer the questions', go: 'verbshire', activities: ['english_reading'] },
    { id: 'english_topic', text: 'Practise some grammar or punctuation', go: 'verbshire', activities: ['english_practice', 'english_mixed_practice', 'english_quickfire'] },
  ],
  science: [
    { id: 'science_any', text: 'Do any Science activity', go: 'fossil_falls' },
    { id: 'science_quick', text: 'Play a Science quick-fire round', go: 'fossil_falls', activities: ['science_quickfire'] },
    { id: 'science_topic', text: 'Practise a Science topic', go: 'fossil_falls', activities: ['science_practice', 'science_mixed_practice'] },
  ],
};

// Lost property: what turns up and where. Places must be open floor in the atrium.
export const LOST_ITEMS = [
  { id: 'lunchbox', name: 'lunchbox', prop: 'lost_lunchbox' },
  { id: 'bottle', name: 'water bottle', prop: 'lost_bottle' },
  { id: 'book', name: 'library book', prop: 'lost_book' },
  { id: 'ball', name: 'football', prop: 'lost_ball' },
  { id: 'pencils', name: 'pencil case', prop: 'lost_pencils' },
];
export const LOST_PLACES = [
  { x: 4, y: 16 }, { x: 28, y: 16 }, { x: 3, y: 12 }, { x: 31, y: 14 }, { x: 12, y: 21 },
  { x: 22, y: 21 }, { x: 13, y: 23 }, { x: 20, y: 23 }, { x: 5, y: 7 }, { x: 25, y: 10 },
];

// A steady number from text, so everyone gets the same picks for the same day.
function hash(text, seed = 0) {
  let h = 2166136261 ^ seed;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  h ^= h >>> 13;
  h = Math.imul(h, 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}

// The same id every time for the same text, in UUID form (the star table needs a UUID).
function fixedId(text) {
  const hex = [0, 1, 2, 3].map((k) => hash(text, k * 7919).toString(16).padStart(8, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-a${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}

const pick = (list, day, salt) => list[hash(day + salt) % list.length];

export function tasksFor(day) {
  return ['maths', 'english', 'science'].map((subject) => ({ subject, ...pick(POOLS[subject], day, subject) }));
}

export function lostFor(day) {
  return { item: pick(LOST_ITEMS, day, 'item'), place: pick(LOST_PLACES, day, 'place') };
}

const ref = (day, what) => `daily:${day}:${what}`;

// ---------- Carrying the lost item (this device only, until it is handed in) ----------

const carryKey = (childId, day) => `goshawk.lost.${childId}.${day}`;

export function carrying(childId, day = localDay()) {
  try { return localStorage.getItem(carryKey(childId, day)) === 'carrying'; } catch { return false; }
}

export function setCarrying(childId, on, day = localDay()) {
  try {
    if (on) localStorage.setItem(carryKey(childId, day), 'carrying');
    else localStorage.removeItem(carryKey(childId, day));
  } catch { /* not important */ }
}

// ---------- Today's state ----------

// Sessions kept on this device that have not reached the server yet.
function pendingSessions(childId, day) {
  try {
    return JSON.parse(localStorage.getItem('goshawk.outbox') || '[]')
      .filter((p) => p.childId === childId && p.day === day && p.results && p.results.length)
      .map((p) => ({ subject: p.subject, activity: p.activity }));
  } catch { return []; }
}

// Everything the notice board and the lost item need for today. Never throws: offline, it
// shows today's tasks as not yet checked.
export async function dailyState(childId, now = new Date()) {
  const day = localDay(now);
  const tasks = tasksFor(day).map((t) => ({ ...t, done: false, claimed: false }));
  const lost = lostFor(day);
  const state = { day, tasks, lost, lostReturned: false, bonusClaimed: false, offline: false,
    streak: { length: 0, playedToday: false, claimed: false } };
  try {
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const [sessions, stars] = await Promise.all([
      supabase.from('sessions').select('subject, activity, questions, duration_seconds')
        .eq('child_id', childId).gte('started_at', midnight.toISOString()),
      supabase.from('star_transactions').select('ref').eq('child_id', childId).like('ref', `daily:${day}:%`),
    ]);
    if (sessions.error) throw sessions.error;
    if (stars.error) throw stars.error;
    const done = sessions.data.filter((s) => s.questions > 0 || s.duration_seconds >= 30)
      .concat(pendingSessions(childId, day));
    const claimed = new Set(stars.data.map((r) => r.ref));
    for (const t of tasks) {
      t.done = done.some((s) => s.subject === t.subject && (!t.activities || t.activities.includes(s.activity)));
      t.claimed = claimed.has(ref(day, t.id));
    }
    state.bonusClaimed = claimed.has(ref(day, 'all'));
    state.lostReturned = claimed.has(ref(day, 'lost'));
    const run = await currentStreak(childId, now);
    if (run) state.streak = { ...run, claimed: claimed.has(ref(day, 'streak')) };
    if (state.lostReturned) setCarrying(childId, false, day);
  } catch {
    state.offline = true;
  }
  return state;
}

// True when the board has stars waiting to be collected.
export function starsWaiting(state) {
  if (state.offline) return false;
  const tasks = state.tasks.some((t) => t.done && !t.claimed);
  const streak = state.streak.playedToday && !state.streak.claimed;
  return tasks || streak || (state.tasks.every((t) => t.done) && !state.bonusClaimed);
}

async function pay(childId, day, what, amount) {
  const r = ref(day, what);
  const { error } = await supabase.from('star_transactions').upsert(
    { id: fixedId(`${childId}|${r}`), child_id: childId, amount, reason: 'bonus', ref: r },
    { onConflict: 'id', ignoreDuplicates: true });
  if (error) throw error;
  addStarsLocally(childId, amount);
}

// Collect the stars for finished tasks (and the bonus). Returns how many stars were added.
// Needs a connection: throws if the stars could not be saved.
export async function collectTasks(childId, state) {
  let added = 0;
  for (const t of state.tasks) {
    if (t.done && !t.claimed) {
      await pay(childId, state.day, t.id, DAILY_STARS.task);
      t.claimed = true;
      added += DAILY_STARS.task;
    }
  }
  if (state.streak.playedToday && !state.streak.claimed) {
    const amount = streakStars(state.streak.length);
    await pay(childId, state.day, 'streak', amount);
    state.streak.claimed = true;
    added += amount;
  }
  if (state.tasks.every((t) => t.done) && !state.bonusClaimed) {
    await pay(childId, state.day, 'all', DAILY_STARS.allTasks);
    state.bonusClaimed = true;
    added += DAILY_STARS.allTasks;
  }
  return added;
}

// Hand in today's lost item. Returns the stars added. Throws if it could not be saved.
export async function handInLost(childId, state) {
  if (state.lostReturned) return 0;
  await pay(childId, state.day, 'lost', DAILY_STARS.lost);
  state.lostReturned = true;
  setCarrying(childId, false, state.day);
  return DAILY_STARS.lost;
}

// ---------- The trophy room's hidden gold coin ----------
// One a day, in a different place (the same for every child), worth DAILY_STARS.coin.
// Places are floor tiles in js/world/maps/trophy.js that nothing stands on.
export const COIN_PLACES = [
  { x: 1, y: 9 }, { x: 26, y: 9 }, { x: 6, y: 13 }, { x: 21, y: 13 }, { x: 6, y: 17 },
  { x: 21, y: 17 }, { x: 1, y: 18 }, { x: 26, y: 18 }, { x: 13, y: 7 }, { x: 14, y: 19 },
];

export function coinFor(day = localDay()) {
  return pick(COIN_PLACES, day, 'coin');
}

const coinKey = (childId, day) => `goshawk.coin.${childId}.${day}`;

// Whether today's coin has been found: the device remembers straight away, the server is checked too.
export async function coinFound(childId, day = localDay()) {
  try { if (localStorage.getItem(coinKey(childId, day)) === '1') return true; } catch { /* not important */ }
  const { data, error } = await supabase.from('star_transactions').select('ref').eq('child_id', childId).eq('ref', ref(day, 'coin'));
  if (error) throw error;
  return data.length > 0;
}

// Pick up today's coin. Needs a connection; paying twice is impossible (fixed id).
export async function collectCoin(childId, day = localDay()) {
  await pay(childId, day, 'coin', DAILY_STARS.coin);
  try { localStorage.setItem(coinKey(childId, day), '1'); } catch { /* not important */ }
  return DAILY_STARS.coin;
}
