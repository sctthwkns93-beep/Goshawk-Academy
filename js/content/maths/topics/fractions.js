// Maths topics, Years 4 and 5: Fractions, decimals and percentages.
import { rand, pick, n, band, choices as plainChoices, gcd, fracWords, mixedText, sayFractions, fracValue } from './helpers.js';

// Fraction choices never include two that are equal in value.
const choices = (answer, wrong, count = 4) => plainChoices(answer, wrong, count, fracValue);
import { fractionBar, fractionCircle, hundredGrid } from '../pictures.js';

const f = (a, b) => `${a}/${b}`;

function withSay(q) {
  return { ...q, say: q.say || sayFractions(q.prompt) };
}

// ---------- Year 4 ----------

function shaded(level) {
  const d = pick(band(level, [2, 3, 4], [4, 5, 6, 8], [6, 8, 10, 12]));
  const k = rand(1, d - 1);
  const circle = Math.random() < 0.4 && d <= 8;
  return withSay({
    idPart: `shaded.${k}.${d}.${circle ? 'c' : 'b'}`, type: 'choice',
    picture: circle ? fractionCircle(d, k) : fractionBar(d, k),
    prompt: 'What fraction is shaded?', say: 'What fraction of the shape is shaded?',
    choices: choices(f(k, d), () => pick([f(d - k, d), f(k, d + 1), f(k + 1, d), f(k, d - 1 || 2), f(Math.max(1, k - 1), d)])), answer: f(k, d),
    hint: 'Count how many equal parts there are altogether, then how many are shaded.',
    explanation: `There are ${d} equal parts and ${k} are shaded, so ${f(k, d)} is shaded.`,
  });
}

function equivalent(level) {
  const d = pick(band(level, [2, 3, 4], [3, 4, 5, 6], [5, 6, 8, 10]));
  const k = rand(1, d - 1);
  const m = rand(2, band(level, 3, 4, 6));
  const answer = f(k * m, d * m);
  return withSay({
    idPart: `equiv.${k}.${d}.${m}`, type: 'choice',
    prompt: `Which fraction is equal to ${f(k, d)}?`,
    choices: choices(answer, () => pick([f(k * m + 1, d * m), f(k * m, d * m + 1), f(k + m, d + m), f(k * m - 1 || 1, d * m)])), answer,
    hint: 'Multiply the top and bottom by the same number.',
    explanation: `${f(k, d)} = ${answer}, because ${k} × ${m} = ${k * m} and ${d} × ${m} = ${d * m}.`,
  });
}

function fractionOf(level) {
  const d = pick(band(level, [2, 4, 10], [3, 4, 5, 10], [3, 5, 6, 8, 12]));
  const k = level >= 4 ? rand(1, d - 1) : 1;
  const whole = d * rand(2, band(level, 6, 10, 12));
  const answer = (whole / d) * k;
  return withSay({
    idPart: `of.${k}.${d}.${whole}`, type: 'number', prompt: `What is ${f(k, d)} of ${whole}?`, answer,
    hint: `Divide by ${d} to find ${fracWords(1, d)}${k > 1 ? `, then multiply by ${k}` : ''}.`,
    explanation: `${whole} ÷ ${d} = ${whole / d}${k > 1 ? `, then ${whole / d} × ${k} = ${answer}` : ''}. So ${f(k, d)} of ${whole} is ${answer}.`,
  });
}

function addSameDenominator(level) {
  const d = pick(band(level, [4, 5, 6], [5, 7, 8, 9], [8, 9, 10, 12]));
  const add = Math.random() < 0.55;
  let a = rand(1, d - 1);
  let b = rand(1, d - 1);
  if (add && a + b > d && level < 7) b = rand(1, d - a > 0 ? d - a : 1);
  if (!add) { while (b >= a) { a = rand(2, d - 1); b = rand(1, a - 1); } }
  const total = add ? a + b : a - b;
  const answer = total === d ? '1' : total > d ? mixedText(total, d) : f(total, d);
  return withSay({
    idPart: `${add ? 'add' : 'sub'}.${a}.${b}.${d}`, type: 'choice',
    prompt: `${f(a, d)} ${add ? '+' : '-'} ${f(b, d)} = ?`,
    choices: choices(answer, () => pick([f(total, d * 2), f(add ? a + b : Math.abs(a - b), d + d), f(total + 1, d), f(Math.max(1, total - 1), d), f(a + b, d + d)])), answer,
    hint: 'When the bottom numbers are the same, just add or take away the top numbers.',
    explanation: `${a} ${add ? '+' : '-'} ${b} = ${total}, so the answer is ${f(total, d)}${answer !== f(total, d) ? `, which is ${answer}` : ''}.`,
  });
}

function tenthsHundredths(level) {
  const hundredths = level >= 4 && Math.random() < 0.6;
  if (level >= 7 && Math.random() < 0.5) {
    const x = rand(1, 99);
    const p = pick([10, 100]);
    return {
      idPart: `div.${x}.${p}`, type: 'number', decimals: true, prompt: `${x} ÷ ${p} = ?`, answer: Math.round((x / p) * 1000) / 1000,
      hint: `Dividing by ${p} moves the digits ${p === 10 ? 'one place' : 'two places'} to the right.`,
      explanation: `${x} ÷ ${p} = ${n(x / p)}.`,
    };
  }
  const d = hundredths ? 100 : 10;
  const k = rand(1, d - 1);
  const answer = k / d;
  return {
    idPart: `dec.${k}.${d}`, type: 'number', decimals: true,
    picture: d === 100 && level <= 6 ? hundredGrid(k) : undefined,
    prompt: `Write ${f(k, d)} as a decimal.`, say: `Write ${fracWords(k, d)} as a decimal.`, answer,
    hint: d === 10 ? 'Tenths go in the first place after the decimal point.' : 'Hundredths go in the second place after the decimal point.',
    explanation: `${f(k, d)} = ${n(answer)}.`,
  };
}

function decimalRound(level) {
  const dp = level >= 7 ? 2 : 1;
  const x = rand(10 ** dp, 20 * 10 ** dp) / 10 ** dp;
  if (Math.round(x * 10 ** dp) % 10 === 0 && dp === 1) return decimalRound(level);
  const answer = Math.round(x);
  return {
    idPart: `round.${x}`, type: 'number', prompt: `Round ${n(x)} to the nearest whole number.`, answer,
    hint: 'Look at the tenths digit. 5 or more rounds up.',
    explanation: `${n(x)} is between ${Math.floor(x)} and ${Math.floor(x) + 1}. It rounds to ${answer}.`,
  };
}

function decimalCompare(level) {
  const dp = band(level, 1, 2, 2);
  const whole = rand(0, band(level, 5, 9, 20));
  const set = new Set();
  while (set.size < 4) set.add(whole + rand(1, 10 ** dp - 1) / 10 ** dp);
  if (level >= 7) set.add(whole + rand(1, 9) / 10); // mix 1 and 2 decimal places
  const list = [...set].slice(-4);
  const want = Math.random() < 0.5 ? 'largest' : 'smallest';
  const answer = want === 'largest' ? Math.max(...list) : Math.min(...list);
  return {
    idPart: `cmp.${want}.${list.join('.')}`, type: 'choice', prompt: `Which number is the ${want}?`,
    choices: list.map((v) => n(v)), answer: n(answer),
    hint: 'Compare the whole numbers, then the tenths, then the hundredths.',
    explanation: `${n(answer)} is the ${want}.`,
  };
}

const KEY_EQUIVALENTS = [[1, 2, 0.5], [1, 4, 0.25], [3, 4, 0.75], [1, 10, 0.1], [1, 5, 0.2], [2, 5, 0.4], [3, 10, 0.3], [7, 10, 0.7]];
function fractionDecimal(level) {
  const pool = KEY_EQUIVALENTS.slice(0, band(level, 3, 6, 8));
  const [a, b, dec] = pick(pool);
  if (Math.random() < 0.5) {
    return withSay({
      idPart: `fd.${a}.${b}`, type: 'choice', prompt: `Which decimal is equal to ${f(a, b)}?`,
      choices: choices(n(dec), () => n(pick(KEY_EQUIVALENTS)[2])), answer: n(dec),
      hint: 'Think of the fraction in tenths or hundredths.',
      explanation: `${f(a, b)} = ${n(dec)}.`,
    });
  }
  return withSay({
    idPart: `df.${a}.${b}`, type: 'choice', prompt: `Which fraction is equal to ${n(dec)}?`,
    choices: choices(f(a, b), () => { const [x, y] = pick(KEY_EQUIVALENTS); return f(x, y); }), answer: f(a, b),
    hint: 'Read the decimal as tenths or hundredths, then simplify.',
    explanation: `${n(dec)} = ${f(a, b)}.`,
  });
}

// ---------- Year 5 ----------

function simplify(level) {
  const d = pick(band(level, [2, 3, 4], [3, 4, 5], [5, 6, 7, 8]));
  let k = rand(1, d - 1);
  while (gcd(k, d) > 1) k = rand(1, d - 1);
  const m = rand(2, band(level, 3, 5, 8));
  return withSay({
    idPart: `simp.${k * m}.${d * m}`, type: 'choice', prompt: `Simplify ${f(k * m, d * m)}.`,
    choices: choices(f(k, d), () => pick([f(k + 1, d), f(k, d + 1), f(k * m, d), f(k, d * m), f(Math.max(1, k - 1), d)])), answer: f(k, d),
    hint: 'Divide the top and bottom by the same number until you cannot any more.',
    explanation: `Divide both by ${m}: ${k * m} ÷ ${m} = ${k} and ${d * m} ÷ ${m} = ${d}. So ${f(k * m, d * m)} = ${f(k, d)}.`,
  });
}

function compareFractions(level) {
  const d = pick(band(level, [2, 3, 4], [3, 4, 5], [4, 5, 6]));
  const m = pick([2, 3]);
  const a = rand(1, d - 1);
  let b;
  do { b = rand(1, d * m - 1); } while (b === a * m);
  const big = a * m > b ? f(a, d) : f(b, d * m);
  return withSay({
    idPart: `cmp.${a}.${d}.${b}.${d * m}`, type: 'choice', prompt: `Which is bigger: ${f(a, d)} or ${f(b, d * m)}?`,
    choices: [f(a, d), f(b, d * m)], answer: big,
    hint: `Change ${f(a, d)} into ${fracWords(d * m, d * m).replace(/^\d+ /, '')} so the bottoms match.`,
    explanation: `${f(a, d)} = ${f(a * m, d * m)}, and ${a * m} is ${a * m > b ? 'more' : 'less'} than ${b}. So ${big} is bigger.`,
  });
}

function mixedNumbers(level) {
  const d = pick(band(level, [2, 3, 4], [3, 4, 5, 6], [5, 6, 8, 10]));
  const rest = rand(1, d - 1);
  const whole = rand(1, band(level, 2, 4, 6));
  const num = whole * d + rest;
  if (Math.random() < 0.5) {
    const answer = `${whole} ${f(rest, d)}`;
    return withSay({
      idPart: `tomixed.${num}.${d}`, type: 'choice', prompt: `Write ${f(num, d)} as a mixed number.`,
      choices: choices(answer, () => `${Math.max(1, whole + pick([-1, 1, 0]))} ${f(rand(1, d - 1), d)}`), answer,
      hint: `How many whole ${d}s go into ${num}? What is left over?`,
      explanation: `${num} ÷ ${d} = ${whole} remainder ${num - whole * d}, so ${f(num, d)} = ${answer}.`,
    });
  }
  const answer = f(num, d);
  return withSay({
    idPart: `toimp.${whole}.${num - whole * d}.${d}`, type: 'choice', prompt: `Write ${whole} ${f(num - whole * d, d)} as an improper fraction.`,
    choices: choices(answer, () => f(num + pick([-d, d, -1, 1, 2]), d)), answer,
    hint: `Each whole is ${f(d, d)}. Multiply, then add the extra ${fracWords(num - whole * d, d)}.`,
    explanation: `${whole} × ${d} = ${whole * d}, plus ${num - whole * d} is ${num}. So the answer is ${answer}.`,
  });
}

function addRelated(level) {
  const d = pick(band(level, [2, 3, 4], [3, 4, 5], [4, 5, 6]));
  const m = pick([2, 3]);
  const D = d * m;
  const a = rand(1, d - 1);
  const add = Math.random() < 0.6;
  let b = rand(1, D - 1);
  if (!add) while (b >= a * m) b = rand(1, D - 1);
  const top = add ? a * m + b : a * m - b;
  const g = gcd(top, D);
  const simple = top % D === 0 ? String(top / D) : top > D ? mixedText(top / g, D / g) : f(top / g, D / g);
  const answer = simple;
  return withSay({
    idPart: `${add ? 'add' : 'sub'}.${a}.${d}.${b}.${D}`, type: 'choice', prompt: `${f(a, d)} ${add ? '+' : '-'} ${f(b, D)} = ?`,
    choices: choices(answer, () => pick([f(a + b, d + D), f(top, D * 2), f(top + 1, D), f(Math.max(1, top - 1), D), f(a + b, D)])), answer,
    hint: `Change ${f(a, d)} into ${fracWords(D, D).replace(/^\d+ /, '')} first.`,
    explanation: `${f(a, d)} = ${f(a * m, D)}. ${f(a * m, D)} ${add ? '+' : '-'} ${f(b, D)} = ${f(top, D)}${answer !== f(top, D) ? ` = ${answer}` : ''}.`,
  });
}

function fractionTimesWhole(level) {
  const d = pick(band(level, [2, 4], [3, 4, 5], [3, 5, 6, 8]));
  const k = rand(1, d - 1);
  const w = d * rand(1, band(level, 3, 5, 8));
  const answer = (k * w) / d;
  return withSay({
    idPart: `mul.${k}.${d}.${w}`, type: 'number', prompt: `${f(k, d)} × ${w} = ?`, answer,
    hint: `${f(k, d)} × ${w} is the same as ${f(k, d)} of ${w}.`,
    explanation: `${w} ÷ ${d} = ${w / d}, then × ${k} = ${answer}.`,
  });
}

function thousandths(level) {
  const x = rand(1001, 9999) / 1000;
  const places = band(level, [0.1], [0.1, 0.01], [0.01, 0.001]);
  const place = pick(places);
  const digit = Math.floor(Math.round(x * 1000) / (place * 1000)) % 10;
  // The digit must appear only once in the number, or the question has more than one answer.
  if (digit === 0 || String(x).replace('.', '').split(String(digit)).length !== 2) return thousandths(level);
  const value = Math.round(digit * place * 1000) / 1000;
  return {
    idPart: `val.${x}.${place}`, type: 'choice', prompt: `What is the value of the ${digit} in ${n(x)}?`,
    choices: choices(n(value), () => n(digit * pick([1, 0.1, 0.01, 0.001]))), answer: n(value),
    hint: 'After the decimal point come tenths, then hundredths, then thousandths.',
    explanation: `The ${digit} is in the ${place === 0.1 ? 'tenths' : place === 0.01 ? 'hundredths' : 'thousandths'} place, so it is worth ${n(value)}.`,
  };
}

function decimalRound1dp(level) {
  const toWhole = level < 5;
  const x = rand(1001, 9999) / (toWhole ? 100 : 1000) ;
  const answer = toWhole ? Math.round(x) : Math.round(x * 10) / 10;
  return {
    idPart: `round.${x}.${toWhole ? 0 : 1}`, type: 'number', decimals: true,
    prompt: `Round ${n(x)} to ${toWhole ? 'the nearest whole number' : '1 decimal place'}.`, answer,
    hint: toWhole ? 'Look at the tenths digit.' : 'Look at the hundredths digit. 5 or more rounds up.',
    explanation: `${n(x)} rounded to ${toWhole ? 'the nearest whole number' : '1 decimal place'} is ${n(answer)}.`,
  };
}

function percentages(level) {
  const r = Math.random();
  if (level <= 4 || r < 0.33) {
    const k = rand(1, 99);
    return {
      idPart: `grid.${k}`, type: 'number', picture: hundredGrid(k), prompt: 'What percentage of the grid is shaded?', answer: k, answerText: `${k}%`,
      hint: 'There are 100 squares. Percent means out of 100.',
      explanation: `${k} out of 100 squares are shaded, which is ${k}%.`,
    };
  }
  if (r < 0.66) {
    const [a, b] = pick([[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [3, 10], [7, 10], [9, 10], [17, 50], [3, 20]]);
    const pc = (a / b) * 100;
    return withSay({
      idPart: `fp.${a}.${b}`, type: 'number', prompt: `Write ${f(a, b)} as a percentage.`, answer: pc, answerText: `${pc}%`,
      hint: 'Make an equivalent fraction out of 100.',
      explanation: `${f(a, b)} = ${f(pc, 100)} = ${pc}%.`,
    });
  }
  const pc = pick(band(level, [50, 10], [50, 25, 10, 20], [25, 75, 20, 5, 30]));
  const of = pick([20, 40, 60, 80, 100, 120, 200, 300, 400]);
  const answer = (pc / 100) * of;
  return {
    idPart: `of.${pc}.${of}`, type: 'number', decimals: true, prompt: `What is ${pc}% of ${of}?`, say: `What is ${pc} percent of ${of}?`, answer,
    hint: pc === 50 ? 'Find half.' : pc === 25 ? 'Find a quarter.' : 'Find 10% first by dividing by 10.',
    explanation: `${pc}% of ${of} = ${n(answer)}.`,
  };
}

function decimalAddSub(level) {
  const dp = band(level, 1, 2, 2);
  const s = 10 ** dp;
  let a = rand(s, band(level, 10, 20, 100) * s);
  let b = rand(1, band(level, 5, 10, 50) * s);
  const add = Math.random() < 0.5;
  if (!add && b > a) [a, b] = [b, a];
  const answer = (add ? a + b : a - b) / s;
  return {
    idPart: `${add ? 'add' : 'sub'}.${a}.${b}.${dp}`, type: 'number', decimals: true,
    prompt: `${n(a / s)} ${add ? '+' : '-'} ${n(b / s)} = ?`, answer,
    hint: 'Line up the decimal points, then add or take away each column.',
    explanation: `${n(a / s)} ${add ? '+' : '-'} ${n(b / s)} = ${n(answer)}.`,
  };
}

export const FRACTION_TOPICS = [
  { key: 'y4.shaded', year: 4, area: 'fractions', name: 'Fractions of shapes', make: shaded },
  { key: 'y4.equivalent', year: 4, area: 'fractions', name: 'Equivalent fractions', make: equivalent },
  { key: 'y4.fraction_of', year: 4, area: 'fractions', name: 'Fractions of amounts', make: fractionOf },
  { key: 'y4.fraction_add', year: 4, area: 'fractions', name: 'Adding and taking away fractions', make: addSameDenominator },
  { key: 'y4.tenths', year: 4, area: 'fractions', name: 'Tenths and hundredths', make: tenthsHundredths },
  { key: 'y4.decimal_round', year: 4, area: 'fractions', name: 'Rounding decimals', make: decimalRound },
  { key: 'y4.decimal_compare', year: 4, area: 'fractions', name: 'Comparing decimals', make: decimalCompare },
  { key: 'y4.fraction_decimal', year: 4, area: 'fractions', name: 'Fractions and decimals', make: fractionDecimal },
  { key: 'y5.simplify', year: 5, area: 'fractions', name: 'Simplifying fractions', make: simplify },
  { key: 'y5.fraction_compare', year: 5, area: 'fractions', name: 'Comparing fractions', make: compareFractions },
  { key: 'y5.mixed', year: 5, area: 'fractions', name: 'Mixed numbers', make: mixedNumbers },
  { key: 'y5.fraction_add', year: 5, area: 'fractions', name: 'Adding and taking away fractions', make: addRelated },
  { key: 'y5.fraction_times', year: 5, area: 'fractions', name: 'Multiplying fractions', make: fractionTimesWhole },
  { key: 'y5.thousandths', year: 5, area: 'fractions', name: 'Thousandths', make: thousandths },
  { key: 'y5.decimal_round', year: 5, area: 'fractions', name: 'Rounding decimals', make: decimalRound1dp },
  { key: 'y5.decimal_add', year: 5, area: 'fractions', name: 'Adding and taking away decimals', make: decimalAddSub },
  { key: 'y5.percentages', year: 5, area: 'fractions', name: 'Percentages', make: percentages },
];
