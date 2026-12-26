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

// ---------- Memory Pairs ----------
// A board is 6 pairs: a question card and its answer card. Every pair on a board has a different
// value, so each card has exactly one match. Pitched to the child's year group (2 to 6).

export const PAIRS_PACKS = [
  { key: 'tables', name: 'Times tables' },
  { key: 'fractions', name: 'Fractions and decimals', y2Name: 'Fractions' },
  { key: 'measures', name: 'Measures' },
  { key: 'mixed', name: 'Mixed' },
];

// End of game message, by number of turns. Stable IDs for recorded audio later.
export const PAIRS_END = [
  { max: 9, id: 'fb.pairs.top', text: 'Amazing memory!' },
  { max: 13, id: 'fb.pairs.great', text: 'Great remembering!' },
  { max: Infinity, id: 'fb.pairs.done', text: 'You found them all!' },
];

function ri(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function pickOne(list) { return list[Math.floor(Math.random() * list.length)]; }
function gcd(a, b) { return b ? gcd(b, a % b) : a; }

// 2500 becomes "2,500"; 1234.5 becomes "1,234.5".
export function numText(x) {
  const [whole, dec] = String(round3(x)).split('.');
  const w = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return dec ? `${w}.${dec}` : w;
}

// Times tables: 7 × 8 with 56. Years 5 and 6 also get division facts.
function tablesPair(year) {
  const tables = year === 2 ? [2, 5, 10] : year <= 3 ? [2, 3, 4, 5, 8, 10] : [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const t = pickOne(tables);
  const n = ri(2, 12);
  if (year >= 5 && Math.random() < 0.35) return { q: `${n * t} ÷ ${t}`, a: String(n), key: `n${n}` };
  return Math.random() < 0.5
    ? { q: `${n} × ${t}`, a: String(n * t), key: `n${n * t}` }
    : { q: `${t} × ${n}`, a: String(n * t), key: `n${n * t}` };
}

// Fraction text in simplest form, as a mixed number when bigger than 1: 7/4 becomes "1 3/4".
function fracText(num, den) {
  const g = gcd(num, den);
  const n = num / g;
  const d = den / g;
  const whole = Math.floor(n / d);
  const rest = n % d;
  if (!rest) return String(whole);
  return whole ? `${whole} ${rest}/${d}` : `${rest}/${d}`;
}
function decText(num, den) { return numText(num / den); }
function pctText(num, den) { return `${numText((num / den) * 100)}%`; }

// A proper fraction n/d (n smaller than d) that is already in simplest form, with d from the list.
function properFraction(dens) {
  for (;;) {
    const d = pickOne(dens);
    const n = d === 100 ? ri(1, 99) : ri(1, d - 1);
    if (gcd(n, d) === 1) return [n, d];
  }
}

// Equivalent fractions: 1/2 with 3/6.
function equivalentPair(dens, maxDen) {
  const [n, d] = properFraction(dens);
  const ks = [2, 3, 4, 5].filter((k) => d * k <= maxDen);
  const k = pickOne(ks.length ? ks : [2]);
  return { q: `${n}/${d}`, a: `${n * k}/${d * k}`, key: `v${(n / d).toFixed(6)}` };
}

// Year 2: a fraction of an amount, such as "Half of 12" with 6.
function amountPair() {
  const [name, d] = pickOne([['Half', 2], ['A quarter', 4], ['A third', 3]]);
  const n = ri(1, d === 2 ? 12 : 8);
  return { q: `${name} of ${n * d}`, a: String(n), key: `n${n}` };
}

function fractionsPair(year) {
  if (year === 2) return amountPair();
  const forms = (n, d, kinds) => {
    const text = { frac: fracText(n, d), dec: decText(n, d), pct: pctText(n, d) };
    const [x, y] = pickOne(kinds);
    return { q: text[x], a: text[y], key: `v${(n / d).toFixed(6)}` };
  };
  if (year <= 3) return equivalentPair([2, 3, 4, 5, 6], 12);
  if (year === 4) {
    if (Math.random() < 0.3) return equivalentPair([2, 3, 4, 5, 6, 10], 20);
    const [n, d] = properFraction([2, 4, 10, 10, 100]);
    return forms(n, d, [['frac', 'dec'], ['dec', 'frac']]);
  }
  const kinds = [['frac', 'dec'], ['frac', 'pct'], ['dec', 'pct'], ['pct', 'frac']];
  if (year === 5) {
    const [n, d] = properFraction([2, 4, 5, 10, 20, 25, 100]);
    return forms(n, d, kinds);
  }
  // Year 6: eighths and numbers bigger than 1 as well.
  const r = Math.random();
  if (r < 0.25) {
    const [n, d] = properFraction([8]);
    return forms(n, d, [['frac', 'dec'], ['frac', 'pct']]);
  }
  if (r < 0.5) {
    const d = pickOne([2, 4, 5, 10]);
    let n = ri(d + 1, 3 * d);
    while (n % d === 0) n = ri(d + 1, 3 * d);
    const g = gcd(n, d);
    return Math.random() < 0.5
      ? { q: fracText(n, d), a: decText(n, d), key: `v${(n / d).toFixed(6)}` }
      : { q: `${n / g}/${d / g}`, a: fracText(n, d), key: `v${(n / d).toFixed(6)}` };
  }
  const [n, d] = properFraction([2, 4, 5, 10, 20, 25, 100]);
  return forms(n, d, kinds);
}

// Measures: each kind has a big unit, a small unit and how many small units make one big one.
const MEASURES = [
  { dim: 'length', big: 'm', small: 'cm', per: 100, from: 3 },
  { dim: 'length', big: 'km', small: 'm', per: 1000, from: 4 },
  { dim: 'length', big: 'cm', small: 'mm', per: 10, from: 4 },
  { dim: 'mass', big: 'kg', small: 'g', per: 1000, from: 3 },
  { dim: 'volume', big: 'l', small: 'ml', per: 1000, from: 3 },
  { dim: 'money', big: '£', small: 'p', per: 100, from: 3 },
  { dim: 'time', big: ['hour', 'hours'], small: ['minute', 'minutes'], per: 60, from: 3 },
  { dim: 'time-s', big: ['minute', 'minutes'], small: ['second', 'seconds'], per: 60, from: 3 },
  { dim: 'days', big: ['week', 'weeks'], small: ['day', 'days'], per: 7, from: 3 },
];

function unitText(x, unit) {
  if (unit === '£') return Number.isInteger(x) ? `£${x}` : `£${x.toFixed(2)}`;
  if (unit === 'p') return `${numText(x)}p`;
  if (Array.isArray(unit)) return `${numText(x)} ${x === 1 ? unit[0] : unit[1]}`;
  return `${numText(x)} ${unit}`;
}

// Year 2: facts to know by heart, not changing units.
const Y2_FACTS = [
  ['1 metre', '100 cm'], ['half a metre', '50 cm'], ['1 hour', '60 minutes'], ['half an hour', '30 minutes'],
  ['quarter of an hour', '15 minutes'], ['1 day', '24 hours'], ['1 minute', '60 seconds'], ['1 week', '7 days'],
  ['2 weeks', '14 days'], ['1 year', '12 months'], ['£1', '100p'], ['£2', '200p'],
];

function measuresPair(year) {
  if (year === 2) { const [q, a] = pickOne(Y2_FACTS); return { q, a, key: q }; }
  const m = pickOne(MEASURES.filter((k) => k.from <= year));
  let big;
  if (m.dim.startsWith('time') || m.dim === 'days') {
    // Whole numbers, then halves from Year 5 (1.5 hours with 90 minutes).
    big = year >= 5 && m.dim !== 'days' && Math.random() < 0.5 ? ri(1, 4) + 0.5 : ri(1, m.dim === 'days' ? 6 : 4);
  } else if (m.dim === 'money') {
    if (year <= 3) big = ri(1, 9);
    else if (year === 4) big = ri(10, 99) / 10;
    else big = ri(101, 999) / 100;
  } else if (year <= 4) {
    big = m.per === 10 ? ri(2, 20) : ri(1, 9);
  } else if (year === 5) {
    big = ri(11, 99) / 10;
  } else {
    big = m.per === 10 ? ri(11, 99) / 10 : pickOne([ri(1, 99) / 100, ri(101, 999) / 100, ri(1, 9) / 10]);
  }
  big = round3(big);
  const small = round3(big * m.per);
  const pair = [unitText(big, m.big), unitText(small, m.small)];
  if (Math.random() < 0.5) pair.reverse();
  return { q: pair[0], a: pair[1], key: `${m.dim}${round3(small * (m.dim === 'length' && m.big === 'km' ? 100 : m.dim === 'length' && m.big === 'cm' ? 0.1 : 1))}` };
}

const PAIR_MAKERS = { tables: tablesPair, fractions: fractionsPair, measures: measuresPair };

// A board of n pairs for a pack and year group. Each pair: { id, pack, q, a }.
export function pairsDeck(pack, yearGroup, n = 6) {
  const year = Math.min(6, Math.max(2, Number(yearGroup) || 4));
  const makers = pack === 'mixed'
    ? shuffle(['tables', 'tables', 'fractions', 'fractions', 'measures', 'measures']).slice(0, n)
    : Array(n).fill(pack);
  const keys = new Set();
  const faces = new Set();
  const out = [];
  for (const kind of makers) {
    for (let tries = 0; tries < 300; tries += 1) {
      const p = PAIR_MAKERS[kind](year);
      const key = `${kind}:${p.key}`;
      if (p.q === p.a || keys.has(key) || faces.has(p.q) || faces.has(p.a)) continue;
      keys.add(key);
      faces.add(p.q);
      faces.add(p.a);
      out.push({ id: `maths.pairs.${kind}:${p.q.replace(/\s+/g, '')}=${p.a.replace(/\s+/g, '')}`, pack: kind, q: p.q, a: p.a });
      break;
    }
  }
  return out;
}

// Words for reading a card aloud: units, percent and fractions in full.
const UNIT_WORDS = { km: 'kilometres', m: 'metres', cm: 'centimetres', mm: 'millimetres', kg: 'kilograms', g: 'grams', l: 'litres', ml: 'millilitres' };
export function pairsSay(text) {
  return String(text)
    .replace(/(\d) (km|m|cm|mm|kg|g|l|ml)$/, (s, d, u) => `${d} ${UNIT_WORDS[u]}`)
    .replace(/%/g, ' percent')
    .replace(/,(\d{3})/g, '$1');
}
