// The house points jar (Scott, 22 Dec 2026; design in the project doc app/jar-design.md): one jar the
// whole family fills by learning. Points are never stored. They are worked out from lessons, practice
// and daily learning tasks saved since the jar was started, so nothing can be counted twice.
// Only the jar itself is kept, in families.jar (patch 009): { started, size, reward, filled }.
import { supabase } from '../supabase.js';
import { allRows } from './rows.js';
import { localDay } from './progress.js';
import { HOUSE } from '../balance.js';

const SUBJECTS = ['maths', 'english', 'science'];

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
  let total = 0;
  let teamDays = 0;
  for (const day of days.values()) {
    for (const [id, points] of day) { byChild[id] += points; total += points; }
    if (childIds.length > 1 && childIds.every((id) => day.get(id) > 0)) { total += HOUSE.team; teamDays += 1; }
  }
  const now = days.get(today) || new Map();
  return {
    total, byChild, teamDays,
    today: Object.fromEntries(childIds.map((id) => [id, now.get(id) || 0])),
    teamToday: childIds.length > 1 && childIds.every((id) => now.get(id) > 0),
  };
}

export const usualSize = (children) => HOUSE.sizePerChild * Math.max(1, children.length);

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

// The jar as it stands: { size, reward, filled, started, total, share (0 to 1), full, byChild, today,
// teamToday, teamDays }. Null when patch 009 has not been run. Throws when offline.
export async function jarState(children) {
  const family = await readFamily();
  if (!family || !family.jar) return null;
  let jar = family.jar;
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
  return { ...sums, size, reward: jar.reward || '', filled: Number(jar.filled) || 0, started: jar.started, share: Math.min(1, sums.total / size), full: sums.total >= size };
}

// Parent area: change the size or the reward, or start again with an empty jar.
export async function changeJar(changes) {
  const family = await readFamily();
  if (!family || !family.jar) throw new Error('The database needs patch 009 first');
  await writeJar(family.id, { ...family.jar, ...changes });
}
export const emptyJar = () => changeJar({ started: new Date().toISOString() });
