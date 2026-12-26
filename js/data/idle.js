// An app left open goes back to the launch screen after 30 minutes without a touch or key press,
// wherever the child was. The launch screen is the only place "New version ready" shows, so an
// iPad left in the school would otherwise miss updates. A reload is used because it clears every
// screen, timer, sound and pop-up in one go. An unfinished lesson or game starts again next time.
const LIMIT_MS = 30 * 60 * 1000;
let last = Date.now();

// Dates, not a single long timer: iPads pause timers while the app is in the background.
function check() {
  if (Date.now() - last < LIMIT_MS) return;
  // Already on the launch screen: nothing to do. Offline: stay put rather than lose the screen.
  if (document.querySelector('.launch') || !navigator.onLine) return;
  last = Date.now();
  location.reload();
}

function used() {
  check(); // first: a tap after a long gap must not restart the 30 minutes
  last = Date.now();
}

for (const type of ['pointerdown', 'keydown']) window.addEventListener(type, used, { capture: true, passive: true });
document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
setInterval(check, 30 * 1000);
