// Times tables: the Multiplication Tables Check (MTC) and single-table practice.
//
// MTC, modelled on the Year 4 check: 25 questions, tables 2 to 12 (no 1 times table),
// no fact asked twice (7 × 8 and 8 × 7 count as the same fact), and more of the harder tables.

export const MTC_QUESTIONS = 25;
export const MTC_SECONDS = 6;
export const MTC_PAUSE = 3;
export const TABLES = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

// How likely each table is to be picked. The harder tables come up twice as often.
const WEIGHT = { 2: 1, 3: 1, 4: 1, 5: 1, 6: 2, 7: 2, 8: 2, 9: 2, 10: 1, 11: 1, 12: 2 };

function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

function weightedTable() {
  const total = TABLES.reduce((n, t) => n + WEIGHT[t], 0);
  let r = Math.random() * total;
  for (const t of TABLES) { r -= WEIGHT[t]; if (r < 0) return t; }
  return 12;
}

function tableQuestion(a, b, extra = {}) {
  return {
    id: `maths.tables.mul:${a}x${b}`,
    topicId: `maths.tables.t${b}`,
    type: 'number',
    prompt: `${a} × ${b} = ?`,
    answer: a * b,
    ...extra,
  };
}

// The 25 questions for one check, in order.
export function makeMtc() {
  const seen = new Set();
  const list = [];
  while (list.length < MTC_QUESTIONS) {
    const b = weightedTable();
    const a = rand(2, 12);
    const key = [a, b].sort((x, y) => x - y).join('x');
    if (seen.has(key)) continue;
    seen.add(key);
    list.push(tableQuestion(a, b));
  }
  return list;
}

// Practise one table: every fact from 1 to 12 once, in a random order, with hints.
export function makeTablePractice(table) {
  const ns = Array.from({ length: 12 }, (_, i) => i + 1);
  for (let i = ns.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [ns[i], ns[j]] = [ns[j], ns[i]];
  }
  const countUp = Array.from({ length: 4 }, (_, i) => (i + 1) * table).join(', ');
  return ns.map((n) => tableQuestion(n, table, {
    hint: `Count up in ${table}s: ${countUp} and so on.`,
    explanation: `${n} × ${table} = ${n * table}. That is ${n} lots of ${table}.`,
  }));
}
