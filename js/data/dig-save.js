// What a child keeps from the Time Machine: their coins and relics (child_profiles.dig, patch 013).
// It is also kept on this device, and the device's copy is used until the database has it, so nothing
// is lost if the connection drops or the patch has not been run yet.
import { supabase } from '../supabase.js';
import { fixedId } from './ids.js';
import { localDay } from './progress.js';
import { addStarsLocally, isTester } from './rewards.js';
import { TESTER } from '../balance.js';
import { WEAPONS, ownsWeapon, weaponOf } from '../content/dig-weapons.js';

export const DIG_STARS = { relic: 5, again: 1, againADay: 3, boss: 25, quiz: 50, photo: 5, first: 25 }; // photo, first: a new animal, and a place's first mission (Geography)
export const QUIZ_COINS = 50; // with the quiz's stars, for full marks the first time (Scott, 28 Dec 2026)
export const AGAIN_COINS = 10; // in a chest once every relic of the era has been found

const key = (childId) => `goshawk.dig.${childId}`;
function readLocal(childId) { try { return JSON.parse(localStorage.getItem(key(childId))) || null; } catch { return null; } }
function writeLocal(childId, value) { try { localStorage.setItem(key(childId), JSON.stringify(value)); } catch { /* the database still has it */ } }

const tidy = (d) => ({ ...(d || {}), coins: Math.max(0, Math.floor(Number(d && d.coins) || 0)), relics: (d && d.relics) || {} });

// Two copies made into one: what was saved, with this device's newer changes on top. Whatever a child has
// won or bought is never taken away by an older copy: relics, bosses, things from the shop, the deepest floor, and today's feather and
// open hatch (an iPad left open since yesterday, say, while they played on another).
const later = (a, b) => [a, b].filter(Boolean).sort().pop();
function joinDig(saved, mine) {
  const out = { ...saved, ...mine, relics: { ...saved.relics, ...mine.relics } };
  if (saved.owned || mine.owned) out.owned = { ...saved.owned, ...mine.owned };
  if (saved.bosses || mine.bosses) out.bosses = { ...saved.bosses, ...mine.bosses };
  if (saved.deepest || mine.deepest) {
    out.deepest = { ...saved.deepest, ...mine.deepest };
    for (const [era, floor] of Object.entries(saved.deepest || {})) out.deepest[era] = Math.max(floor, out.deepest[era] || 0);
  }
  if (saved.quiz || mine.quiz) {
    out.quiz = { ...saved.quiz, ...mine.quiz };
    for (const [era, best] of Object.entries(saved.quiz || {})) out.quiz[era] = Math.max(best, out.quiz[era] || 0);
  }
  if (saved.missions || mine.missions) out.missions = { ...mine.missions, ...saved.missions };
  if (saved.snaps || mine.snaps) {
    out.snaps = { ...saved.snaps, ...mine.snaps };
    for (const [animal, stars] of Object.entries(saved.snaps || {})) out.snaps[animal] = Math.max(stars, out.snaps[animal] || 0);
  }
  for (const day of ['feather', 'hatch', 'compass', 'geo_hatch']) { const d = later(saved[day], mine[day]); if (d) out[day] = d; }
  return out;
}

export function digOf(child) {
  const mine = readLocal(child.id);
  if (!child.dig) return tidy(mine && mine.dig);
  const saved = tidy(child.dig);
  if (!mine || !mine.waiting) return saved;
  return joinDig(saved, tidy(mine.dig)); // changes not sent yet
}

// Change it on this device now. sendDig puts it in the database.
export function changeDig(child, changes) {
  const dig = { ...digOf(child), ...changes };
  writeLocal(child.id, { dig, waiting: true });
  return dig;
}

let sending = Promise.resolve();
export function sendDig(child) {
  sending = sending.then(async () => {
    const mine = readLocal(child.id);
    if (!mine || !mine.waiting) return;
    // Another device may have saved since this one started: join on to what is there now.
    const { data, error: unread } = await supabase.from('child_profiles').select('dig').eq('id', child.id).maybeSingle();
    if (unread) return; // offline, or patch 013 not run: it stays waiting on this device
    const dig = data && data.dig ? joinDig(tidy(data.dig), digOf(child)) : digOf(child);
    const { error } = await supabase.from('child_profiles').update({ dig }).eq('id', child.id);
    if (error) return;
    child.dig = dig;
    // Something may have changed while it was being sent.
    const now = readLocal(child.id);
    writeLocal(child.id, { ...now, waiting: JSON.stringify(now && now.dig) !== JSON.stringify(mine.dig) });
  }).catch(() => { /* tried again next time */ });
  return sending;
}

// The Tester always has plenty, as with stars (Scott, 28 Dec 2026).
export const coinsOf = (child) => (isTester(child.id) ? TESTER.stars : digOf(child).coins);

// Both shops (js/screens/dig-shop.js). Something used up (the bun, the trail mix) is kept under its own name until then. Paying and getting it are one change, so neither can happen alone.
// Returns false if there are not enough coins or the child already has it. A stronger weapon goes straight into the hand.
export const hasGear = (dig, item) => Boolean(item.usedUp ? dig[item.id] : (dig.owned || {})[item.id]);
export function buyGear(child, item) {
  const dig = digOf(child);
  const coins = coinsOf(child);
  if (coins < item.price || hasGear(dig, item)) return false;
  const changes = { coins: coins - item.price };
  if (item.usedUp) changes[item.id] = true;
  else changes.owned = { ...dig.owned, [item.id]: localDay() };
  if (item.power > weaponOf(dig).power) changes.weapon = item.id;
  changeDig(child, changes);
  sendDig(child);
  return true;
}
export function holdWeapon(child, id) {
  if (!WEAPONS.some((w) => w.id === id) || !ownsWeapon(digOf(child), id)) return;
  changeDig(child, { weapon: id });
  sendDig(child);
}
export const hasRelic = (child, id) => Boolean(digOf(child).relics[id]);

const pay = async (childId, ref, amount) => {
  const { error } = await supabase.from('star_transactions').upsert(
    { id: fixedId(`${childId}|${ref}`), child_id: childId, amount, reason: 'bonus', ref }, { onConflict: 'id', ignoreDuplicates: true });
  if (error) throw error;
  addStarsLocally(childId, amount);
};

// A new relic: kept at once, with its stars. If they cannot be paid now they are owed, and settled later.
export async function keepRelic(child, id) {
  const dig = digOf(child);
  changeDig(child, { relics: { ...dig.relics, [id]: localDay() }, owed: [...(dig.owed || []), id] });
  await settleRelics(child);
  await sendDig(child);
}
export async function settleRelics(child) {
  for (const id of digOf(child).owed || []) {
    const kind = ['boss', 'quiz', 'photo', 'first'].find((k) => id.endsWith(`.${k}`)) || 'relic';
    try { await pay(child.id, `dig:${kind}:${id}`, DIG_STARS[kind]); } catch { return; }
    changeDig(child, { owed: (digOf(child).owed || []).filter((x) => x !== id) });
  }
}

// A chest opened again after every relic is found: a star, up to three a day (the arcade rule).
// Returns the stars given, 0 when today's are used up or they cannot be paid. what: 'trip' for Geography's own three.
export async function payAgain(child, what = 'again') {
  const refs = Array.from({ length: DIG_STARS.againADay }, (_, i) => `dig:${what}:${localDay()}:${i + 1}`);
  try {
    const { data, error } = await supabase.from('star_transactions').select('ref').eq('child_id', child.id).in('ref', refs);
    if (error) throw error;
    const next = refs.find((r) => !data.some((d) => d.ref === r));
    if (!next) return 0;
    await pay(child.id, next, DIG_STARS.again);
    return DIG_STARS.again;
  } catch { return 0; }
}

// An era's boss beaten: this unlocks the next era, and pays stars the first time only.
// Returns the stars given.
export const bossBeaten = (child, era) => Boolean((digOf(child).bosses || {})[era]);
export async function beatBoss(child, era) {
  if (bossBeaten(child, era)) return 0;
  const dig = digOf(child);
  changeDig(child, { bosses: { ...dig.bosses, [era]: localDay() }, owed: [...(dig.owed || []), `${era}.boss`] });
  await settleRelics(child);
  await sendDig(child);
  return DIG_STARS.boss;
}

// The museum's quizzes: the best score for each era is kept, and full marks pay stars and coins the first time only.
// Returns the stars given.
export const quizBest = (child, era) => (digOf(child).quiz || {})[era];
export async function keepQuiz(child, era, right, of) {
  const dig = digOf(child);
  const best = quizBest(child, era);
  if (best !== undefined && best >= right) return 0;
  const full = right === of;
  changeDig(child, { quiz: { ...dig.quiz, [era]: right }, ...(full ? { coins: dig.coins + QUIZ_COINS, owed: [...(dig.owed || []), `${era}.quiz`] } : {}) });
  if (full) await settleRelics(child);
  await sendDig(child);
  return full ? DIG_STARS.quiz : 0;
}

// A Geography mission finished: the place's first pays 25 stars and opens the next place, later ones a star each,
// up to three a day (Scott, 28 Dec 2026). Returns the stars given.
export const missionDone = (child, place) => Boolean((digOf(child).missions || {})[place]);
export async function finishMission(child, place) {
  if (missionDone(child, place)) return payAgain(child, 'trip');
  const dig = digOf(child);
  changeDig(child, { missions: { ...dig.missions, [place]: localDay() }, owed: [...(dig.owed || []), `${place}.first`] });
  await settleRelics(child);
  await sendDig(child);
  return DIG_STARS.first;
}

// Out of hearts or supplies: a tenth of the coins are lost (rounded down), though never the Tester's. Returns how many.
export function dropCoins(child) {
  const lost = isTester(child.id) ? 0 : Math.floor(coinsOf(child) / 10);
  if (lost) changeDig(child, { coins: coinsOf(child) - lost });
  sendDig(child);
  return lost;
}
