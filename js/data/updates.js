// Is there a newer copy of the app on the website than the one running? version.json is read past
// the browser's cache and compared with the version built into the running code. This works the
// same in a browser tab and in a copy added to the Home Screen.
import { VERSION } from '../version.js';

const EVERY_MS = 30 * 60 * 1000;
let newer = null;           // the version.json of a newer copy, once one has been seen
let lastAsked = 0;
const waiting = new Set();  // told when a newer copy turns up

async function check() {
  if (newer || Date.now() - lastAsked < 60 * 1000) return;
  lastAsked = Date.now();
  try {
    const reply = await fetch('version.json', { cache: 'no-store' });
    if (!reply.ok) return;
    const live = await reply.json();
    if (!live.version || live.version === VERSION) return;
    newer = live;
    for (const tell of waiting) tell();
  } catch { /* offline: ask again next time */ }
}

// Calls show() now or as soon as a newer copy is seen. Returns a function that stops listening.
export function onNewVersion(show) {
  if (newer) show();
  waiting.add(show);
  check();
  return () => waiting.delete(show);
}

// Fetches the new files into the browser's cache, then reloads. Without this the browser can go on
// using the old files for several minutes after a plain reload.
export async function update() {
  const code = newer ? newer.files : [];
  const inUse = performance.getEntriesByType('resource').map((entry) => new URL(entry.name))
    .filter((url) => url.origin === location.origin)
    .map((url) => url.href);
  const all = new Set([location.href, ...code.map((path) => new URL(path, document.baseURI).href), ...inUse]);
  await Promise.allSettled([...all].map(async (url) => {
    const reply = await fetch(url, { cache: 'reload' });
    await reply.arrayBuffer();
  }));
  location.reload();
}

document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
setInterval(check, EVERY_MS);
