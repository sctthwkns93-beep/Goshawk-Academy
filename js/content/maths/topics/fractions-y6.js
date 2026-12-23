// Maths topics, Year 6: Fractions, decimals and percentages.
// make(level) returns one question; about level 5 is the standard expected by the end of Year 6.
import { rand, pick, shuffle, n, band, choices as plainChoices, gcd, mixedText, sayFractions, fracValue } from './helpers.js';

// Fraction choices never include two that are equal in value.
const choices = (answer, wrong, count = 4) => plainChoices(answer, wrong, count, fracValue);
const f = (a, b) => `${a}/${b}`;
const withSay = (q) => ({ ...q, say: q.say || sayFractions(q.prompt) });
// Tidy away the tiny errors computers make with decimals.
const tidy = (x) => Math.round(x * 1000) / 1000;
// A fraction in its simplest form, as a whole or mixed number where it is 1 or more.
function simplest(top, bottom) {
  const g = gcd(top, bottom);
  return mixedText(top / g, bottom / g);
}
// A proper fraction already in its simplest form.
function properFraction(bottoms) {
  const d = pick(bottoms);
  let a;
  do { a = rand(1, d - 1); } while (gcd(a, d) !== 1);
  return [a, d];
}

function simplify(level) {
  const [a, b] = properFraction(band(level, [2, 3, 4, 5], [3, 4, 5, 6, 7, 8], [5, 7, 8, 9, 11, 12]));
  const m = pick(band(level, [2, 3, 5], [4, 6, 7, 8], [8, 9, 11, 12, 15]));
  const answer = f(a, b);
  return withSay({
    idPart: `simplest.${a * m}.${b * m}`, type: 'choice', prompt: `Write ${f(a * m, b * m)} in its simplest form.`,
    choices: choices(answer, () => pick([f(a, b + 1), f(a + 1, b), f(Math.max(1, a - 1), b), f(b - a, b), f(a + 1, b + 1), f(a, b * 2)])), answer,
    hint: 'Find the biggest number that divides into both the top and the bottom.',
    explanation: `Divide the top and bottom by ${m}: ${f(a * m, b * m)} = ${answer}.`,
  });
}

function compareFractions(level) {
  const pool = band(level, [2, 4, 8], [2, 3, 4, 5, 6, 8, 10, 12], [3, 4, 5, 6, 7, 8, 9, 10, 12]);
  const list = [];
  const values = new Set();
  while (list.length < 4) {
    const d = pick(pool);
    const top = level >= 7 && Math.random() < 0.3 ? d + rand(1, d - 1) : rand(1, d - 1);
    const text = mixedText(top, d);
    const v = (top / d).toFixed(5);
    if (!values.has(v)) { values.add(v); list.push({ text, value: top / d, d }); }
  }
  const sorted = [...list].sort((x, y) => x.value - y.value);
  const want = pick(['smallest', 'largest']);
  const answer = (want === 'smallest' ? sorted[0] : sorted[3]).text;
  return withSay({
    idPart: `compare.${want}.${list.map((x) => x.text.replace(/[ /]/g, '-')).join('.')}`, type: 'choice',
    prompt: `Which is the ${want}?`, say: `Which of these is the ${want}?`, choices: list.map((x) => x.text), answer,
    hint: 'Change them so they all have the same bottom number, then compare the tops.',
    explanation: `From smallest to largest: ${sorted.map((x) => x.text).join(', ')}.`,
  });
}

function addSubtract(level) {
  const pairs = band(level, [[2, 4], [3, 6], [4, 8]], [[2, 3], [3, 4], [2, 5], [4, 5], [3, 5], [4, 6]], [[6, 8], [3, 8], [5, 6], [4, 7], [9, 12], [5, 8]]);
  const [d1, d2] = shuffle([...pick(pairs)]);
  let a = rand(1, d1 - 1);
  let b = rand(1, d2 - 1);
  const add = Math.random() < 0.55;
  const low = (d1 * d2) / gcd(d1, d2);
  // Mixed numbers appear from the expected level upwards.
  const whole = level >= 5 && Math.random() < 0.35 ? rand(1, 3) : 0;
  if (!add && !whole && a / d1 < b / d2) return addSubtract(level);
  if (!add && !whole && a * d2 === b * d1) return addSubtract(level);
  const left = (whole * d1 + a) * (low / d1);
  const right = b * (low / d2);
  const top = add ? left + right : left - right;
  if (top <= 0) return addSubtract(level);
  const first = whole ? `${whole} ${f(a, d1)}` : f(a, d1);
  const answer = simplest(top, low);
  return withSay({
    idPart: `${add ? 'add' : 'sub'}.${whole}.${a}.${d1}.${b}.${d2}`, type: 'choice',
    prompt: `${first} ${add ? '+' : '-'} ${f(b, d2)} = ?`,
    say: sayFractions(`${first.replace(' ', ' and ')} ${add ? 'add' : 'take away'} ${f(b, d2)}`),
    choices: choices(answer, () => pick([mixedText(whole * (d1 + d2) + (add ? a + b : Math.abs(a - b) || 1), d1 + d2), simplest(top + 1, low), simplest(Math.max(1, top - 1), low), simplest(top + low, low), simplest(top, low * 2)])),
    answer,
    hint: `Change both fractions so the bottom number is ${low}.`,
    explanation: `Using ${low} on the bottom: ${f(left, low)} ${add ? '+' : '-'} ${f(right, low)} = ${f(top, low)}${answer !== f(top, low) ? `, which is ${answer}` : ''}.`,
  });
}

function multiply(level) {
  const [a, b] = properFraction(band(level, [2, 3, 4], [2, 3, 4, 5, 6], [4, 5, 6, 7, 8, 9]));
  const [c, d] = properFraction(band(level, [2, 3, 4], [2, 3, 4, 5, 6], [4, 5, 6, 7, 8, 9]));
  const answer = simplest(a * c, b * d);
  return withSay({
    idPart: `times.${a}.${b}.${c}.${d}`, type: 'choice', prompt: `${f(a, b)} × ${f(c, d)} = ?`,
    say: sayFractions(`${f(a, b)} times ${f(c, d)}`),
    choices: choices(answer, () => pick([simplest(a + c, b + d), simplest(a * d, b * c), simplest(a * c, b + d), simplest(a * c + 1, b * d), simplest(a * c, b * d + 1)])), answer,
    hint: 'Multiply the top numbers, multiply the bottom numbers, then simplify.',
    explanation: `${a} × ${c} = ${a * c} and ${b} × ${d} = ${b * d}, so ${f(a * c, b * d)}${answer !== f(a * c, b * d) ? ` = ${answer}` : ''}.`,
  });
}

function divide(level) {
  const [a, b] = properFraction(band(level, [2, 3, 4], [2, 3, 4, 5, 6], [4, 5, 7, 8, 9]));
  const k = rand(2, band(level, 3, 5, 8));
  const answer = simplest(a, b * k);
  return withSay({
    idPart: `share.${a}.${b}.${k}`, type: 'choice', prompt: `${f(a, b)} ÷ ${k} = ?`,
    say: sayFractions(`${f(a, b)} divided by ${k}`),
    choices: choices(answer, () => pick([simplest(a * k, b), simplest(a, b + k), simplest(a, b * (k + 1)), simplest(a + 1, b * k), simplest(1, b * k + 1)])), answer,
    hint: `Sharing into ${k} parts makes each piece ${k} times smaller, so multiply the bottom number by ${k}.`,
    explanation: `${f(a, b)} ÷ ${k} = ${f(a, b * k)}${answer !== f(a, b * k) ? ` = ${answer}` : ''}.`,
  });
}

function decimalPowers(level) {
  const p = pick(band(level, [10], [10, 100, 1000], [100, 1000]));
  const div = Math.random() < 0.5;
  // Keep every answer to three decimal places or fewer.
  const places = div ? Math.max(0, 3 - String(p).length + 1) : band(level, 1, 2, 3);
  const x = tidy(rand(11, band(level, 99, 999, 9999)) / 10 ** places);
  const answer = tidy(div ? x / p : x * p);
  const moves = String(p).length - 1;
  return {
    idPart: `${div ? 'div' : 'mul'}.${x}.${p}`, type: 'number', decimals: true,
    prompt: `${n(x)} ${div ? '÷' : '×'} ${n(p)} = ?`, answer,
    hint: `${div ? 'Dividing' : 'Multiplying'} by ${n(p)} moves every digit ${moves} place${moves > 1 ? 's' : ''} to the ${div ? 'right' : 'left'}.`,
    explanation: `${n(x)} ${div ? '÷' : '×'} ${n(p)} = ${n(answer)}.`,
  };
}

function decimalCalc(level) {
  const kind = pick(['mul', 'div', 'addsub']);
  if (kind === 'mul') {
    const places = level >= 7 ? 2 : 1;
    const x = tidy(rand(12, band(level, 49, 99, 999)) / 10 ** places);
    const k = rand(2, band(level, 5, 9, 12));
    const answer = tidy(x * k);
    return {
      idPart: `mul.${x}.${k}`, type: 'number', decimals: true, prompt: `${n(x)} × ${k} = ?`, answer,
      hint: 'Multiply as if there were no decimal point, then put it back in.',
      explanation: `${Math.round(x * 10 ** places)} × ${k} = ${n(Math.round(x * 10 ** places) * k)}, so ${n(x)} × ${k} = ${n(answer)}.`,
    };
  }
  if (kind === 'div') {
    const k = rand(2, band(level, 5, 9, 12));
    const answer = tidy(rand(12, band(level, 49, 99, 199)) / (level >= 7 ? 100 : 10));
    const x = tidy(answer * k);
    return {
      idPart: `div.${x}.${k}`, type: 'number', decimals: true, prompt: `${n(x)} ÷ ${k} = ?`, answer,
      hint: 'Use short division and keep the decimal point in line.',
      explanation: `${n(answer)} × ${k} = ${n(x)}, so ${n(x)} ÷ ${k} = ${n(answer)}.`,
    };
  }
  const add = Math.random() < 0.5;
  let a = tidy(rand(105, 9999) / pick([10, 100]));
  let b = tidy(rand(105, 9999) / (level <= 3.5 ? 10 : 1000));
  if (!add && b > a) [a, b] = [b, a];
  const answer = tidy(add ? a + b : a - b);
  return {
    idPart: `${add ? 'add' : 'sub'}.${a}.${b}`, type: 'number', decimals: true,
    prompt: `${n(a)} ${add ? '+' : '-'} ${n(b)} = ?`, answer,
    hint: 'Line up the decimal points and fill any gaps with zeros.',
    explanation: `${n(a)} ${add ? '+' : '-'} ${n(b)} = ${n(answer)}.`,
  };
}

const LINKS = {
  easy: [[1, 2], [1, 4], [3, 4], [1, 10], [3, 10], [7, 10]],
  middle: [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [3, 10], [9, 10], [1, 20], [7, 20], [1, 25], [9, 50]],
  hard: [[3, 8], [1, 8], [5, 8], [7, 8], [3, 20], [11, 20], [7, 25], [13, 50], [1, 100], [7, 100], [6, 5]],
};
const simplestOnly = (a, b) => `${a / gcd(a, b)}/${b / gcd(a, b)}`;

function linkForms(level) {
  const [a, b] = pick(band(level, LINKS.easy, LINKS.middle, LINKS.hard));
  const value = tidy(a / b);
  const percent = tidy((a / b) * 100);
  const kind = pick(['toPercent', 'toDecimal', 'percentToFraction']);
  if (kind === 'toPercent') {
    return withSay({
      idPart: `percent.${a}.${b}`, type: 'number', decimals: true, prompt: `Write ${f(a, b)} as a percentage.`, answer: percent, answerText: `${percent}%`,
      hint: 'Percent means out of 100. Change the fraction to hundredths.',
      explanation: `${a} ÷ ${b} = ${value}, and ${value} × 100 = ${percent}, so it is ${percent}%.`,
    });
  }
  if (kind === 'toDecimal') {
    return withSay({
      idPart: `decimal.${a}.${b}`, type: 'number', decimals: true, prompt: `Write ${f(a, b)} as a decimal.`, answer: value,
      hint: `A fraction means divide: work out ${a} ÷ ${b}.`,
      explanation: `${a} ÷ ${b} = ${value}.`,
    });
  }
  const answer = simplestOnly(a, b);
  return withSay({
    idPart: `fraction.${percent}`, type: 'choice', prompt: `Which fraction is the same as ${percent}%?`,
    say: `Which fraction is the same as ${percent} percent?`,
    choices: choices(answer, () => { const [c, d] = pick([...LINKS.easy, ...LINKS.middle, ...LINKS.hard]); return simplestOnly(c, d); }), answer,
    hint: 'Write the percentage over 100, then simplify.',
    explanation: `${percent}% = ${percent}/100 = ${answer}.`,
  });
}

function percentAmounts(level) {
  const p = pick(band(level, [10, 25, 50], [5, 10, 15, 20, 30, 35, 60, 75], [1, 2, 12, 17, 45, 65, 85, 95]));
  const whole = pick(band(level, [20, 40, 60, 80, 200], [40, 60, 120, 160, 240, 300, 420], [200, 300, 400, 600, 800, 1200]));
  const part = tidy((whole * p) / 100);
  const how = `10% of ${n(whole)} is ${n(whole / 10)} and 1% is ${n(whole / 100)}. Build ${p}% from those: ${n(part)}.`;
  const kind = level >= 4 ? pick(['of', 'sale', 'rise']) : 'of';
  if (kind === 'of') {
    return {
      idPart: `of.${p}.${whole}`, type: 'number', decimals: true, prompt: `What is ${p}% of ${n(whole)}?`, say: `What is ${p} percent of ${whole}?`, answer: part,
      hint: 'Find 10% or 1% first.', explanation: how,
    };
  }
  const sale = kind === 'sale';
  const answer = tidy(sale ? whole - part : whole + part);
  const money = (x) => (Number.isInteger(x) ? `£${n(x)}` : `£${x.toFixed(2)}`);
  return {
    idPart: `${kind}.${p}.${whole}`, type: 'number', decimals: true,
    prompt: sale ? `A bike costs £${n(whole)}. In a sale it has ${p}% off. What is the sale price in pounds?` : `A ticket costs £${n(whole)}. The price goes up by ${p}%. What is the new price in pounds?`,
    answer, answerText: money(answer),
    hint: `Find ${p}% of £${n(whole)}, then ${sale ? 'take it away' : 'add it on'}.`,
    explanation: `${p}% of £${n(whole)} is ${money(part)}. ${money(whole)} ${sale ? '-' : '+'} ${money(part)} = ${money(answer)}.`,
  };
}

export const FRACTION_Y6_TOPICS = [
  { key: 'y6.simplify', year: 6, area: 'fractions', name: 'Simplifying fractions', make: simplify },
  { key: 'y6.fraction_compare', year: 6, area: 'fractions', name: 'Comparing fractions', make: compareFractions },
  { key: 'y6.fraction_add', year: 6, area: 'fractions', name: 'Adding and taking away fractions', make: addSubtract },
  { key: 'y6.fraction_times', year: 6, area: 'fractions', name: 'Multiplying fractions', make: multiply },
  { key: 'y6.fraction_divide', year: 6, area: 'fractions', name: 'Dividing fractions', make: divide },
  { key: 'y6.decimal_powers', year: 6, area: 'fractions', name: 'Decimals times and divide by 10, 100, 1,000', make: decimalPowers },
  { key: 'y6.decimal_calc', year: 6, area: 'fractions', name: 'Decimal calculations', make: decimalCalc },
  { key: 'y6.fdp', year: 6, area: 'fractions', name: 'Fractions, decimals and percentages', make: linkForms },
  { key: 'y6.percentages', year: 6, area: 'fractions', name: 'Percentages of amounts', make: percentAmounts },
];
