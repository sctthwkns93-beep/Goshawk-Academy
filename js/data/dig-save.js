// What a child keeps from the Time Dig: their cave coins and relics (child_profiles.dig, patch 013).
// It is also kept on this device, and the device's copy is used until the database has it, so nothing
// is lost if the connection drops or the patch has not been run yet.
import { supabase } from '../supabase.js';
import { fixedId } from './ids.js';
import { localDay } from './progress.js';
import { addStarsLocally } from './rewards.js';

export const DIG_STARS = { relic: 5, again: 1, againADay: 3, boss: 25 };
export const AGAIN_COINS = 10; // in a chest once every relic of the era has been found

const key = (childId) => `goshawk.dig.${childId}`;
function readLocal(childId) { try { return JSON.parse(localStorage.getItem(key(childId))) || null; } catch { return null; } }
function writeLocal(childId, value) { try { localStorage.setItem(key(childId), JSON.stringify(value)); } catch { /* the database still has it */ } }

const tidy = (d) => ({ ...(d || {}), coins: Math.max(0, Math.floor(Number(d && d.coins) || 0)), relics: (d && d.relics) || {} });

export function digOf(child) {
  const mine = readLocal(child.id);
  if (!child.dig) return tidy(mine && mine.dig);
  const saved = tidy(child.dig);
  if (!mine || !mine.waiting) return saved;
  // Changes not sent yet. A relic is never taken away.
  return { ...saved, ...tidy(mine.dig), relics: { ...saved.relics, ...tidy(mine.dig).relics } };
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
    const dig = digOf(child);
    const { error } = await supabase.from('child_profiles').update({ dig }).eq('id', child.id);
    if (error) return; // offline, or patch 013 not run: it stays waiting on this device
    child.dig = dig;
    // Something may have changed while it was being sent.
    const now = readLocal(child.id);
    writeLocal(child.id, { ...now, waiting: JSON.stringify(now && now.dig) !== JSON.stringify(mine.dig) });
  }).catch(() => { /* tried again next time */ });
  return sending;
}

export const coinsOf = (child) => digOf(child).coins;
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
    const boss = id.endsWith('.boss');
    try { await pay(child.id, boss ? `dig:boss:${id}` : `dig:relic:${id}`, boss ? DIG_STARS.boss : DIG_STARS.relic); } catch { return; }
    changeDig(child, { owed: (digOf(child).owed || []).filter((x) => x !== id) });
  }
}

// A chest opened again after every relic is found: a star, up to three a day (the arcade rule).
// Returns the stars given, 0 when today's are used up or they cannot be paid.
export async function payAgain(child) {
  const refs = Array.from({ length: DIG_STARS.againADay }, (_, i) => `dig:again:${localDay()}:${i + 1}`);
  try {
    const { data, error } = await supabase.from('star_transactions').select('ref').eq('child_id', child.id).in('ref', refs);
    if (error) throw error;
    const next = refs.find((r) => !data.some((d) => d.ref === r));
    if (!next) return 0;
    await pay(child.id, next, DIG_STARS.again);
    return DIG_STARS.again;
  } catch { return 0; }
}

// An era's boss beaten: its feather for the time machine's wings, and stars the first time only.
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
// The gate has been opened: from now on the time machine can go straight to the boss.
export const gateOpened = (child, era) => Boolean((digOf(child).gates || {})[era]);
export function openGate(child, era) {
  changeDig(child, { gates: { ...digOf(child).gates, [era]: localDay() } });
  sendDig(child);
}
