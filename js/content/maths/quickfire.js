// Quick-fire mental maths questions, by year group and type.
// Edit the ranges below to make any year easier or harder.
//
// Levels 1 to 10 map onto year groups (see yearForLevel). Within each year there is an
// "easier" half and a "normal" half; the normal half is the level expected for that year.

export const QUICKFIRE_TYPES = [
  { key: 'mixed', name: 'Mixed' },
  { key: 'add', name: 'Adding' },
  { key: 'sub', name: 'Taking away' },
  { key: 'mul', name: 'Times' },
  { key: 'div', name: 'Dividing' },
];

// Year 2 children have the same levels, one year easier: levels 1 and 2 are Year 2 sums, then Year 3
// and so on. Pass yearGroup 2 to yearForLevel and quickfireQuestion for them.
const YEAR_START = { 3: 1, 4: 3, 5: 5, 6: 7 };

export function yearForLevel(level, yearGroup) {
  const year = levelYear(level);
  return Number(yearGroup) === 2 ? year - 1 : year;
}
function levelYear(level) {
  if (level < 3) return 3;
  if (level < 5) return 4;
  if (level < 7) return 5;
  return 6;
}

function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function pickOne(list) { return list[Math.floor(Math.random() * list.length)]; }
function round2(x) { return Math.round(x * 1000) / 1000; }
function gcd(a, b) { return b ? gcd(b, a % b) : a; }
function fmt(x) { return String(round2(x)); }

// Each returns [prompt, answer, extra]. hard = the "normal" half of the year (false = easier half).
const MAKERS = {
  2: {
    add: (hard) => {
      if (!hard) { const a = rand(2, 15); const b = rand(1, Math.min(9, 20 - a)); return [`${a} + ${b}`, a + b]; }
      if (Math.random() < 0.5) { const a = rand(11, 79); const b = rand(1, Math.floor((99 - a) / 10)) * 10; return [`${a} + ${b}`, a + b]; }
      const a = rand(21, 89); const b = rand(2, 9); return [`${a} + ${b}`, a + b];
    },
    sub: (hard) => {
      if (!hard) { const a = rand(6, 20); const b = rand(1, Math.min(9, a - 1)); return [`${a} - ${b}`, a - b]; }
      if (Math.random() < 0.5) { const a = rand(31, 99); const b = rand(1, Math.floor(a / 10) - 1) * 10; return [`${a} - ${b}`, a - b]; }
      const a = rand(21, 99); const b = rand(2, 9); return [`${a} - ${b}`, a - b];
    },
    mul: (hard) => { const t = pickOne([2, 5, 10]); const n = rand(1, hard ? 12 : 6); return [`${n} × ${t}`, n * t]; },
    div: (hard) => {
      if (!hard || Math.random() < 0.3) { const n = rand(1, 10); return [`Half of ${n * 2}`, n]; }
      const t = pickOne([2, 5, 10]); const n = rand(1, 12); return [`${n * t} ÷ ${t}`, n];
    },
  },
  3: {
    add: (hard) => { const a = rand(10, hard ? 70 : 89); const b = hard ? rand(11, 100 - a) : rand(2, 9); return [`${a} + ${b}`, a + b]; },
    sub: (hard) => { const a = rand(hard ? 30 : 12, 99); const b = hard ? rand(11, a - 1) : rand(2, 9); return [`${a} - ${b}`, a - b]; },
    mul: (hard) => { const t = pickOne(hard ? [3, 4, 8] : [2, 5, 10]); const n = rand(2, 12); return [`${n} × ${t}`, n * t]; },
    div: (hard) => {
      if (!hard && Math.random() < 0.4) { const n = rand(1, 20) * 2; return [`Half of ${n}`, n / 2]; }
      const t = pickOne(hard ? [3, 4, 8] : [2, 5, 10]); const n = rand(1, 12); return [`${n * t} ÷ ${t}`, n];
    },
  },
  4: {
    add: (hard) => hard
      ? (() => { const a = rand(101, 899); const b = rand(1, 9) * (Math.random() < 0.5 ? 10 : 100); return [`${a} + ${b}`, a + b]; })()
      : (() => { const a = rand(11, 89); const b = rand(11, 99 - a < 11 ? 11 : 99 - a); return [`${a} + ${b}`, a + b]; })(),
    sub: (hard) => hard
      ? (() => { const a = rand(200, 999); const b = rand(1, Math.floor(a / 100) - 1) * 100; return [`${a} - ${b}`, a - b]; })()
      : (() => { const a = rand(30, 99); const b = rand(11, a - 1); return [`${a} - ${b}`, a - b]; })(),
    mul: (hard) => {
      if (hard && Math.random() < 0.3) { const n = rand(2, 99); const p = pickOne([10, 100]); return [`${n} × ${p}`, n * p]; }
      const t = hard ? rand(2, 12) : pickOne([2, 3, 4, 5, 6, 10]); const n = rand(2, 12); return [`${n} × ${t}`, n * t];
    },
    div: (hard) => { const t = hard ? rand(2, 12) : pickOne([2, 3, 4, 5, 6, 10]); const n = rand(2, 12); return [`${n * t} ÷ ${t}`, n]; },
  },
  5: {
    add: (hard) => {
      if (hard && Math.random() < 0.5) { const a = rand(11, 99) / 10; const b = rand(11, 99) / 10; return [`${fmt(a)} + ${fmt(b)}`, round2(a + b), { decimals: true }]; }
      const a = rand(11, 89) * 100; const b = rand(1, 99 - a / 100) * 100; return [`${a} + ${b}`, a + b];
    },
    sub: (hard) => {
      if (hard && Math.random() < 0.5) { const ai = rand(30, 99); const bi = rand(11, ai - 1); return [`${fmt(ai / 10)} - ${fmt(bi / 10)}`, (ai - bi) / 10, { decimals: true }]; }
      const a = rand(20, 99) * 100; const b = rand(1, a / 100 - 1) * 100; return [`${a} - ${b}`, a - b];
    },
    mul: (hard) => {
      const r = Math.random();
      if (r < 0.35) { const n = rand(2, 12); return [`${n} squared`, n * n, { say: `${n} squared` }]; }
      if (r < 0.7) { const p = pickOne([10, 100, 1000]); const n = hard ? rand(11, 99) / 10 : rand(2, 99); return [`${fmt(n)} × ${p}`, round2(n * p), { decimals: hard }]; }
      const a = rand(12, hard ? 49 : 25); const b = rand(2, hard ? 9 : 5); return [`${a} × ${b}`, a * b];
    },
    div: (hard) => {
      if (Math.random() < 0.5) { const p = pickOne(hard ? [10, 100, 1000] : [10, 100]); const n = hard ? rand(1, 999) : rand(1, 99) * 10; return [`${n} ÷ ${p}`, round2(n / p), { decimals: true }]; }
      const t = rand(2, hard ? 12 : 9); const n = rand(hard ? 11 : 2, hard ? 25 : 12); return [`${n * t} ÷ ${t}`, n];
    },
  },
  6: {
    add: (hard) => {
      if (Math.random() < 0.5) { const a = rand(101, 999) / 100; const b = rand(11, 99) / 10; return [`${fmt(a)} + ${fmt(b)}`, round2(a + b), { decimals: true }]; }
      const a = rand(101, 899) * (hard ? 100 : 10); const b = rand(11, 99) * (hard ? 100 : 10); return [`${a} + ${b}`, a + b];
    },
    sub: (hard) => {
      if (hard && Math.random() < 0.35) { const a = rand(1, 9); const b = rand(a + 1, 15); return [`${a} - ${b}`, a - b, { negative: true }]; }
      if (Math.random() < 0.5) { const ai = rand(300, 999); const bi = rand(11, Math.floor(ai / 10) - 1); return [`${fmt(ai / 100)} - ${fmt(bi / 10)}`, (ai - bi * 10) / 100, { decimals: true }]; }
      const a = rand(200, 999) * 10; const b = rand(11, a / 10 - 1) * 10; return [`${a} - ${b}`, a - b];
    },
    mul: (hard) => {
      const r = Math.random();
      if (r < 0.35) { const d = pickOne([2, 3, 4, 5, 10]); let n = rand(1, d - 1); while (gcd(n, d) > 1) n = rand(1, d - 1); const of = d * rand(2, hard ? 12 : 6);
        const names = { 2: 'halves', 3: 'thirds', 4: 'quarters', 5: 'fifths', 10: 'tenths' }; const one = { 2: 'half', 3: 'third', 4: 'quarter', 5: 'fifth', 10: 'tenth' };
        return [`${n}/${d} of ${of}`, (of / d) * n, { say: `${n === 1 ? 'one' : n} ${n === 1 ? one[d] : names[d]} of ${of}` }]; }
      if (r < 0.6) { const a = rand(2, 9) / 10; const b = rand(2, 9); return [`${fmt(a)} × ${b}`, round2(a * b), { decimals: true }]; }
      const a = rand(12, hard ? 99 : 50); const b = rand(3, 9); return [`${a} × ${b}`, a * b];
    },
    div: (hard) => {
      if (Math.random() < 0.5) { const pc = pickOne(hard ? [10, 20, 25, 50, 75] : [10, 50]); const of = pickOne([20, 40, 60, 80, 100, 120, 200, 360, 400]);
        return [`${pc}% of ${of}`, round2((pc / 100) * of), { decimals: true, say: `${pc} percent of ${of}` }]; }
      const t = rand(3, 12); const n = rand(hard ? 13 : 5, hard ? 40 : 15); return [`${n * t} ÷ ${t}`, n];
    },
  },
};

export function quickfireQuestion(type, level, yearGroup) {
  const year = yearForLevel(level, yearGroup);
  const hard = level - YEAR_START[levelYear(level)] >= 1;
  const kind = type === 'mixed' ? pickOne(['add', 'sub', 'mul', 'div']) : type;
  const [text, answer, extra = {}] = MAKERS[year][kind](hard);
  return {
    id: `maths.qf.y${year}.${kind}:${text.replace(/\s+/g, '')}`,
    topicId: `maths.quickfire.${type}`,
    type: 'number',
    prompt: `${text} = ?`,
    say: extra.say ? `What is ${extra.say}?` : undefined,
    answer,
    decimals: Boolean(extra.decimals) || !Number.isInteger(answer),
    negative: Boolean(extra.negative) || answer < 0,
    level,
  };
}
