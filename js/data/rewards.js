// Rewards data: stars, buying items and badges. Streaks are added in the second half of Phase 7.
import { supabase } from '../supabase.js';

// ---------- Stars ----------
// How many stars things earn. Edit freely.
export const STARS = {
  perRightAnswer: 1,
  readingPerRight: 2, // reading comprehension: each right answer
  finishRound: 5,
  newBest: 5,
  perfectCheck: 10, // 25 out of 25 in the times tables check
  // Memory Pairs: 1 star per pair found (perRightAnswer), finishing (finishRound), plus a bonus for few turns.
  pairsQuick: 10, // board finished in pairsQuickTurns turns or fewer
  pairsQuickTurns: 9,
  pairsGood: 5, // board finished in pairsGoodTurns turns or fewer
  pairsGoodTurns: 13,
};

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

const cacheKey = (childId) => `goshawk.stars.${childId}`;

// Last known balance on this device, shown straight away (and when offline).
export function cachedStars(childId) {
  try { return Number(localStorage.getItem(cacheKey(childId))) || 0; } catch { return 0; }
}

function cache(childId, balance) {
  try { localStorage.setItem(cacheKey(childId), String(balance)); } catch { /* not important */ }
}

export async function getStarBalance(childId) {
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

function newId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  return '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) =>
    (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16));
}

// Buy an item. Needs a connection. Returns the new balance.
// The item is recorded first, so buying the same thing twice can never charge twice.
export async function buyItem(childId, item) {
  const balance = await getStarBalance(childId);
  if (balance < item.price) throw new Error('not_enough');
  const owned = await supabase.from('owned_items').insert({ child_id: childId, item_id: item.id });
  if (owned.error) {
    if (owned.error.code === '23505') return balance; // already owned
    throw owned.error;
  }
  if (item.price > 0) {
    const paid = await supabase.from('star_transactions').insert({ id: newId(), child_id: childId, amount: -item.price, reason: 'purchase', ref: item.id });
    if (paid.error) throw paid.error;
  }
  cache(childId, balance - item.price);
  return balance - item.price;
}

// ---------- Badges ----------

// Returns a Map of badge id to the date it was earned.
export async function getEarnedBadges(childId) {
  const { data, error } = await supabase.from('badges_earned').select('badge_id, earned_at').eq('child_id', childId);
  if (error) throw error;
  return new Map(data.map((row) => [row.badge_id, row.earned_at]));
}
