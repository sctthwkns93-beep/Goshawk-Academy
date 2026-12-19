// Maths topics, Years 4 and 5: Number and place value, Adding and taking away, Times and dividing.
// Each topic has make(level) returning one question. Level 1 is easiest, 10 is hardest;
// about level 5 is the standard expected by the end of that year.
import { rand, pick, n, band, choices, gcd, isPrime, roman, digitAt } from './helpers.js';

const PLACE_NAMES = { 1: 'ones', 10: 'tens', 100: 'hundreds', 1000: 'thousands', 10000: 'ten thousands', 100000: 'hundred thousands' };

// ---------- Number and place value ----------

function placeValue(maxDigits) {
  return (level) => {
    const digits = Math.min(maxDigits, band(level, maxDigits - 1, maxDigits, maxDigits));
    if (level >= 7 && Math.random() < 0.5) {
      // Partitioning: 3000 + 400 + 20 + 5
      const x = rand(10 ** (digits - 1), 10 ** digits - 1);
      const parts = String(x).split('').map((d, i) => Number(d) * 10 ** (digits - 1 - i)).filter((p) => p > 0);
      return {
        idPart: `part.${x}`, type: 'number', prompt: `${parts.map(n).join(' + ')} = ?`, answer: x,
        hint: 'Put each part in its place: thousands, hundreds, tens and ones.',
        explanation: `${parts.map(n).join(' + ')} = ${n(x)}.`,
      };
    }
    let x;
    let place;
    do {
      x = rand(10 ** (digits - 1), 10 ** digits - 1);
      place = 10 ** rand(0, digits - 1);
      // The digit must appear only once, or the question has more than one answer.
    } while (digitAt(x, place) === 0 || String(x).split(String(digitAt(x, place))).length !== 2);
    const d = digitAt(x, place);
    return {
      idPart: `value.${x}.${place}`, type: 'number',
      prompt: `What is the value of the ${d} in ${n(x)}?`, answer: d * place,
      hint: 'Work out which column the digit is in.',
      explanation: `The ${d} is in the ${PLACE_NAMES[place]} column, so it is worth ${n(d * place)}.`,
    };
  };
}

function ordering(maxDigits) {
  return (level) => {
    const digits = band(level, maxDigits - 1, maxDigits, maxDigits);
    const base = rand(10 ** (digits - 1), 10 ** digits - 1);
    const spread = band(level, 10 ** (digits - 1), 10 ** (digits - 2) * 5, 10 ** (digits - 2));
    const set = new Set([base]);
    while (set.size < 4) set.add(Math.max(10 ** (digits - 1), Math.min(10 ** digits - 1, base + rand(-spread, spread))));
    const list = [...set];
    const want = Math.random() < 0.5 ? 'largest' : 'smallest';
    const answer = want === 'largest' ? Math.max(...list) : Math.min(...list);
    return {
      idPart: `order.${want}.${list.join('.')}`, type: 'choice',
      prompt: `Which number is the ${want}?`, choices: list.map(n), answer: n(answer),
      hint: 'Compare the digits from the left, starting with the biggest place value.',
      explanation: `${n(answer)} is the ${want}. Look at the first digit that is different.`,
    };
  };
}

function rounding(places, maxDigits) {
  return (level) => {
    const to = band(level, places[0], places[1] || places[0], places[places.length - 1]);
    const digits = Math.min(maxDigits, String(to).length + rand(1, 2));
    const x = rand(10 ** (digits - 1), 10 ** digits - 1);
    const answer = Math.round(x / to) * to;
    return {
      idPart: `round.${x}.${to}`, type: 'number',
      prompt: `Round ${n(x)} to the nearest ${n(to)}.`, answer,
      hint: `Look at the digit to the right of the ${PLACE_NAMES[to]}. 5 or more rounds up.`,
      explanation: `${n(x)} is between ${n(Math.floor(x / to) * to)} and ${n(Math.floor(x / to) * to + to)}. It is nearer ${n(answer)}.`,
    };
  };
}

function negatives(year) {
  return (level) => {
    const r = band(level, 10, 20, year === 5 ? 50 : 30);
    if (year === 5 && level >= 5 && Math.random() < 0.5) {
      const a = -rand(1, r);
      const b = rand(1, r);
      return {
        idPart: `diff.${a}.${b}`, type: 'number',
        prompt: `What is the difference between ${a} and ${b}?`, answer: b - a,
        hint: 'Count from the negative number up to 0, then on to the other number.',
        explanation: `From ${a} to 0 is ${-a}. From 0 to ${b} is ${b}. ${-a} + ${b} = ${b - a}.`,
      };
    }
    const start = rand(1, Math.min(10, r));
    const drop = rand(start + 1, start + r);
    const answer = start - drop;
    return {
      idPart: `temp.${start}.${drop}`, type: 'number', negative: true,
      prompt: `It is ${start}°C. The temperature drops by ${drop} degrees. What is the temperature now?`,
      say: `It is ${start} degrees. The temperature drops by ${drop} degrees. What is the temperature now?`,
      answer,
      answerText: `${answer}°C`,
      hint: 'Count down to 0 first, then keep counting below 0.',
      explanation: `${start} down to 0 is ${start} degrees. ${drop - start} more takes you to ${answer}°C.`,
    };
  };
}

function romanNumerals(max) {
  return (level) => {
    const top = band(level, Math.min(20, max), Math.min(50, max) === max ? max : Math.round(max / 2), max);
    const x = max > 100 && level >= 7 ? rand(1900, 2030) : rand(1, top);
    const toRoman = Math.random() < 0.5;
    if (toRoman) {
      return {
        idPart: `to.${x}`, type: 'choice', prompt: `Which Roman numeral is ${x}?`,
        choices: choices(roman(x), () => roman(Math.max(1, x + pick([-11, -10, -9, -2, -1, 1, 2, 9, 10, 11])))),
        answer: roman(x),
        hint: 'I = 1, V = 5, X = 10, L = 50, C = 100, D = 500, M = 1000.',
        explanation: `${x} is ${roman(x)}.`,
      };
    }
    return {
      idPart: `from.${x}`, type: 'number', prompt: `What number is ${roman(x)}?`,
      say: `What number is the Roman numeral ${roman(x).split('').join(' ')}?`, answer: x,
      hint: 'A smaller letter before a bigger one means take it away, like IV = 4.',
      explanation: `${roman(x)} = ${x}.`,
    };
  };
}

function moreLess(steps) {
  return (level) => {
    const step = band(level, steps[0], steps[1], steps[2]);
    const x = rand(step, step * 99);
    const more = Math.random() < 0.5;
    const answer = more ? x + step : x - step;
    return {
      idPart: `${more ? 'more' : 'less'}.${x}.${step}`, type: 'number',
      prompt: `What is ${n(step)} ${more ? 'more' : 'less'} than ${n(x)}?`, answer,
      hint: `Only the ${PLACE_NAMES[step]} digit changes (unless it goes past 9 or 0).`,
      explanation: `${n(x)} ${more ? '+' : '-'} ${n(step)} = ${n(answer)}.`,
    };
  };
}

// ---------- Adding and taking away ----------

function written(op, digitsA, digitsB) {
  return (level) => {
    const da = band(level, digitsA - 1, digitsA, digitsA);
    const db = band(level, digitsB - 1, digitsB - 1, digitsB);
    let a = rand(10 ** (da - 1), 10 ** da - 1);
    let b = rand(10 ** (db - 1), 10 ** db - 1);
    if (op === '-' && b > a) [a, b] = [b, a];
    if (level <= 2) {
      // No carrying or exchanging at the easiest level.
      const ad = String(a).split('').reverse();
      b = Number(String(b).split('').reverse().map((d, i) => (op === '+' ? Math.min(Number(d), 9 - Number(ad[i] || 0)) : Math.min(Number(d), Number(ad[i] || 0)))).reverse().join('')) || 1;
    }
    const answer = op === '+' ? a + b : a - b;
    return {
      idPart: `${op === '+' ? 'add' : 'sub'}.${a}.${b}`, type: 'number',
      prompt: `${n(a)} ${op} ${n(b)} = ?`, answer,
      hint: op === '+' ? 'Line up the columns. Add the ones first and carry when you get 10 or more.' : 'Line up the columns. Start with the ones and exchange from the next column when you need to.',
      explanation: `${n(a)} ${op} ${n(b)} = ${n(answer)}. Check: ${op === '+' ? `${n(answer)} - ${n(b)} = ${n(a)}` : `${n(answer)} + ${n(b)} = ${n(a)}`}.`,
    };
  };
}

function missingNumber(max) {
  return (level) => {
    const total = band(level, 100, 1000, max);
    const a = rand(Math.round(total / 10), total - 1);
    const b = total - a;
    return {
      idPart: `missing.${a}.${total}`, type: 'number',
      prompt: `? + ${n(a)} = ${n(total)}`, say: `What add ${a} makes ${total}?`, answer: b,
      hint: 'Use the inverse: take away to find the missing number.',
      explanation: `${n(total)} - ${n(a)} = ${n(b)}, so ${n(b)} + ${n(a)} = ${n(total)}.`,
    };
  };
}

function estimate(digits) {
  return (level) => {
    const to = band(level, 10 ** (digits - 2), 10 ** (digits - 1), 10 ** (digits - 1));
    const a = rand(10 ** (digits - 1), 10 ** digits - 1);
    const b = rand(10 ** (digits - 1), 10 ** digits - 1);
    const ra = Math.round(a / to) * to;
    const rb = Math.round(b / to) * to;
    const answer = ra + rb;
    return {
      idPart: `est.${a}.${b}`, type: 'choice',
      prompt: `Which is the best estimate for ${n(a)} + ${n(b)}?`,
      choices: choices(n(answer), () => n(Math.max(to, answer + pick([-3, -2, -1, 1, 2, 3]) * to))), answer: n(answer),
      hint: `Round each number to the nearest ${n(to)} first.`,
      explanation: `${n(a)} rounds to ${n(ra)} and ${n(b)} rounds to ${n(rb)}. ${n(ra)} + ${n(rb)} = ${n(answer)}.`,
    };
  };
}

// ---------- Times and dividing ----------

function tableFacts(level) {
  const t = band(level, pick([2, 3, 4, 5, 10]), rand(2, 12), rand(6, 12));
  const k = rand(2, 12);
  if (level >= 7 && Math.random() < 0.4) {
    const a = rand(2, 5); const b = rand(2, 5); const c = rand(2, 10);
    return {
      idPart: `three.${a}.${b}.${c}`, type: 'number', prompt: `${a} × ${b} × ${c} = ?`, answer: a * b * c,
      hint: 'Multiply two of the numbers first, then multiply by the third.',
      explanation: `${a} × ${b} = ${a * b}, then ${a * b} × ${c} = ${a * b * c}.`,
    };
  }
  if (Math.random() < 0.5) {
    return {
      idPart: `div.${t * k}.${t}`, type: 'number', prompt: `${t * k} ÷ ${t} = ?`, answer: k,
      hint: `How many ${t}s make ${t * k}?`, explanation: `${k} × ${t} = ${t * k}, so ${t * k} ÷ ${t} = ${k}.`,
    };
  }
  return {
    idPart: `mul.${k}.${t}`, type: 'number', prompt: `${k} × ${t} = ?`, answer: k * t,
    hint: `Count up in ${t}s, or use a fact you know.`, explanation: `${k} × ${t} = ${k * t}.`,
  };
}

function writtenMul(maxA, maxB) {
  return (level) => {
    const a = rand(band(level, 11, 100, Math.round(maxA / 10)), band(level, 99, Math.round(maxA / 5), maxA));
    const b = rand(band(level, 2, 3, maxB > 9 ? 11 : 6), band(level, 5, 9, maxB));
    return {
      idPart: `mul.${a}.${b}`, type: 'number', prompt: `${n(a)} × ${b} = ?`, answer: a * b,
      hint: b > 9 ? `Split ${b} into tens and ones, multiply by each, then add.` : `Split ${n(a)} into hundreds, tens and ones and multiply each by ${b}.`,
      explanation: `${n(a)} × ${b} = ${n(a * b)}.`,
    };
  };
}

function writtenDiv(maxQuotient, remainders) {
  return (level) => {
    const d = rand(band(level, 2, 3, 4), 9);
    const q = rand(band(level, 11, 21, maxQuotient > 100 ? 101 : 40), band(level, 30, 99, maxQuotient));
    const r = remainders && level >= 5 ? rand(0, d - 1) : 0;
    const x = d * q + r;
    if (r > 0) {
      const answer = `${q} r ${r}`;
      return {
        idPart: `divr.${x}.${d}`, type: 'choice', prompt: `${n(x)} ÷ ${d} = ?`,
        choices: choices(answer, () => { const w = pick(['q', 'r']); return w === 'q' ? `${q + pick([-1, 1])} r ${r}` : `${q} r ${(r + rand(1, d - 1)) % d || d}`; }),
        answer, say: `${x} divided by ${d}`,
        hint: 'Share out the hundreds, then the tens, then the ones. What is left over is the remainder.',
        explanation: `${d} × ${q} = ${n(d * q)}, and ${n(x)} - ${n(d * q)} = ${r} left over. So ${n(x)} ÷ ${d} = ${q} r ${r}.`,
      };
    }
    return {
      idPart: `div.${x}.${d}`, type: 'number', prompt: `${n(x)} ÷ ${d} = ?`, answer: q,
      hint: 'Use short division: divide each digit from the left and carry any remainder.',
      explanation: `${d} × ${n(q)} = ${n(x)}, so ${n(x)} ÷ ${d} = ${n(q)}.`,
    };
  };
}

function factors(year) {
  return (level) => {
    const x = pick(band(level, [12, 16, 18, 20, 24], [24, 30, 36, 40, 48], year === 5 ? [48, 60, 72, 84, 96] : [36, 42, 48, 54, 56]));
    const fs = Array.from({ length: x }, (_, i) => i + 1).filter((f) => x % f === 0 && f > 1 && f < x);
    const f = pick(fs);
    const answer = String(f);
    return {
      idPart: `factor.${x}.${f}`, type: 'choice', prompt: `Which number is a factor of ${x}?`,
      choices: choices(answer, () => { let w; do { w = rand(2, Math.min(x - 1, 15)); } while (x % w === 0); return w; }), answer,
      hint: `A factor divides into ${x} exactly, with nothing left over.`,
      explanation: `${x} ÷ ${f} = ${x / f}, so ${f} is a factor of ${x}.`,
    };
  };
}

function multiples(level) {
  if (level >= 5 && Math.random() < 0.5) {
    const a = pick([2, 3, 4, 6, 8]); const b = pick([3, 4, 5, 6, 9, 10].filter((v) => v !== a));
    const lcm = (a * b) / gcd(a, b);
    return {
      idPart: `common.${a}.${b}`, type: 'number', prompt: `What is the smallest number that is a multiple of both ${a} and ${b}?`, answer: lcm,
      hint: `List the multiples of ${b} and find the first one that is also in the ${a} times table.`,
      explanation: `Multiples of ${b}: ${[1, 2, 3, 4].map((k) => k * b).join(', ')}... The first one in the ${a} times table is ${lcm}.`,
    };
  }
  const t = rand(3, 12);
  const m = t * rand(3, 12);
  return {
    idPart: `multiple.${t}.${m}`, type: 'choice', prompt: `Which number is a multiple of ${t}?`,
    choices: choices(String(m), () => { let w; do { w = rand(10, 144); } while (w % t === 0); return w; }), answer: String(m),
    hint: `A multiple of ${t} is in the ${t} times table.`,
    explanation: `${m} = ${m / t} × ${t}, so it is a multiple of ${t}.`,
  };
}

function primes(level) {
  const top = band(level, 30, 60, 100);
  if (Math.random() < 0.5) {
    let p; do { p = rand(2, top); } while (!isPrime(p));
    return {
      idPart: `which.${p}`, type: 'choice', prompt: 'Which of these is a prime number?',
      choices: choices(String(p), () => { let w; do { w = rand(4, top); } while (isPrime(w)); return w; }), answer: String(p),
      hint: 'A prime number has exactly two factors: 1 and itself.',
      explanation: `${p} can only be divided exactly by 1 and ${p}, so it is prime.`,
    };
  }
  const x = rand(2, top);
  const prime = isPrime(x);
  const f = prime ? null : Array.from({ length: x }, (_, i) => i + 1).find((v) => v > 1 && x % v === 0);
  return {
    idPart: `tf.${x}`, type: 'truefalse', prompt: `${x} is a prime number.`, say: `True or false: ${x} is a prime number.`, answer: prime,
    hint: 'Try dividing by 2, 3, 5 and 7.',
    explanation: prime ? `${x} has only two factors, 1 and ${x}, so it is prime.` : `${x} ÷ ${f} = ${x / f}, so ${x} is not prime.`,
  };
}

function squaresCubes(level) {
  const cube = level >= 4 && Math.random() < 0.5;
  const x = cube ? rand(1, band(level, 3, 5, 10)) : rand(2, band(level, 5, 10, 12));
  const answer = cube ? x ** 3 : x ** 2;
  const word = cube ? 'cubed' : 'squared';
  return {
    idPart: `${word}.${x}`, type: 'number', prompt: `${x} ${word} = ?`, answer,
    hint: cube ? `${x} cubed means ${x} × ${x} × ${x}.` : `${x} squared means ${x} × ${x}.`,
    explanation: cube ? `${x} × ${x} × ${x} = ${x * x} × ${x} = ${answer}.` : `${x} × ${x} = ${answer}.`,
  };
}

function powersOfTen(level) {
  const p = band(level, 10, pick([10, 100]), pick([10, 100, 1000]));
  const div = Math.random() < 0.5;
  const x = level >= 5 ? rand(11, 999) / (level >= 8 ? 10 : 1) : rand(2, 99);
  const answer = Math.round((div ? x / p : x * p) * 1e6) / 1e6;
  return {
    idPart: `${div ? 'div' : 'mul'}.${x}.${p}`, type: 'number', decimals: true,
    prompt: `${n(x)} ${div ? '÷' : '×'} ${n(p)} = ?`, answer,
    hint: `${div ? 'Dividing' : 'Multiplying'} by ${n(p)} moves every digit ${String(p).length - 1} place${p > 10 ? 's' : ''} to the ${div ? 'right' : 'left'}.`,
    explanation: `${n(x)} ${div ? '÷' : '×'} ${n(p)} = ${n(answer)}.`,
  };
}

// ---------- The topic lists ----------

export const NUMBER_TOPICS = [
  // Year 4
  { key: 'y4.place_value', year: 4, area: 'number', name: 'Place value', make: placeValue(4) },
  { key: 'y4.ordering', year: 4, area: 'number', name: 'Comparing numbers', make: ordering(4) },
  { key: 'y4.more_less', year: 4, area: 'number', name: '10, 100 and 1,000 more or less', make: moreLess([10, 100, 1000]) },
  { key: 'y4.rounding', year: 4, area: 'number', name: 'Rounding', make: rounding([10, 100, 1000], 4) },
  { key: 'y4.negative', year: 4, area: 'number', name: 'Negative numbers', make: negatives(4) },
  { key: 'y4.roman', year: 4, area: 'number', name: 'Roman numerals', make: romanNumerals(100) },
  { key: 'y4.add', year: 4, area: 'addsub', name: 'Adding', make: written('+', 4, 4) },
  { key: 'y4.sub', year: 4, area: 'addsub', name: 'Taking away', make: written('-', 4, 4) },
  { key: 'y4.missing', year: 4, area: 'addsub', name: 'Missing numbers', make: missingNumber(10000) },
  { key: 'y4.estimate', year: 4, area: 'addsub', name: 'Estimating', make: estimate(3) },
  { key: 'y4.tables', year: 4, area: 'muldiv', name: 'Times tables facts', make: tableFacts },
  { key: 'y4.mul', year: 4, area: 'muldiv', name: 'Multiplying', make: writtenMul(999, 9) },
  { key: 'y4.div', year: 4, area: 'muldiv', name: 'Dividing', make: writtenDiv(99, false) },
  { key: 'y4.factors', year: 4, area: 'muldiv', name: 'Factors', make: factors(4) },
  // Year 5
  { key: 'y5.place_value', year: 5, area: 'number', name: 'Place value to a million', make: placeValue(6) },
  { key: 'y5.ordering', year: 5, area: 'number', name: 'Comparing numbers', make: ordering(6) },
  { key: 'y5.more_less', year: 5, area: 'number', name: 'Counting in powers of 10', make: moreLess([100, 10000, 100000]) },
  { key: 'y5.rounding', year: 5, area: 'number', name: 'Rounding', make: rounding([100, 10000, 100000], 6) },
  { key: 'y5.negative', year: 5, area: 'number', name: 'Negative numbers', make: negatives(5) },
  { key: 'y5.roman', year: 5, area: 'number', name: 'Roman numerals and years', make: romanNumerals(1000) },
  { key: 'y5.add', year: 5, area: 'addsub', name: 'Adding big numbers', make: written('+', 5, 5) },
  { key: 'y5.sub', year: 5, area: 'addsub', name: 'Taking away big numbers', make: written('-', 5, 5) },
  { key: 'y5.missing', year: 5, area: 'addsub', name: 'Missing numbers', make: missingNumber(100000) },
  { key: 'y5.estimate', year: 5, area: 'addsub', name: 'Estimating', make: estimate(4) },
  { key: 'y5.multiples', year: 5, area: 'muldiv', name: 'Multiples', make: multiples },
  { key: 'y5.factors', year: 5, area: 'muldiv', name: 'Factors', make: factors(5) },
  { key: 'y5.primes', year: 5, area: 'muldiv', name: 'Prime numbers', make: primes },
  { key: 'y5.squares', year: 5, area: 'muldiv', name: 'Square and cube numbers', make: squaresCubes },
  { key: 'y5.powers10', year: 5, area: 'muldiv', name: 'Times and divide by 10, 100, 1,000', make: powersOfTen },
  { key: 'y5.mul', year: 5, area: 'muldiv', name: 'Multiplying', make: writtenMul(9999, 19) },
  { key: 'y5.div', year: 5, area: 'muldiv', name: 'Dividing with remainders', make: writtenDiv(999, true) },
];
