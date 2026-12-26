// Daily time limits and quiet hours: how much time a child has used today and whether they can play.
// Time used = the larger of the server's total for today (daily_usage, recounted from saved sessions)
// and a count kept on this device (so it still works offline). Extra time is kept on this device.
import { supabase } from '../supabase.js';
import { localDay } from './progress.js';

const usageKey = (childId, day) => `goshawk.usage.${childId}.${day}`;
const extraKey = (childId, day) => `goshawk.extra.${childId}.${day}`;
const SERVER_WAIT_MS = 4000;

function readJson(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function writeJson(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* not important */ }
}

// Called for every activity or game as it is saved (or kept for later). Counted once per session.
export function recordLocalUsage(payload) {
  if (!payload || !payload.childId || !payload.day) return;
  window.dispatchEvent(new Event('goshawk-counted')); // js/screens/time-warning.js stops watching
  const key = usageKey(payload.childId, payload.day);
  const tally = readJson(key, { ids: [], seconds: 0 });
  if (tally.ids.includes(payload.sessionId)) return;
  tally.ids.push(payload.sessionId);
  tally.seconds += Math.max(0, Number(payload.durationSeconds) || 0);
  writeJson(key, tally);
}

export function getExtraMinutes(childId, day = localDay()) {
  return Number(readJson(extraKey(childId, day), 0)) || 0;
}

export function addExtraMinutes(childId, minutes, day = localDay()) {
  writeJson(extraKey(childId, day), getExtraMinutes(childId, day) + minutes);
}

async function serverSeconds(childId, day) {
  const query = supabase.from('daily_usage').select('seconds').eq('child_id', childId).eq('day', day).limit(1)
    .then(({ data, error }) => { if (error) throw error; return data[0] ? data[0].seconds : 0; });
  const timeout = new Promise((resolve) => { setTimeout(() => resolve(0), SERVER_WAIT_MS); });
  try { return await Promise.race([query, timeout]); } catch { return 0; }
}

export async function usedSecondsToday(childId, day = localDay()) {
  const local = readJson(usageKey(childId, day), { seconds: 0 }).seconds || 0;
  return Math.max(local, await serverSeconds(childId, day));
}

// "19:30:00" or "19:30" to minutes after midnight.
function minutesOf(time) {
  const [h, m] = String(time).split(':').map(Number);
  return h * 60 + (m || 0);
}

// "19:30:00" to "7:30pm".
export function timeText(time) {
  const mins = minutesOf(time);
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  const h12 = h % 12 || 12;
  return `${h12}:${String(m).padStart(2, '0')}${h < 12 ? 'am' : 'pm'}`;
}

// Is it quiet hours now? Works for overnight times (for example 19:30 to 07:00).
export function inQuietHours(child, now = new Date()) {
  if (!child.quiet_start || !child.quiet_end) return false;
  const start = minutesOf(child.quiet_start);
  const end = minutesOf(child.quiet_end);
  if (start === end) return false;
  const t = now.getHours() * 60 + now.getMinutes();
  return start < end ? t >= start && t < end : t >= start || t < end;
}

// Everything the app needs to decide if a child can play now.
export async function playStatus(child, now = new Date()) {
  const quiet = inQuietHours(child, now);
  const limit = Number(child.daily_limit_minutes) || 0;
  if (!limit) return { quiet, until: child.quiet_end, limited: false, timeUp: false, minutesLeft: null };
  const day = localDay(now);
  const used = await usedSecondsToday(child.id, day);
  const allowed = (limit + getExtraMinutes(child.id, day)) * 60;
  const left = Math.max(0, allowed - used);
  return { quiet, until: child.quiet_end, limited: true, timeUp: left <= 0, minutesLeft: Math.ceil(left / 60), secondsLeft: left, allowedSeconds: allowed };
}
