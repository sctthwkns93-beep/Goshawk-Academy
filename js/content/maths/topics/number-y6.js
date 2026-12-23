// Maths topics, Year 6: Number and place value, Adding and taking away, Times and dividing.
// Each topic has make(level) returning one question. Level 1 is easiest, 10 is hardest;
// about level 5 is the standard expected by the end of Year 6 (lessons use level 5).
import { rand, pick, shuffle, n, band, choices, gcd, isPrime, digitAt } from './helpers.js';

const PLACE_NAMES = { 1: 'ones', 10: 'tens', 100: 'hundreds', 1000: 'thousands', 10000: 'ten thousands', 100000: 'hundred thousands', 1000000: 'millions' };

const ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
function underThousand(x) {
  const h = Math.floor(x / 100);
  const rest = x % 100;
  const low = rest < 20 ? ONES[rest] : `${TENS[Math.floor(rest / 10)]}${rest % 10 ? `-${ONES[rest % 10]}` : ''}`;
  if (!h) return low;
  return rest ? `${ONES[h]} hundred and ${low}` : `${ONES[h]} hundred`;
}
// Numbers below 10 million in words, the British way.
export function words(x) {
  const m = Math.floor(x / 1000000);
  const t = Math.floor((x % 1000000) / 1000);
  const r = x % 1000;
  const parts = [];
  if (m) parts.push(`${underThousand(m)} million`);
  if (t) parts.push(`${underThousand(t)} thousand`);
  if (r) parts.push(parts.length && r < 100 ? `and ${underThousand(r)}` : underThousand(r));
  return parts.join(', ').replace(', and ', ' and ');
}

// ---------- Number and place value ----------

function placeValue(level) {
  const digits = band(level, 6, 7, 7);
  const kind = pick(level >= 4 ? ['value', 'figures', 'part'] : ['value', 'part']);
  if (kind === 'figures') {
    // Some columns are left empty on purpose, to practise zero as a place holder.
    let x = rand(1, 9) * 10 ** (digits - 1);
    for (const place of shuffle([...Array(digits - 1).keys()]).slice(0, band(level, 2, 3, 4))) x += rand(1, 9) * 10 ** place;
    return {
      idPart: `figures.${x}`, type: 'number', prompt: `Write in figures: ${words(x)}.`, answer: x,
      hint: 'Think in three groups: millions, thousands, then the rest. Use 0 to hold an empty column.',
      explanation: `${words(x)} is ${n(x)}.`,
    };
  }
  if (kind === 'part') {
    let x;
    do { x = rand(10 ** (digits - 1), 10 ** digits - 1); } while (String(x).split('').filter((d) => d !== '0').length < 4);
    const parts = String(x).split('').map((d, i) => Number(d) * 10 ** (digits - 1 - i)).filter((p) => p > 0);
    const hidden = rand(0, parts.length - 1);
    const shown = parts.map((p, i) => (i === hidden ? '?' : n(p))).join(' + ');
    return {
      idPart: `part.${x}.${hidden}`, type: 'number', prompt: `${n(x)} = ${shown}`,
      say: `${x} is split into parts. ${parts.map((p, i) => (i === hidden ? 'what' : p)).join(' add ')}. What is the missing part?`,
      answer: parts[hidden],
      hint: 'Match each part to its column and find the column that is missing.',
      explanation: `The missing part is ${n(parts[hidden])}.`,
    };
  }
  let x;
  let place;
  do {
    x = rand(10 ** (digits - 1), 10 ** digits - 1);
    place = 10 ** rand(band(level, 1, 2, 3), digits - 1);
    // The digit must appear only once, or the question has more than one answer.
  } while (digitAt(x, place) === 0 || String(x).split(String(digitAt(x, place))).length !== 2);
  const d = digitAt(x, place);
  return {
    idPart: `value.${x}.${place}`, type: 'number',
    prompt: `What is the value of the ${d} in ${n(x)}?`, answer: d * place,
    hint: 'Work out which column the digit is in.',
    explanation: `The ${d} is in the ${PLACE_NAMES[place]} column, so it is worth ${n(d * place)}.`,
  };
}

function ordering(level) {
  const digits = band(level, 6, 7, 7);
  const base = rand(2 * 10 ** (digits - 1), 8 * 10 ** (digits - 1));
  const spread = band(level, 10 ** (digits - 2), 10 ** (digits - 3) * 5, 10 ** (digits - 4) * 5);
  const set = new Set([base]);
  while (set.size < 4) set.add(base + rand(-spread, spread));
  const list = shuffle([...set]);
  const sorted = [...list].sort((a, b) => a - b);
  const want = pick([['smallest', 0], ['second smallest', 1], ['second largest', 2], ['largest', 3]].slice(0, level <= 3.5 ? 1 : 4));
  const answer = sorted[want[1]];
  return {
    idPart: `order.${want[1]}.${list.join('.')}`, type: 'choice',
    prompt: `Which number is the ${want[0]}?`, choices: list.map(n), answer: n(answer),
    hint: 'Put them in order first. Compare the digits from the left.',
    explanation: `In order: ${sorted.map(n).join(', ')}.`,
  };
}

function rounding(level) {
  const to = pick(band(level, [10, 100, 1000], [1000, 10000, 100000], [10000, 100000, 1000000]));
  const x = rand(to + 1, Math.min(9999999, to * 90));
  const answer = Math.round(x / to) * to;
  return {
    idPart: `round.${x}.${to}`, type: 'number',
    prompt: `Round ${n(x)} to the nearest ${to === 1000000 ? 'million' : n(to)}.`, answer,
    hint: `Look at the digit to the right of the ${PLACE_NAMES[to]} column. 5 or more rounds up.`,
    explanation: `${n(x)} is between ${n(Math.floor(x / to) * to)} and ${n(Math.floor(x / to) * to + to)}. It rounds to ${n(answer)}.`,
  };
}

function negatives(level) {
  const top = band(level, 12, 30, 80);
  const kind = pick(['diff', 'change', 'temp']);
  if (kind === 'diff') {
    const a = -rand(2, top);
    const b = rand(2, top);
    return {
      idPart: `diff.${a}.${b}`, type: 'number',
      prompt: `What is the difference between ${a} and ${b}?`, answer: b - a,
      hint: 'Count from the negative number up to 0, then on to the other number.',
      explanation: `From ${a} to 0 is ${-a}. From 0 to ${b} is ${b}. ${-a} + ${b} = ${b - a}.`,
    };
  }
  if (kind === 'change') {
    const start = -rand(1, top);
    const step = rand(2, top);
    const up = Math.random() < 0.6;
    const answer = up ? start + step : start - step;
    return {
      idPart: `change.${start}.${up ? 'up' : 'down'}.${step}`, type: 'number', negative: true,
      prompt: `What is ${step} ${up ? 'more' : 'less'} than ${start}?`, answer,
      hint: `Picture a number line and count ${up ? 'up (to the right)' : 'down (to the left)'} from ${start}.`,
      explanation: `${start} ${up ? '+' : '-'} ${step} = ${answer}.`,
    };
  }
  const cold = -rand(2, top);
  const warm = rand(1, top);
  return {
    idPart: `temp.${cold}.${warm}`, type: 'number',
    prompt: `At night it is ${cold}°C. By midday it is ${warm}°C. How many degrees has it risen?`,
    say: `At night it is ${cold} degrees. By midday it is ${warm} degrees. How many degrees has it risen?`,
    answer: warm - cold, answerText: `${warm - cold} degrees`,
    hint: 'Count up to 0 first, then keep counting.',
    explanation: `${cold} up to 0 is ${-cold} degrees, then ${warm} more. ${-cold} + ${warm} = ${warm - cold}.`,
  };
}

// ---------- Adding and taking away ----------

const STEPS = [
  (s) => {
    const a = rand(4 * s, 9 * s); const b = rand(s, 2 * s - 1); const c = rand(s / 2, s);
    return { id: `crowd.${a}.${b}.${c}`, text: `A stadium has ${n(a)} seats. ${n(b)} are sold online and ${n(c)} at the gate. How many seats are still empty?`, answer: a - b - c, work: `${n(b)} + ${n(c)} = ${n(b + c)}, then ${n(a)} - ${n(b + c)} = ${n(a - b - c)}.` };
  },
  (s) => {
    const a = rand(2 * s, 9 * s); const b = rand(s / 2, s); const c = rand(s / 2, s);
    return { id: `tank.${a}.${b}.${c}`, text: `A tank holds ${n(a)} litres. ${n(b)} litres are used, then ${n(c)} litres are added. How many litres are in the tank now?`, answer: a - b + c, work: `${n(a)} - ${n(b)} = ${n(a - b)}, then ${n(a - b)} + ${n(c)} = ${n(a - b + c)}.` };
  },
  (s) => {
    const a = rand(s, 4 * s); const more = rand(s / 4, s);
    return { id: `towns.${a}.${more}`, text: `Ashford has ${n(a)} people. Beeton has ${n(more)} more people than Ashford. How many people live in the two towns altogether?`, answer: a + a + more, work: `Beeton has ${n(a)} + ${n(more)} = ${n(a + more)}. ${n(a)} + ${n(a + more)} = ${n(2 * a + more)}.` };
  },
  () => {
    const packs = rand(3, 9); const each = rand(12, 48); const given = rand(10, packs * each - 5);
    return { id: `packs.${packs}.${each}.${given}`, text: `There are ${packs} boxes with ${each} pencils in each. ${given} pencils are handed out. How many are left?`, answer: packs * each - given, work: `${packs} × ${each} = ${packs * each}, then ${packs * each} - ${given} = ${packs * each - given}.` };
  },
];

function multiStep(level) {
  const s = band(level, 100, 1000, 10000);
  const q = pick(STEPS)(s);
  return {
    idPart: `steps.${q.id}`, type: 'number', prompt: q.text, answer: q.answer,
    hint: 'There are two steps. Work out the first, write it down, then do the second.',
    explanation: q.work,
  };
}

function missingNumber(level) {
  const top = band(level, 10000, 100000, 5000000);
  const a = rand(Math.round(top / 10), Math.round(top / 2));
  const b = rand(Math.round(top / 10), Math.round(top / 2));
  const kind = pick(level <= 3.5 ? ['add', 'sub'] : ['add', 'sub', 'from', 'both']);
  if (kind === 'add') {
    return {
      idPart: `missing.add.${a}.${b}`, type: 'number', prompt: `${n(a)} + ? = ${n(a + b)}`, say: `${a} add what makes ${a + b}?`, answer: b,
      hint: 'Use the inverse: take away.', explanation: `${n(a + b)} - ${n(a)} = ${n(b)}.`,
    };
  }
  if (kind === 'sub') {
    return {
      idPart: `missing.sub.${a}.${b}`, type: 'number', prompt: `? - ${n(a)} = ${n(b)}`, say: `What number take away ${a} makes ${b}?`, answer: a + b,
      hint: 'Use the inverse: add.', explanation: `${n(b)} + ${n(a)} = ${n(a + b)}.`,
    };
  }
  if (kind === 'from') {
    return {
      idPart: `missing.from.${a}.${b}`, type: 'number', prompt: `${n(a + b)} - ? = ${n(a)}`, say: `${a + b} take away what makes ${a}?`, answer: b,
      hint: 'What is the difference between the two numbers?', explanation: `${n(a + b)} - ${n(a)} = ${n(b)}.`,
    };
  }
  const c = rand(Math.round(top / 20), Math.round(top / 5));
  return {
    idPart: `missing.both.${a}.${b}.${c}`, type: 'number', prompt: `${n(a)} + ${n(b)} = ${n(c)} + ?`,
    say: `${a} add ${b} is the same as ${c} add what?`, answer: a + b - c,
    hint: 'Both sides must be equal. Work out the left side first.',
    explanation: `${n(a)} + ${n(b)} = ${n(a + b)}, and ${n(a + b)} - ${n(c)} = ${n(a + b - c)}.`,
  };
}

function estimate(level) {
  const op = pick(['+', '-', '×']);
  let a;
  let b;
  let ra;
  let rb;
  let how;
  if (op === '×') {
    a = rand(21, band(level, 49, 99, 499));
    b = rand(21, band(level, 49, 69, 99));
    ra = Math.round(a / (a > 99 ? 100 : 10)) * (a > 99 ? 100 : 10);
    rb = Math.round(b / 10) * 10;
    how = 'Round each number to one figure that is not zero, then multiply.';
  } else {
    const to = band(level, 100, 1000, 100000);
    a = rand(to * 12, to * 90);
    b = rand(to * 2, a - to * 3);
    ra = Math.round(a / to) * to;
    rb = Math.round(b / to) * to;
    how = `Round each number to the nearest ${n(to)} first.`;
  }
  const answer = op === '+' ? ra + rb : op === '-' ? ra - rb : ra * rb;
  const step = op === '×' ? 10 ** (String(answer).length - 2) * 5 : band(level, 100, 1000, 100000);
  const wrong = () => {
    if (op === '×' && Math.random() < 0.4) return n(pick([answer * 10, answer / 10]));
    return n(Math.max(step, answer + pick([-3, -2, -1, 1, 2, 3]) * step));
  };
  return {
    idPart: `est.${op === '×' ? 'mul' : op === '+' ? 'add' : 'sub'}.${a}.${b}`, type: 'choice',
    prompt: `Which is the best estimate for ${n(a)} ${op} ${n(b)}?`,
    choices: choices(n(answer), wrong), answer: n(answer),
    hint: how,
    explanation: `${n(a)} is about ${n(ra)} and ${n(b)} is about ${n(rb)}. ${n(ra)} ${op} ${n(rb)} = ${n(answer)}.`,
  };
}

// ---------- Times and dividing ----------

function longMul(level) {
  const a = rand(band(level, 23, 124, 1234), band(level, 199, 999, 4999));
  const b = rand(band(level, 11, 13, 24), band(level, 19, 49, 99));
  const tens = Math.floor(b / 10) * 10;
  const ones = b - tens;
  return {
    idPart: `mul.${a}.${b}`, type: 'number', prompt: `${n(a)} × ${b} = ?`, answer: a * b,
    hint: `Multiply by ${ones || 'the ones'}, then by ${tens}, and add the two answers.`,
    explanation: ones ? `${n(a)} × ${ones} = ${n(a * ones)} and ${n(a)} × ${tens} = ${n(a * tens)}. Added together that is ${n(a * b)}.` : `${n(a)} × ${b} = ${n(a * b)}.`,
  };
}

function shortDiv(level) {
  const kind = level <= 3.5 ? 'whole' : pick(['whole', 'remainder', 'decimal']);
  if (kind === 'decimal') {
    const d = pick([2, 4, 5, 8]);
    let x;
    do { x = rand(101, 999); } while (x % d === 0);
    const answer = x / d;
    return {
      idPart: `dec.${x}.${d}`, type: 'number', decimals: true, prompt: `${x} ÷ ${d} = ? (answer as a decimal)`,
      say: `${x} divided by ${d}, as a decimal`, answer,
      hint: 'When you run out of digits, write a decimal point and zeros, and keep dividing.',
      explanation: `${d} × ${answer} = ${x}, so ${x} ÷ ${d} = ${answer}.`,
    };
  }
  const d = kind === 'remainder' ? rand(3, 12) : rand(band(level, 3, 4, 6), band(level, 9, 12, 12));
  const q = rand(band(level, 102, 112, 204), band(level, 199, 799, 999));
  const r = kind === 'remainder' ? rand(1, d - 1) : 0;
  const x = d * q + r;
  if (r) {
    const answer = `${q} r ${r}`;
    return {
      idPart: `divr.${x}.${d}`, type: 'choice', prompt: `${n(x)} ÷ ${d} = ?`, say: `${x} divided by ${d}`,
      choices: choices(answer, () => (pick([true, false]) ? `${q + pick([-10, -1, 1, 10])} r ${r}` : `${q} r ${rand(1, d - 1)}`)), answer,
      hint: 'Divide digit by digit from the left, carrying each remainder. What is left at the end is the remainder.',
      explanation: `${d} × ${q} = ${n(d * q)}, with ${r} left over.`,
    };
  }
  return {
    idPart: `div.${x}.${d}`, type: 'number', prompt: `${n(x)} ÷ ${d} = ?`, answer: q,
    hint: 'Use short division: divide each digit from the left and carry any remainder.',
    explanation: `${d} × ${q} = ${n(x)}, so ${n(x)} ÷ ${d} = ${q}.`,
  };
}

function longDiv(level) {
  const d = pick(band(level, [11, 12, 15, 20], [13, 14, 15, 16, 18, 21, 24, 25], [17, 19, 23, 27, 34, 36, 43, 47]));
  const q = rand(band(level, 11, 21, 41), band(level, 49, 199, 289));
  const r = level >= 4 && Math.random() < 0.4 ? rand(1, d - 1) : 0;
  const x = d * q + r;
  const help = `Write out some multiples of ${d} first: ${[1, 2, 3, 4, 5].map((k) => k * d).join(', ')}.`;
  if (r) {
    const answer = `${q} r ${r}`;
    return {
      idPart: `divr.${x}.${d}`, type: 'choice', prompt: `${n(x)} ÷ ${d} = ?`, say: `${x} divided by ${d}`,
      choices: choices(answer, () => (pick([true, false]) ? `${q + pick([-10, -2, -1, 1, 2, 10])} r ${r}` : `${q} r ${rand(1, d - 1)}`)), answer,
      hint: help, explanation: `${d} × ${q} = ${n(d * q)}, and ${n(x)} - ${n(d * q)} = ${r} left over.`,
    };
  }
  return {
    idPart: `div.${x}.${d}`, type: 'number', prompt: `${n(x)} ÷ ${d} = ?`, answer: q,
    hint: help, explanation: `${d} × ${q} = ${n(x)}, so ${n(x)} ÷ ${d} = ${q}.`,
  };
}

function orderOfOps(level) {
  const a = rand(2, 12); const b = rand(2, 9); const c = rand(2, 9);
  const forms = [
    { id: 'am', text: `${a} + ${b} × ${c}`, answer: a + b * c, first: `${b} × ${c} = ${b * c}`, then: `${a} + ${b * c}` },
    { id: 'sm', text: `${a + b * c} - ${b} × ${c}`, answer: a, first: `${b} × ${c} = ${b * c}`, then: `${a + b * c} - ${b * c}` },
    { id: 'ad', text: `${a} + ${b * c} ÷ ${c}`, answer: a + b, first: `${b * c} ÷ ${c} = ${b}`, then: `${a} + ${b}` },
  ];
  if (level >= 4) {
    forms.push(
      { id: 'br', text: `(${a} + ${b}) × ${c}`, answer: (a + b) * c, first: `the bracket: ${a} + ${b} = ${a + b}`, then: `${a + b} × ${c}` },
      { id: 'bs', text: `${c} × (${a + b} - ${b})`, answer: c * a, first: `the bracket: ${a + b} - ${b} = ${a}`, then: `${c} × ${a}` },
      { id: 'sq', text: `${a} + ${b}² `.trim(), answer: a + b * b, first: `${b}² = ${b * b}`, then: `${a} + ${b * b}` },
    );
  }
  if (level >= 7) {
    forms.push(
      { id: 'mm', text: `${a} × ${b} - ${c} × 2`, answer: a * b - c * 2, first: `${a} × ${b} = ${a * b} and ${c} × 2 = ${c * 2}`, then: `${a * b} - ${c * 2}` },
      { id: 'bq', text: `(${b} + ${c})² - ${a}`, answer: (b + c) ** 2 - a, first: `the bracket: ${b} + ${c} = ${b + c}, and ${b + c}² = ${(b + c) ** 2}`, then: `${(b + c) ** 2} - ${a}` },
    );
  }
  const f = pick(forms.filter((x) => x.answer >= 0));
  return {
    idPart: `${f.id}.${a}.${b}.${c}`, type: 'number', prompt: `${f.text} = ?`,
    say: f.text.replace(/\(/g, ' open bracket ').replace(/\)/g, ' close bracket ').replace(/²/g, ' squared '),
    answer: f.answer,
    hint: 'Brackets first, then squares, then × and ÷, then + and -.',
    explanation: `First ${f.first}. Then ${f.then} = ${f.answer}.`,
  };
}

const factorsOf = (x) => Array.from({ length: x }, (_, i) => i + 1).filter((f) => x % f === 0);

function factorsMultiples(level) {
  const kind = pick(['hcf', 'lcm', 'common']);
  if (kind === 'lcm') {
    let a; let b;
    do { a = rand(3, band(level, 6, 10, 15)); b = rand(3, band(level, 6, 12, 15)); } while (a === b || a % b === 0 || b % a === 0);
    const lcm = (a * b) / gcd(a, b);
    return {
      idPart: `lcm.${a}.${b}`, type: 'number', prompt: `What is the lowest common multiple of ${a} and ${b}?`, answer: lcm,
      hint: `List the multiples of ${Math.max(a, b)} until one is also a multiple of ${Math.min(a, b)}.`,
      explanation: `${lcm} is the first number in both the ${a} and ${b} times tables.`,
    };
  }
  const g = rand(2, band(level, 5, 9, 16));
  let p; let q;
  do { p = rand(2, 7); q = rand(2, 7); } while (p === q || gcd(p, q) !== 1);
  const a = g * p; const b = g * q;
  if (kind === 'hcf') {
    return {
      idPart: `hcf.${a}.${b}`, type: 'number', prompt: `What is the highest common factor of ${a} and ${b}?`, answer: g,
      hint: `List the factors of ${Math.min(a, b)} and find the biggest one that also divides ${Math.max(a, b)}.`,
      explanation: `${g} divides both: ${a} = ${g} × ${p} and ${b} = ${g} × ${q}.`,
    };
  }
  const common = factorsOf(a).filter((f) => b % f === 0);
  const answer = String(pick(common.filter((f) => f > 1)));
  return {
    idPart: `common.${a}.${b}.${answer}`, type: 'choice', prompt: `Which number is a factor of both ${a} and ${b}?`,
    choices: choices(answer, () => { let w; do { w = rand(2, Math.max(12, g + 6)); } while (common.includes(w)); return w; }), answer,
    hint: 'A common factor divides into both numbers exactly.',
    explanation: `${a} ÷ ${answer} = ${a / answer} and ${b} ÷ ${answer} = ${b / answer}.`,
  };
}

function primeFactors(x) {
  const out = [];
  let v = x;
  for (let p = 2; v > 1; p += 1) while (v % p === 0) { out.push(p); v /= p; }
  return out;
}

function primes(level) {
  const top = band(level, 50, 100, 150);
  const kind = pick(['which', 'next', 'product']);
  if (kind === 'which') {
    // Wrong options are odd numbers that look prime but are not, such as 51 or 91.
    let p; do { p = rand(11, top); } while (!isPrime(p));
    return {
      idPart: `which.${p}`, type: 'choice', prompt: 'Which of these is a prime number?',
      choices: choices(String(p), () => { let w; do { w = rand(9, top); } while (isPrime(w) || w % 2 === 0); return w; }), answer: String(p),
      hint: 'Test each one: does it divide by 3, 5 or 7?',
      explanation: `${p} has only two factors, 1 and ${p}.`,
    };
  }
  if (kind === 'next') {
    const x = rand(10, top);
    let p = x + 1; while (!isPrime(p)) p += 1;
    return {
      idPart: `next.${x}`, type: 'number', prompt: `What is the next prime number after ${x}?`, answer: p,
      hint: 'Try each number in turn. Does it divide by 2, 3, 5 or 7?',
      explanation: `${p} is the first number after ${x} with only two factors.`,
    };
  }
  let x;
  do { x = rand(12, band(level, 36, 72, 120)); } while (primeFactors(x).length < 3);
  const answer = primeFactors(x).join(' × ');
  const wrong = () => {
    const f = primeFactors(x);
    const i = rand(0, f.length - 1);
    if (Math.random() < 0.5 && f.length > 2) return [...f.slice(0, -2), f[f.length - 2] * f[f.length - 1]].join(' × ');
    f[i] = pick([2, 3, 5, 7]);
    return f.sort((a, b) => a - b).join(' × ');
  };
  return {
    idPart: `product.${x}`, type: 'choice', prompt: `Which shows ${x} as a product of prime numbers?`,
    choices: choices(answer, wrong), answer,
    hint: 'Every number in the answer must be prime, and they must multiply to make the total.',
    explanation: `${answer} = ${x}, and every number there is prime.`,
  };
}

function mentalMaths(level) {
  const kind = pick(['tens', 'divtens', 'near', 'double']);
  if (kind === 'tens') {
    const a = rand(2, 12); const b = rand(2, 9);
    const x = a * pick(band(level, [10], [10, 100], [100, 1000]));
    const y = b * pick(band(level, [10], [10, 100], [10, 100]));
    return {
      idPart: `tens.${x}.${y}`, type: 'number', prompt: `${n(x)} × ${n(y)} = ?`, answer: x * y,
      hint: `Work out ${a} × ${b} first, then count the zeros.`,
      explanation: `${a} × ${b} = ${a * b}, then put the zeros back: ${n(x * y)}.`,
    };
  }
  if (kind === 'divtens') {
    const a = rand(2, 12); const b = rand(2, 9);
    const y = b * pick(band(level, [10], [10, 100], [100]));
    const answer = a * pick(band(level, [1], [1, 10], [10, 100]));
    return {
      idPart: `divtens.${answer * y}.${y}`, type: 'number', prompt: `${n(answer * y)} ÷ ${n(y)} = ?`, answer,
      hint: `How many lots of ${n(y)} make ${n(answer * y)}? Use a times table fact.`,
      explanation: `${n(answer)} × ${n(y)} = ${n(answer * y)}.`,
    };
  }
  if (kind === 'near') {
    const a = rand(3, band(level, 9, 25, 60));
    const near = pick(band(level, [9, 11], [19, 21, 99], [49, 51, 99, 101]));
    return {
      idPart: `near.${a}.${near}`, type: 'number', prompt: `${a} × ${near} = ?`, answer: a * near,
      hint: `${near} is close to ${Math.round(near / 10) * 10}. Multiply by that, then adjust by one lot of ${a}.`,
      explanation: `${a} × ${Math.round(near / 10) * 10} = ${n(a * Math.round(near / 10) * 10)}, then ${near % 10 === 1 ? 'add' : 'take away'} ${a} to get ${n(a * near)}.`,
    };
  }
  const by = pick([4, 25, 50]);
  const a = by === 4 ? rand(13, band(level, 30, 125, 450)) : by === 25 ? 4 * rand(2, band(level, 9, 24, 60)) : 2 * rand(6, band(level, 25, 70, 240));
  const how = by === 4 ? 'Double it, then double again.' : by === 25 ? 'Multiply by 100, then divide by 4.' : 'Multiply by 100, then halve.';
  return {
    idPart: `quick.${a}.${by}`, type: 'number', prompt: `${n(a)} × ${by} = ?`, answer: a * by,
    hint: how, explanation: `${how.replace('it', String(a))} ${n(a)} × ${by} = ${n(a * by)}.`,
  };
}

// ---------- The topic list ----------

export const NUMBER_Y6_TOPICS = [
  { key: 'y6.place_value', year: 6, area: 'number', name: 'Place value to ten million', make: placeValue },
  { key: 'y6.ordering', year: 6, area: 'number', name: 'Comparing numbers', make: ordering },
  { key: 'y6.rounding', year: 6, area: 'number', name: 'Rounding', make: rounding },
  { key: 'y6.negative', year: 6, area: 'number', name: 'Negative numbers', make: negatives },
  { key: 'y6.multistep', year: 6, area: 'addsub', name: 'Two-step problems', make: multiStep },
  { key: 'y6.missing', year: 6, area: 'addsub', name: 'Missing numbers', make: missingNumber },
  { key: 'y6.estimate', year: 6, area: 'addsub', name: 'Estimating', make: estimate },
  { key: 'y6.long_mul', year: 6, area: 'muldiv', name: 'Long multiplication', make: longMul },
  { key: 'y6.short_div', year: 6, area: 'muldiv', name: 'Short division', make: shortDiv },
  { key: 'y6.long_div', year: 6, area: 'muldiv', name: 'Long division', make: longDiv },
  { key: 'y6.order_ops', year: 6, area: 'muldiv', name: 'Order of operations', make: orderOfOps },
  { key: 'y6.factors', year: 6, area: 'muldiv', name: 'Factors and multiples', make: factorsMultiples },
  { key: 'y6.primes', year: 6, area: 'muldiv', name: 'Primes and prime factors', make: primes },
  { key: 'y6.mental', year: 6, area: 'muldiv', name: 'Mental maths', make: mentalMaths },
];
