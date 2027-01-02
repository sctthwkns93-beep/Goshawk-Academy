// The house points jar (Scott, 22 Dec 2026; design in the project doc app/jar-design.md): one jar the
// whole family fills by learning. Points are never stored. They are worked out from lessons, practice
// and daily learning tasks saved since the jar was started, so nothing can be counted twice.
// Only the jar itself is kept, in families.jar (patch 009): { started, size, reward, filled, last }.
// last is the jar filled most recently: { at, started, reward }. The hall party runs from its time.
// A full jar STAYS full (Scott, 1 Jan 2027) until a parent writes the next prize and resets it in the
// parent area. It is being held like that while last.started is the same as started.
import { supabase } from '../supabase.js';
import { allRows } from './rows.js';
import { localDay } from './progress.js';
import { fixedId } from './ids.js';
import { HOUSE } from '../balance.js';
import { isTester } from './rewards.js';

const SUBJECTS = ['maths', 'english', 'science'];

// The tester profile takes no part in the jar (Scott, 26 Dec 2026).
export const jarChildren = (children) => children.filter((c) => !isTester(c.id));

// House points for one saved session. Games add nothing, and neither does anything stopped early.
export function pointsFor(s) {
  if (!SUBJECTS.includes(s.subject) || String(s.finished) !== 'true' || /(^|_)game_/.test(s.activity)) return 0;
  if (s.activity.endsWith('_lesson')) return HOUSE.lesson;
  return Number(s.questions) >= HOUSE.minQuestions ? HOUSE.practice : 0;
}

// Adds everything up. sessions: [{ child_id, day, points }]. Each child is capped each day, and a day
// when every child has added something earns the team bonus (only with two or more children).
export function addUp(childIds, entries, today = localDay()) {
  const days = new Map(); // day -> child -> points
  for (const e of entries) {
    if (!e.points || !childIds.includes(e.child_id)) continue;
    if (!days.has(e.day)) days.set(e.day, new Map());
    const day = days.get(e.day);
    day.set(e.child_id, Math.min(HOUSE.dayCap, (day.get(e.child_id) || 0) + e.points));
  }
  const byChild = Object.fromEntries(childIds.map((id) => [id, 0]));
  // Today before the cap, so an end screen can tell how much of the latest activity counted.
  const earnedToday = Object.fromEntries(childIds.map((id) => [id, entries.filter((e) => e.child_id === id && e.day === today).reduce((n, e) => n + e.points, 0)]));
  let total = 0;
  let teamDays = 0;
  for (const day of days.values()) {
    for (const [id, points] of day) { byChild[id] += points; total += points; }
    if (childIds.length > 1 && childIds.every((id) => day.get(id) > 0)) { total += HOUSE.team; teamDays += 1; }
  }
  const now = days.get(today) || new Map();
  return {
    total, byChild, teamDays, earnedToday,
    today: Object.fromEntries(childIds.map((id) => [id, now.get(id) || 0])),
    teamToday: childIds.length > 1 && childIds.every((id) => now.get(id) > 0),
  };
}

export const usualSize = (children) => HOUSE.sizePerChild * Math.max(1, jarChildren(children).length);

async function readFamily() {
  const { data, error } = await supabase.from('families').select('id, jar').limit(1);
  // 42703: the jar column is not there yet, so patch 009 has not been run.
  if (error && error.code === '42703') return null;
  if (error) throw error;
  return data[0] || null;
}

async function writeJar(id, jar) {
  const { error } = await supabase.from('families').update({ jar, updated_at: new Date().toISOString() }).eq('id', id);
  if (error) throw error;
}

// Results still on this device, waiting to be sent.
function waiting() {
  try { return JSON.parse(localStorage.getItem('goshawk.outbox') || '[]'); } catch { return []; }
}

// The jar as it stands: { size, reward, filled, last, party, started, total, share (0 to 1), full, byChild,
// today, earnedToday, teamToday, teamDays, held }. held: full and waiting for a parent. party: the hall party is on. Null when patch 009 has not been run. Throws when offline.
export async function jarState(children) {
  const family = await readFamily();
  if (!family || !family.jar) return null;
  let jar = family.jar;
  children = jarChildren(children);
  // The very first time: the jar starts today, empty.
  if (!jar.started) {
    jar = { size: usualSize(children), reward: '', filled: 0, ...jar, started: new Date().toISOString() };
    await writeJar(family.id, jar);
  }
  const ids = children.map((c) => c.id);
  const [sessions, tasks] = ids.length ? await Promise.all([
    allRows(() => supabase.from('sessions').select('id, child_id, subject, activity, questions, started_at, finished:details->>finished')
      .in('child_id', ids).gte('started_at', jar.started)),
    allRows(() => supabase.from('star_transactions').select('id, child_id, ref').in('child_id', ids).like('ref', 'daily:%').gte('created_at', jar.started)),
  ]) : [[], []];
  const seen = new Set(sessions.map((s) => s.id));
  const pending = waiting().filter((p) => ids.includes(p.childId) && !seen.has(p.sessionId) && p.startedAt >= jar.started)
    .map((p) => ({ child_id: p.childId, subject: p.subject, activity: p.activity, questions: (p.results || []).length, started_at: p.startedAt, finished: p.finished }));
  const entries = [...sessions, ...pending].map((s) => ({ child_id: s.child_id, day: localDay(new Date(s.started_at)), points: pointsFor(s) }));
  for (const t of tasks) {
    const [, day, task] = t.ref.split(':'); // daily:2026-12-23:maths_topic
    if (SUBJECTS.some((x) => (task || '').startsWith(`${x}_`))) entries.push({ child_id: t.child_id, day, points: HOUSE.task });
  }
  const sums = addUp(ids, entries);
  const size = Number(jar.size) || usualSize(children);
  const last = jar.last && jar.last.at ? jar.last : null;
  const party = Boolean(last) && Date.now() - new Date(last.at).getTime() < HOUSE.partyDays * 86400000;
  // A held jar stays full whatever happens next: nothing more counts, and a new size waits for the reset.
  const held = Boolean(last) && last.started === jar.started;
  const total = held ? size : sums.total;
  return { ...sums, total, size, reward: jar.reward || '', filled: Number(jar.filled) || 0, last, party, held, started: jar.started, share: Math.min(1, total / size), full: held || total >= size };
}

// The same, but a jar that has just become full is marked as filled, which starts the party. Two
// devices can notice at once: the change only goes through for the jar that is still being filled.
export async function settleJar(children) {
  const now = await jarState(children);
  if (!now || !now.full || now.held) return now;
  const family = await readFamily();
  if (family && family.jar.started === now.started && !(family.jar.last && family.jar.last.started === now.started)) {
    const at = new Date().toISOString();
    const next = { ...family.jar, filled: now.filled + 1, last: { at, started: now.started, reward: now.reward } };
    const { error } = await supabase.from('families').update({ jar: next, updated_at: at }).eq('id', family.id).eq('jar->>started', now.started);
    if (error) throw error;
  }
  return jarState(children);
}

// The stars for a full jar, for every child. Fixed ids, so nobody can ever be paid twice for one jar.
export async function payFullJar(children, last) {
  const ref = `jar:${last.started}`;
  children = jarChildren(children);
  if (!children.length) return;
  const { error } = await supabase.from('star_transactions').upsert(
    children.map((c) => ({ id: fixedId(`${c.id}|${ref}`), child_id: c.id, amount: HOUSE.fullStars, reason: 'bonus', ref })),
    { onConflict: 'id', ignoreDuplicates: true });
  if (error) throw error;
}

// How many house points an activity just saved has put in the jar: { added, capped, full, total, size }.
// Null when it earns none (a game, or stopped early) or the jar cannot be read.
export async function pointsJustAdded(children, childId, session) {
  const points = pointsFor(session);
  if (!points || !jarChildren(children).some((c) => c.id === childId)) return null;
  const jar = await jarState(children);
  if (!jar) return null;
  const all = jar.earnedToday[childId] || 0;
  const added = Math.min(HOUSE.dayCap, all) - Math.min(HOUSE.dayCap, Math.max(0, all - points));
  return { added, capped: all >= HOUSE.dayCap, full: jar.full, total: jar.total, size: jar.size };
}

// Parent area: change the size or the reward, or start again with an empty jar.
export async function changeJar(changes) {
  const family = await readFamily();
  if (!family || !family.jar) throw new Error('The database needs patch 009 first');
  await writeJar(family.id, { ...family.jar, ...changes });
}
export const emptyJar = () => changeJar({ started: new Date().toISOString() });
// After a full jar: back to 0 with the next prize. The stars are made sure of first, in case the
// jar is reset before every child has been into the school.
export async function resetJar(children, last, reward) {
  await payFullJar(children, last);
  await changeJar({ started: new Date().toISOString(), reward });
}
