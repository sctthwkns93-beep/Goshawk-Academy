// Content helpers for the Maths mini games.

function round3(x) { return Math.round(x * 1000) / 1000; }

// Number of decimal places shown in a number (0 to 3).
function places(x) {
  const s = String(round3(x));
  const dot = s.indexOf('.');
  return dot < 0 ? 0 : Math.min(3, s.length - dot - 1);
}

function shuffle(list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Goshawk Swoop: near-miss wrong answers for a number answer (off by one, off by ten, digits swapped).
// Never negative unless the answer is negative, never equal to the answer, no repeats.
export function swoopDistractors(answer, n = 3) {
  const a = Number(answer);
  const step = 10 ** -places(a);
  const near = [a + step, a - step, a + 2 * step, a - 2 * step];
  const far = [a + 10 * step, a - 10 * step, a + 5 * step, a - 5 * step, a + 3 * step, a - 3 * step];
  if (Number.isInteger(a) && Math.abs(a) >= 10) {
    const digits = String(Math.abs(a)).split('');
    const swapped = Number(digits.reverse().join('')) * Math.sign(a);
    if (String(Math.abs(swapped)).length === String(Math.abs(a)).length) far.unshift(swapped);
    far.push(a + 100, a - 100);
  }
  const ok = (v) => v !== a && (a < 0 || v >= 0);
  const picked = [];
  const add = (v) => { v = round3(v); if (ok(v) && !picked.includes(v)) picked.push(v); };
  // Usually one or two close ones and one or two further away, so it is not always the neighbours.
  shuffle(near).slice(0, 1 + Math.floor(Math.random() * 2)).forEach(add);
  shuffle(far).forEach((v) => { if (picked.length < n) add(v); });
  shuffle(near).forEach((v) => { if (picked.length < n) add(v); });
  for (let k = 4; picked.length < n && k < 60; k += 1) add(a + k * step);
  return picked.slice(0, n);
}

export { shuffle };
