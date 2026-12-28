// Time spent in an era of the Time Machine or on a trip with the globe, saved like any other game
// (activity 'game_dig' or 'game_trip', subject 'plaza'), so it counts towards the daily time limit. A long visit is saved every few minutes, so
// little is lost if the app is closed.
import { saveOrKeep } from './outbox.js';
import { newId } from './ids.js';
import { localDay } from './progress.js';
import { activeSeconds } from './active-time.js';
import { playStatus, inQuietHours } from './usage.js';

const SAVE_EVERY = 5 * 60; // seconds
const CHECK_EVERY = 20000; // milliseconds

let run = null; // { owner, child, era, from, onStatus, ticker, status }

// owner: the screen it belongs to, so an old screen closing never stops a new one's clock.
// onStatus(status): told every few seconds how much time is left (see playStatus in usage.js).
export function startDigClock(owner, child, era, onStatus, activity = 'game_dig') {
  if (run && run.owner === owner && run.era === era) return;
  stopDigClock();
  const mine = { owner, child, era, activity, from: new Date(), onStatus };
  run = mine;
  mine.ticker = setInterval(() => check(mine), CHECK_EVERY);
  check(mine);
}

async function check(mine) {
  if (run !== mine) return;
  if (activeSeconds(mine.from, new Date()) >= SAVE_EVERY) { save(mine, false); mine.from = new Date(); mine.status = null; }
  try {
    if (!mine.status) mine.status = await playStatus(mine.child);
    const now = playStatusNow(mine);
    if (run === mine) mine.onStatus(now);
  } catch { /* checked again shortly */ }
}
// The limit read once, less the time played since then; quiet hours are read from the clock.
function playStatusNow({ child, status, from }) {
  const secondsLeft = status.limited ? status.secondsLeft - activeSeconds(from, new Date()) : null;
  return { ...status, secondsLeft, quiet: inQuietHours(child), timeUp: status.limited && secondsLeft <= 0 };
}

export function stopDigClock(owner = null) {
  if (!run || (owner && run.owner !== owner)) return;
  const mine = run;
  run = null;
  clearInterval(mine.ticker);
  save(mine, true);
}

function save({ child, era, activity, from }, finished) {
  const to = new Date();
  if (activeSeconds(from, to) < 5) return; // only popped in
  saveOrKeep({
    stars: { id: newId(), amount: 0 }, sessionId: newId(), childId: child.id, subject: 'plaza', activity,
    topicId: null, mode: 'game', finished, startedAt: from.toISOString(), endedAt: to.toISOString(),
    durationSeconds: Math.round((to - from) / 1000), day: localDay(from), results: [], levels: {}, details: { era, stars: 0 },
  }).catch(() => { /* kept on the device and sent later */ });
}

window.addEventListener('pagehide', () => stopDigClock());
