// The light in a room follows the real clock (Phase D). dayState(hour, quiet) gives a soft
// colour tint to lay over the room (r, g, b, a) and how dark it is (dark: 0 in full day, 1 at
// night), which switches the lamps on and fades the sunbeams. Kept gentle: the most it ever
// tints is about a fifth, so nothing gets hard to see. Quiet hours (set by a parent) count as
// at least dusk. Hours are local, 0 to 24, with minutes as a fraction.

// [hour, r, g, b, tint, dark]
const KEYS = [
  [0, 35, 45, 105, 0.24, 1],
  [5.5, 40, 50, 110, 0.22, 1],
  [6.5, 255, 175, 120, 0.12, 0.6],
  [7.5, 255, 225, 190, 0.04, 0.2],
  [9, 255, 240, 210, 0, 0],
  [15.5, 255, 240, 210, 0, 0],
  [17, 255, 215, 150, 0.06, 0.15],
  [18, 255, 165, 100, 0.12, 0.45],
  [19, 225, 120, 120, 0.16, 0.75],
  [20, 60, 70, 135, 0.22, 1],
  [24, 35, 45, 105, 0.24, 1],
];

const DUSK = KEYS[8];

function lerp(a, b, t) { return a + (b - a) * t; }

function at(hour) {
  const h = ((hour % 24) + 24) % 24;
  let i = 0;
  while (i < KEYS.length - 2 && h > KEYS[i + 1][0]) i++;
  const a = KEYS[i];
  const b = KEYS[i + 1];
  const t = Math.max(0, Math.min(1, (h - a[0]) / (b[0] - a[0])));
  return { r: lerp(a[1], b[1], t), g: lerp(a[2], b[2], t), b: lerp(a[3], b[3], t), a: lerp(a[4], b[4], t), dark: lerp(a[5], b[5], t) };
}

export function dayState(hour, quiet = false) {
  const s = at(hour);
  // During quiet hours it is never brighter than dusk.
  if (quiet && s.dark < DUSK[5]) return { r: DUSK[1], g: DUSK[2], b: DUSK[3], a: DUSK[4], dark: DUSK[5] };
  return s;
}

// The hour now, or a test hour set on the page (window.__worldHour).
export function worldHour(now = new Date()) {
  if (typeof window !== 'undefined' && window.__worldHour != null) return Number(window.__worldHour);
  return now.getHours() + now.getMinutes() / 60;
}
