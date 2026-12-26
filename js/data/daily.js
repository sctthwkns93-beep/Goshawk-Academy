// Daily hooks in the atrium (Phase E): tasks on the notice board and a lost property item.
// Rules agreed with Scott (16 Dec 2026): three tasks a day that each need a real learning
// activity, 1 star each plus a small bonus for all three; one lost item a day to find and hand
// in at the reception desk for a small fixed reward. Nothing here counts towards the daily time
// limit, and the board tasks and the lost item are hidden in quiet hours.
//
// Two extra tasks (Scott, 20 Dec 2026): "Catch a fish" (done by a saved fishing round with at
// least one fish) and "Find the secret cheese string" (hidden in a different room each day).
// The bonus needs every task shown. The fish task is left out when plaza games are switched off.
//
// No extra database table is needed. A task is done when a session for it was saved today
// (or is waiting in the outbox). Rewards are star_transactions with an id made from the child,
// the day and the reward, so claiming twice (two devices, a retry) can never pay twice.
import { supabase } from '../supabase.js';
import { localDay } from './progress.js';
import { addStarsLocally } from './rewards.js';
import { DAILY_STARS, STREAK } from '../balance.js';
import { hash, fixedId } from './ids.js';

// Star amounts live in js/balance.js (one place for every balance number).
export { DAILY_STARS, STREAK };

// Daily streak (Scott, 19 Dec 2026, reworked 21 Dec 2026): every day in a row with a finished
// learning activity pays a flat STREAK.daily stars, collected at the notice board. A shield forgives
// one missed day: the streak carries on but that day does not add to the number. A new shield is
// earned after every STREAK.shieldEvery days in a row, and only one is held at a time. A second
// missed day in a row (or a missed day with no shield) starts again at day 1. Milestones
// (STREAK.milestones) pay once per child, ever, and most also give a streak-only dorm item.

// Days in a row, from the days learnt (YYYY-MM-DD strings), replaying every day from the first.
// Today is not counted as missed until it is over, so a streak still shows until the day is missed.
// Returns the length, whether today is done, whether a shield is held now, and the last day a
// shield covered (null if none), so the screen can say "Your shield saved your streak!".
export function streakFrom(days, today) {
  const set = new Set(days);
  const playedToday = set.has(today);
  const first = [...set].filter((d) => d <= today).sort()[0];
  let length = 0;
  let shield = false;
  let saved = null;
  if (first) {
    const [y, m, d] = first.split('-').map(Number);
    const [ty, tm, td] = today.split('-').map(Number);
    const end = new Date(ty, tm - 1, td).getTime();
    for (let t = new Date(y, m - 1, d); t.getTime() <= end; t = new Date(t.getFullYear(), t.getMonth(), t.getDate() + 1)) {
      const day = localDay(t);
      if (set.has(day)) {
        length += 1;
        if (length % STREAK.shieldEvery === 0) shield = true;
      } else if (day !== today && length > 0) {
        if (shield) { shield = false; saved = day; } else length = 0;
      }
    }
  }
  return { length, playedToday, shield, saved };
}

// The child's streak now. Never throws: offline gives null.
export async function currentStreak(childId, now = new Date()) {
  try {
    const today = localDay(now);
    const from = localDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 400));
    const { data, error } = await supabase.from('activity_days').select('day').eq('child_id', childId).gte('day', from);
    if (error) throw error;
    const days = data.map((r) => r.day);
    if (pendingSessions(childId, today).some((s) => s.finished)) days.push(today); // as on the server: finished ones only
    return streakFrom(days, today);
  } catch { return null; }
}

// The next milestone not yet won, for the notice board ("3 more days to ..."), or null.
export const nextMilestone = (length, paid) => STREAK.milestones.find((m) => m.day > length && !paid.includes(m.day)) || null;

// Milestone prizes not yet paid for this streak length. Each is { day, stars, item? }.
export const milestonesDue = (length, paid) => STREAK.milestones.filter((m) => length >= m.day && !paid.has(m.day));

// Each day has one Maths, one English and one Science task, picked from these lists by date.
// activities: which saved activity names count (leave out to count any activity in the subject).
// go: the room to walk to for it.
// Lessons count too (Scott's lessons replaced most of the older activities on 19 Dec 2026): lesson says
// which ones, from the lesson's session. Reading and Spelling lessons only count for their own tasks.
const isReading = (s) => Boolean(s.passage);
const isSpelling = (s) => /\.spelling\./.test(s.topic_id || '');
const POOLS = {
  maths: [
    { id: 'maths_any', text: 'Do any Maths activity', go: 'sumerset' },
    { id: 'maths_tables', text: 'Practise your times tables', go: 'sumerset', activities: ['mtc', 'tables_practice'] },
    { id: 'maths_quick', text: 'Play a Maths quick-fire round', go: 'sumerset', activities: ['quickfire'] },
    { id: 'maths_topic', text: 'Practise a Maths topic', go: 'sumerset', activities: ['practice', 'mixed_practice', 'word_problems'], lesson: () => true },
  ],
  english: [
    { id: 'english_any', text: 'Do any English activity', go: 'verbshire' },
    { id: 'english_spell', text: 'Take a spelling test', go: 'verbshire', activities: ['english_spelling_test'], lesson: isSpelling },
    { id: 'english_read', text: 'Read a story and answer the questions', go: 'verbshire', activities: [], lesson: isReading },
    { id: 'english_topic', text: 'Practise some grammar or punctuation', go: 'verbshire', activities: ['english_practice', 'english_mixed_practice', 'english_quickfire'], lesson: (s) => !isReading(s) && !isSpelling(s) },
  ],
  science: [
    { id: 'science_any', text: 'Do any Science activity', go: 'fossil_falls' },
    { id: 'science_quick', text: 'Play a Science quick-fire round', go: 'fossil_falls', activities: ['science_quickfire'] },
    { id: 'science_topic', text: 'Practise a Science topic', go: 'fossil_falls', activities: ['science_practice', 'science_mixed_practice', 'science_sort'], lesson: () => true },
  ],
};

// Does this session (subject, activity, topic_id, passage) finish this task?
const counts = (task, s) => s.subject === task.subject && (!task.activities || task.activities.includes(s.activity)
  || Boolean(task.lesson && s.activity === `${task.subject}_lesson` && task.lesson(s)));

// Lost property: what turns up and where. Places must be open floor in the atrium.
export const LOST_ITEMS = [
  { id: 'lunchbox', name: 'lunchbox', prop: 'lost_lunchbox' },
  { id: 'bottle', name: 'water bottle', prop: 'lost_bottle' },
  { id: 'book', name: 'library book', prop: 'lost_book' },
  { id: 'ball', name: 'football', prop: 'lost_ball' },
  { id: 'pencils', name: 'pencil case', prop: 'lost_pencils' },
];
export const LOST_PLACES = [
  { x: 8, y: 16 }, { x: 32, y: 16 }, { x: 8, y: 14 }, { x: 35, y: 14 }, { x: 18, y: 21 },
  { x: 23, y: 21 }, { x: 17, y: 23 }, { x: 24, y: 23 }, { x: 9, y: 7 }, { x: 29, y: 10 },
];

const pick = (list, day, salt) => list[hash(day + salt) % list.length];

export function tasksFor(day, { plaza = true } = {}) {
  const learning = ['maths', 'english', 'science'].map((subject) => ({ subject, stars: DAILY_STARS.task, ...pick(POOLS[subject], day, subject) }));
  const extras = [];
  if (plaza) extras.push({ subject: 'plaza', kind: 'fish', id: 'fish', text: 'Catch a fish at the pond', go: 'atrium', stars: DAILY_STARS.fish });
  extras.push({ subject: 'hunt', kind: 'cheese', id: 'cheese', text: 'Find the secret cheese string', go: null, stars: DAILY_STARS.cheese });
  return [...learning, ...extras];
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
      .map((p) => ({ subject: p.subject, activity: p.activity, topic_id: p.topicId, passage: p.details && p.details.passage, finished: p.finished }));
  } catch { return []; }
}

// A fishing round with at least one fish that is still waiting in the outbox.
function pendingFish(childId, day) {
  try {
    return JSON.parse(localStorage.getItem('goshawk.outbox') || '[]')
      .some((p) => p.childId === childId && p.day === day && p.activity === 'game_fishing' && p.details && p.details.fish > 0);
  } catch { return false; }
}

// Everything the notice board and the lost item need for today. Never throws: offline, it
// shows today's tasks as not yet checked.
export async function dailyState(childId, now = new Date(), { plaza = true } = {}) {
  const day = localDay(now);
  const tasks = tasksFor(day, { plaza }).map((t) => ({ ...t, done: false, claimed: false }));
  const lost = lostFor(day);
  const state = { day, tasks, lost, lostReturned: false, bonusClaimed: false, offline: false,
    streak: { length: 0, playedToday: false, claimed: false, shield: false, saved: null, due: [], gotItems: [], paid: [] } };
  try {
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const [sessions, stars] = await Promise.all([
      supabase.from('sessions').select('subject, activity, topic_id, questions, duration_seconds, fish:details->>fish, passage:details->>passage')
        .eq('child_id', childId).gte('started_at', midnight.toISOString()),
      supabase.from('star_transactions').select('ref').eq('child_id', childId).like('ref', `daily:${day}:%`),
    ]);
    if (sessions.error) throw sessions.error;
    if (stars.error) throw stars.error;
    const done = sessions.data.filter((s) => s.questions > 0 || s.duration_seconds >= 30)
      .concat(pendingSessions(childId, day));
    const claimed = new Set(stars.data.map((r) => r.ref));
    const fished = sessions.data.some((s) => s.activity === 'game_fishing' && Number(s.fish) > 0) || pendingFish(childId, day);
    for (const t of tasks) {
      t.claimed = claimed.has(ref(day, t.id));
      if (t.kind === 'fish') t.done = fished;
      else if (t.kind === 'cheese') { t.done = t.claimed || cheeseSeen(childId, day); t.claimed = t.done; } // paid when picked up, never at the board
      else t.done = done.some((s) => counts(t, s));
    }
    state.bonusClaimed = claimed.has(ref(day, 'all'));
    state.lostReturned = claimed.has(ref(day, 'lost'));
    const run = await currentStreak(childId, now);
    if (run) {
      const mine = await supabase.from('star_transactions').select('ref').eq('child_id', childId).like('ref', 'streak:%');
      if (mine.error) throw mine.error;
      const paid = new Set(mine.data.map((r) => Number(r.ref.split(':')[1])));
      let due = run.playedToday ? milestonesDue(run.length, paid) : [];
      // Days 14 and 21 gave only stars before 26 Dec 2026: a child already paid still gets the item.
      const items = STREAK.milestones.filter((m) => m.item && paid.has(m.day));
      if (items.length) {
        const have = await supabase.from('owned_items').select('item_id').eq('child_id', childId).in('item_id', items.map((m) => `dorm_item_${m.item}`));
        if (have.error) throw have.error;
        const got = new Set(have.data.map((r) => r.item_id));
        due = [...items.filter((m) => !got.has(`dorm_item_${m.item}`)).map((m) => ({ ...m, stars: 0 })), ...due];
      }
      state.streak = { ...run, claimed: claimed.has(ref(day, 'streak')), due, gotItems: [], paid: [...paid] };
    }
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
  const streak = (state.streak.playedToday && !state.streak.claimed) || state.streak.due.length > 0;
  return tasks || streak || (state.tasks.every((t) => t.done) && !state.bonusClaimed);
}

async function pay(childId, day, what, amount) {
  return payRef(childId, ref(day, what), amount);
}

async function payRef(childId, r, amount) {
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
      await pay(childId, state.day, t.id, t.stars);
      t.claimed = true;
      added += t.stars;
    }
  }
  if (state.streak.playedToday && !state.streak.claimed) {
    const amount = STREAK.daily;
    await pay(childId, state.day, 'streak', amount);
    state.streak.claimed = true;
    added += amount;
  }
  // Milestones: the dorm item first (safe to repeat), then the stars, whose record marks it as paid.
  for (const m of state.streak.due) {
    if (m.item) {
      const owned = await supabase.from('owned_items').insert({ child_id: childId, item_id: `dorm_item_${m.item}` });
      if (owned.error && owned.error.code !== '23505') throw owned.error;
      state.streak.gotItems.push(m.item);
    }
    if (m.stars) await payRef(childId, `streak:${m.day}`, m.stars); // 0: the stars were paid before
    if (!state.streak.paid.includes(m.day)) state.streak.paid.push(m.day);
    added += m.stars;
  }
  state.streak.due = [];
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

// ---------- The secret cheese string ----------
// One a day, in a different room and place (the same for every child). It is paid when it is
// picked up (like the gold coin), and the board then shows the task as done. The board gives no
// hint, but the cheese string glints now and then so a sharp eye can spot it. Places are open
// floor tiles that can be walked to and are not doors or spots; the picture is 22 pixels tall, so
// the tile below each one is open floor too.
export const CHEESE_PLACES = {
  atrium: [{ x: 9, y: 9 }, { x: 32, y: 9 }, { x: 20, y: 7 }, { x: 21, y: 20 }, { x: 10, y: 14 }, { x: 32, y: 14 }, { x: 12, y: 19 }, { x: 29, y: 19 }, { x: 20, y: 3 }, { x: 11, y: 5 }],
  sumerset: [{ x: 10, y: 3 }, { x: 17, y: 3 }, { x: 3, y: 5 }, { x: 15, y: 5 }, { x: 8, y: 13 }, { x: 18, y: 9 }, { x: 11, y: 11 }, { x: 15, y: 13 }, { x: 3, y: 13 }],
  verbshire: [{ x: 12, y: 3 }, { x: 18, y: 3 }, { x: 10, y: 5 }, { x: 14, y: 5 }, { x: 10, y: 7 }, { x: 20, y: 7 }, { x: 4, y: 10 }, { x: 16, y: 10 }, { x: 22, y: 11 }, { x: 3, y: 6 }],
  fossil_falls: [{ x: 4, y: 3 }, { x: 10, y: 3 }, { x: 8, y: 5 }, { x: 6, y: 8 }, { x: 19, y: 8 }, { x: 17, y: 9 }, { x: 6, y: 11 }, { x: 10, y: 12 }, { x: 21, y: 9 }],
  trophy: [{ x: 5, y: 3 }, { x: 22, y: 3 }, { x: 4, y: 8 }, { x: 23, y: 8 }, { x: 8, y: 12 }, { x: 19, y: 12 }, { x: 5, y: 16 }, { x: 22, y: 16 }, { x: 6, y: 20 }, { x: 20, y: 20 }],
};

// Today's room and tile. Every room is equally likely.
export function cheeseFor(day = localDay()) {
  const room = pick(Object.keys(CHEESE_PLACES), day, 'cheeseRoom');
  return { room, place: pick(CHEESE_PLACES[room], day, 'cheesePlace') };
}

const cheeseKey = (childId, day) => `goshawk.cheese.${childId}.${day}`;

// Whether this device has already picked it up today (the board also checks the saved stars).
export function cheeseSeen(childId, day = localDay()) {
  try { return localStorage.getItem(cheeseKey(childId, day)) === '1'; } catch { return false; }
}

// Pick up today's cheese string. Needs a connection; paying twice is impossible (fixed id).
export async function collectCheese(childId, day = localDay()) {
  await pay(childId, day, 'cheese', DAILY_STARS.cheese);
  try { localStorage.setItem(cheeseKey(childId, day), '1'); } catch { /* not important */ }
  return DAILY_STARS.cheese;
}
