// "About 5 minutes left today": a short message before the daily time limit runs out, so it is never
// a surprise (Scott, 26 Dec 2026). Time only counts in lessons and games, so it is watched while one
// is being played (guardPlay in limits.js), and checked again on coming back into the school. It is
// said once a day for each time limit: again only after a parent adds extra minutes.
import { el } from '../ui.js';
import { activeSeconds } from '../data/active-time.js';
import { localDay } from '../data/progress.js';

const WARN_SECONDS = 5 * 60;
const SHOW_MS = 6000;
let ticker = null;

function stopTimeWatch() {
  clearInterval(ticker);
  ticker = null;
}
// Saved (finished or stopped): nothing more is being counted.
window.addEventListener('goshawk-counted', stopTimeWatch);

const key = (child) => `goshawk.timeWarned.${child.id}`;
const mark = (status) => `${localDay()}|${status.allowedSeconds}`;

function warned(child, status) {
  try { return localStorage.getItem(key(child)) === mark(status); } catch { return false; }
}

function say(child, status, seconds) {
  stopTimeWatch();
  try { localStorage.setItem(key(child), mark(status)); } catch { /* may be said again */ }
  const minutes = Math.max(1, Math.ceil(seconds / 60));
  // It lets taps through, so it never gets in the way of an answer.
  const note = el('div', { class: 'time-warning', role: 'status', 'data-audio-id': 'limits.nearly' },
    `About ${minutes} ${minutes === 1 ? 'minute' : 'minutes'} left today`);
  document.body.append(note);
  setTimeout(() => note.remove(), SHOW_MS);
}

const watching = (child, status) => status && status.limited && !status.timeUp && !status.quiet && !warned(child, status);

// On coming into the school. status: from playStatus.
export function warnIfLow(child, status) {
  if (watching(child, status) && status.secondsLeft <= WARN_SECONDS) say(child, status, status.secondsLeft);
}

// While a lesson or game is played: from now until it is saved (or the child is back in the school).
export function watchTime(child, status) {
  stopTimeWatch();
  if (!watching(child, status)) return;
  const from = Date.now();
  const check = () => {
    if (document.querySelector('.world, .launch, .pm-board')) { stopTimeWatch(); return; }
    const left = status.secondsLeft - activeSeconds(from, Date.now());
    if (left <= WARN_SECONDS && left > 0) say(child, status, left);
  };
  ticker = setInterval(check, 5000);
}
