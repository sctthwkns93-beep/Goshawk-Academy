// How long the app has really been in use. A device that is locked, or showing another app or tab,
// must not count as learning or playing time: it would use up the child's daily limit.
const away = []; // finished spells away: [from, to] in milliseconds
let since = document.hidden ? Date.now() : null;

document.addEventListener('visibilitychange', () => {
  if (document.hidden) { since ??= Date.now(); return; }
  if (since !== null) away.push([since, Date.now()]);
  since = null;
  if (away.length > 200) away.shift();
});

// Seconds between two times (Date, ISO text or milliseconds) with the app on screen.
export function activeSeconds(start, end) {
  const from = new Date(start).getTime();
  const to = new Date(end).getTime();
  const spells = since === null ? away : [...away, [since, Date.now()]];
  const gone = spells.reduce((sum, [a, b]) => sum + Math.max(0, Math.min(b, to) - Math.max(a, from)), 0);
  return Math.max(0, Math.round((to - from - gone) / 1000));
}
