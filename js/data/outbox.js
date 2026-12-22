// Keeps every result on the device until it is safely saved, and sends anything left over when the
// connection is back. A result is kept BEFORE it is sent, so it survives the app being closed
// half way, and the boards (which read this list) are right straight away. Full offline use comes
// in Phase 12.
import { saveActivity } from './progress.js';
import { recordLocalUsage } from './usage.js';
import { activeSeconds } from './active-time.js';

const KEY = 'goshawk.outbox';
let flushing = false;
const sending = new Set(); // sessions being sent right now, so the same one is never sent twice at once

function read() {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; }
}

function write(list) {
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* storage full or blocked: nothing more we can do */ }
}

export function pendingCount() {
  return read().length;
}

// Send one result, then take it off the list. Throws if it could not be saved (it stays on the list).
async function send(payload) {
  sending.add(payload.sessionId);
  try {
    await saveActivity(payload);
    write(read().filter((p) => p.sessionId !== payload.sessionId));
    window.dispatchEvent(new Event('goshawk-saved')); // the school refreshes its star count
  } finally {
    sending.delete(payload.sessionId);
  }
}

// Save now, or keep for later if that fails. Returns true if it was saved now.
export async function saveOrKeep(result) {
  // Time with the app off the screen does not count. Every activity and game saves through here.
  const payload = result.startedAt && result.endedAt
    ? { ...result, durationSeconds: activeSeconds(result.startedAt, result.endedAt) } : result;
  recordLocalUsage(payload); // daily time limit count on this device
  const list = read();
  if (!list.some((p) => p.sessionId === payload.sessionId)) write([...list, payload]);
  let saved = true;
  try { await send(payload); } catch { saved = false; }
  flush();
  return saved;
}

// Forget anything waiting for a child whose profile has been deleted: it can never be saved.
export function dropPending(childId) {
  write(read().filter((p) => p.childId !== childId));
}

// Try to send anything kept from earlier.
export async function flush() {
  if (flushing) return;
  flushing = true;
  try {
    for (const payload of read()) {
      if (sending.has(payload.sessionId)) continue;
      // One result that will not save must never hold up the ones behind it.
      try { await send(payload); } catch { if (navigator.onLine === false) break; }
    }
  } finally {
    flushing = false;
  }
}

window.addEventListener('online', () => flush());
