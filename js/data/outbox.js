// Keeps results on the device if they cannot be sent (for example the Wi-Fi drops),
// and sends them when the connection is back. Full offline use comes in Phase 12.
import { saveActivity } from './progress.js';
import { recordLocalUsage } from './usage.js';

const KEY = 'goshawk.outbox';
let flushing = false;

function read() {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; }
}

function write(list) {
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* storage full or blocked: nothing more we can do */ }
}

export function pendingCount() {
  return read().length;
}

// Save now, or keep for later if that fails. Returns true if it was saved now.
export async function saveOrKeep(payload) {
  recordLocalUsage(payload); // daily time limit count on this device
  let saved = true;
  try {
    await saveActivity(payload);
  } catch {
    saved = false;
    const list = read();
    if (!list.some((p) => p.sessionId === payload.sessionId)) list.push(payload);
    write(list);
  }
  flush();
  return saved;
}

// Try to send anything kept from earlier.
export async function flush() {
  if (flushing) return;
  flushing = true;
  try {
    let list = read();
    for (const payload of list) {
      try {
        await saveActivity(payload);
        list = read().filter((p) => p.sessionId !== payload.sessionId);
        write(list);
      } catch {
        if (payload.subject === 'plaza') continue; // A plaza game must never hold up learning results.
        break; // Still offline: try again later.
      }
    }
  } finally {
    flushing = false;
  }
}

window.addEventListener('online', () => flush());
