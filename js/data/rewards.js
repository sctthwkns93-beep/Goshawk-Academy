// Rewards data: stars, buying items and badges. The daily streak is in js/data/daily.js.
import { supabase } from '../supabase.js';
import { STARS, TESTER } from '../balance.js';
import { fixedId } from './ids.js';

// ---------- Stars ----------
// How many stars things earn: the amounts live in js/balance.js (one place for every balance number).
export { STARS };

// Memory Pairs bonus for finishing in few turns (one turn = turning over two cards).
export function pairsBonus(turns) {
  if (turns <= STARS.pairsQuickTurns) return STARS.pairsQuick;
  if (turns <= STARS.pairsGoodTurns) return STARS.pairsGood;
  return 0;
}

// Stars for an activity: right answers, plus bonuses when it was finished.
export function starsFor({ right, finished, newBest = false, perfect = false, perRight = STARS.perRightAnswer }) {
  let stars = right * perRight;
  if (finished) {
    stars += STARS.finishRound;
    if (newBest) stars += STARS.newBest;
    if (perfect) stars += STARS.perfectCheck;
  }
  return stars;
}

// The tester profile always has the same big number of stars. Which child it is comes from their name,
// noted each time the children are read or changed (js/data/family.js).
const testers = new Set();
export function noteTesters(children) {
  for (const c of children) {
    if ((c.nickname || '').trim().toLowerCase() === TESTER.name) testers.add(c.id); else testers.delete(c.id);
  }
}

export const isTester = (childId) => testers.has(childId);

const cacheKey = (childId) => `goshawk.stars.${childId}`;

// Last known balance on this device, shown straight away (and when offline).
export function cachedStars(childId) {
  if (testers.has(childId)) return TESTER.stars;
  try { return Number(localStorage.getItem(cacheKey(childId))) || 0; } catch { return 0; }
}

function cache(childId, balance) {
  try { localStorage.setItem(cacheKey(childId), String(balance)); } catch { /* not important */ }
}

export async function getStarBalance(childId) {
  if (testers.has(childId)) return TESTER.stars;
  const { data, error } = await supabase.from('star_balances').select('balance').eq('child_id', childId).limit(1);
  if (error) throw error;
  const balance = data[0] ? data[0].balance : 0;
  cache(childId, balance);
  return balance;
}

// Add stars locally straight after an activity, before the server has caught up.
export function addStarsLocally(childId, amount) {
  cache(childId, cachedStars(childId) + amount);
}

// ---------- Buying items ----------

// Buy an item. Needs a connection. Returns the new balance.
// The stars are paid first, under a fixed id for this child and item, then the item is recorded. If
// the connection drops in between, buying again carries on from there: never free, never charged twice.
export async function buyItem(childId, item) {
  const id = fixedId(`${childId}|buy|${item.id}`);
  const read = async (query) => { const { data, error } = await query; if (error) throw error; return data.length > 0; };
  const [balance, owned, paid] = await Promise.all([
    getStarBalance(childId),
    read(supabase.from('owned_items').select('item_id').eq('child_id', childId).eq('item_id', item.id)),
    read(supabase.from('star_transactions').select('id').eq('id', id)),
  ]);
  if (owned) return balance;
  const due = paid || testers.has(childId) ? 0 : item.price; // the tester is never charged
  if (balance < due) throw new Error('not_enough');
  if (due > 0) {
    const pay = await supabase.from('star_transactions').insert({ id, child_id: childId, amount: -due, reason: 'purchase', ref: item.id });
    if (pay.error && pay.error.code !== '23505') throw pay.error;
  }
  const got = await supabase.from('owned_items').insert({ child_id: childId, item_id: item.id });
  if (got.error && got.error.code !== '23505') throw got.error;
  cache(childId, balance - due);
  return balance - due;
}

// ---------- Badges ----------

// Returns a Map of badge id to the date it was earned.
export async function getEarnedBadges(childId) {
  const { data, error } = await supabase.from('badges_earned').select('badge_id, earned_at').eq('child_id', childId);
  if (error) throw error;
  return new Map(data.map((row) => [row.badge_id, row.earned_at]));
}
