// How much the school has bloomed (Phase F). One step for every unit the child has mastered,
// counted as the certificates earned in Maths (six areas, seven in Year 6), Science (five units) and English (five),
// as shown on the work boards (16 steps in all). The last known number is kept on the
// device so the hall looks the same offline. Year 2 has 15 certificates (Science has four units), so
// earning every one counts as all 16 steps.
import { certificateState } from '../screens/maths/certificates.js';

const ALL_STEPS = 16;
const key = (childId) => `goshawk.bloom.${childId}`;
const seenKey = (childId) => `goshawk.bloomSeen.${childId}`;

export function cachedBloom(childId) {
  try { return Number(localStorage.getItem(key(childId))) || 0; } catch { return 0; }
}

// The number of units mastered. Test hook: window.__worldBloom.
export async function bloomCount(child) {
  if (typeof window !== 'undefined' && window.__worldBloom != null) return Number(window.__worldBloom);
  try {
    let n = 0;
    let all = true;
    for (const subject of ['maths', 'science', 'english']) {
      const areas = await certificateState(child, subject);
      if (!areas) return cachedBloom(child.id);
      n += areas.filter((a) => a.earned).length;
      if (areas.some((a) => !a.earned)) all = false;
    }
    if (all) n = Math.max(n, ALL_STEPS);
    try { localStorage.setItem(key(child.id), String(n)); } catch { /* not important */ }
    return n;
  } catch {
    return cachedBloom(child.id);
  }
}

// The number last shown to this child (null the first time), and remember a new one.
export function lastSeenBloom(childId) {
  try { const v = localStorage.getItem(seenKey(childId)); return v == null ? null : Number(v); } catch { return null; }
}
export function setSeenBloom(childId, n) {
  try { localStorage.setItem(seenKey(childId), String(n)); } catch { /* not important */ }
}
