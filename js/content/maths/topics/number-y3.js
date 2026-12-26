// Maths topics, Year 3: Number and place value, Adding and taking away.
// make(level) works as in number-y2.js: level 1 is easiest, 10 is hardest, and about level 5 is the
// standard expected by the end of Year 3 (lessons use level 5). Numbers go up to 1,000.
import { rand, pick, shuffle, band, choices, n, digitAt } from './helpers.js';
import { words } from './number-y6.js';

// A 3-digit number with no zero digits, so every column matters.
const threeDigit = (low = 111, high = 999) => { let x; do { x = rand(low, high); } while (String(x).includes('0')); return x; };
const many = (x, one) => `${x} ${one}${x === 1 ? '' : 's'}`;
const PLACES = { 100: 'hundreds', 10: 'tens', 1: 'ones' };

// ---------- Number and place value ----------

function placeValue(level) {
  const x = level <= 3.5 ? threeDigit(111, 499) : threeDigit();
  const [h, t, o] = [digitAt(x, 100), digitAt(x, 10), digitAt(x, 1)];
  const kind = pick(level <= 3.5 ? ['make', 'digit'] : ['make', 'digit', 'worth', 'part']);
  const hint = 'The three digits are hundreds, tens and ones, in that order.';
  const explanation = `${x} is ${many(h, 'hundred')}, ${many(t, 'ten')} and ${many(o, 'one')}.`;
  if (kind === 'make') return { idPart: `make.${x}`, type: 'number', prompt: `What number is ${many(h, 'hundred')}, ${many(t, 'ten')} and ${many(o, 'one')}?`, answer: x, hint: 'Write the hundreds first, then the tens, then the ones.', explanation };
  if (kind === 'digit') {
    const place = pick([100, 10, 1]);
    return { idPart: `digit.${place}.${x}`, type: 'number', prompt: `${x} has how many ${PLACES[place]}?`, answer: digitAt(x, place), hint, explanation };
  }
  if (kind === 'part') {
    const place = pick([100, 10, 1]);
    const value = digitAt(x, place) * place;
    const shown = [h * 100, t * 10, o].map((v, i) => ([100, 10, 1][i] === place ? '?' : v));
    return { idPart: `part.${place}.${x}`, type: 'number', prompt: `${x} = ${shown.join(' + ')}`, say: `${x} is the same as ${shown.map((v) => (v === '?' ? 'what' : v)).join(' add ')}. What is the missing number?`, answer: value, hint: 'Split the number into hundreds, tens and ones.', explanation: `${x} = ${h * 100} + ${t * 10} + ${o}.` };
  }
  // The digit asked about must appear only once, or it is not clear which one is meant.
  const place = pick([100, 10, 1]);
  const d = digitAt(x, place);
  if ([h, t, o].filter((v) => v === d).length > 1) return placeValue(level);
  return {
    idPart: `worth.${place}.${x}`, type: 'choice', prompt: `In ${x}, what is the ${d} worth?`,
    choices: choices(d * place, () => pick([d, d * 10, d * 100])), answer: String(d * place), hint: 'Is it in the hundreds, the tens or the ones?', explanation,
  };
}

function numberWords(level) {
  const x = level <= 3.5 ? rand(101, 399) : rand(101, 999);
  const text = words(x);
  // Numbers that are easy to mix up: digits swapped, or a zero in the wrong place.
  const near = () => {
    const [h, t, o] = [digitAt(x, 100), digitAt(x, 10), digitAt(x, 1)];
    const w = pick([h * 100 + o * 10 + t, t * 100 + h * 10 + o, h * 100 + t, h * 100 + o * 10, x + 10, x - 10, x + 100, x - 100]);
    return w >= 100 && w <= 999 ? w : NaN;
  };
  const hint = 'Listen for the hundreds first, then the tens and ones.';
  const explanation = `${x} is ${text}.`;
  const kind = pick(['figures', 'figures', 'word', 'pick']);
  if (kind === 'figures') return { idPart: `figures.${x}`, type: 'number', prompt: `Write the number ${text}.`, answer: x, hint, explanation };
  if (kind === 'word') {
    return {
      idPart: `word.${x}`, type: 'choice', readChoices: false, prompt: `Which words are ${x}?`,
      choices: choices(text, () => { const w = near(); return Number.isNaN(w) ? text : words(w); }), answer: text, hint, explanation,
    };
  }
  return { idPart: `pick.${x}`, type: 'choice', readChoices: false, prompt: `Which number is ${text}?`, choices: choices(x, near), answer: String(x), hint, explanation };
}

function comparing(level) {
  // Numbers built from the same digits, so the hundreds, tens and ones all have to be read.
  const a = threeDigit();
  const [h, t, o] = String(a).split('');
  const set = new Set([a, Number(`${h}${o}${t}`), Number(`${t}${h}${o}`), Number(`${o}${t}${h}`)]);
  while (set.size < 4) set.add(threeDigit());
  const list = shuffle([...set]);
  const sorted = [...list].sort((p, q) => p - q);
  const kind = pick(level <= 3.5 ? ['big', 'small'] : ['big', 'small', 'order', 'sign']);
  const hint = 'Look at the hundreds first, then the tens, then the ones.';
  if (kind === 'sign') {
    const [p, q] = [list[0], list[1]];
    const answer = p > q ? '>' : '<';
    return { idPart: `sign.${p}.${q}`, type: 'choice', prompt: `${p} ? ${q}`, say: `Which sign goes between ${p} and ${q}?`, choices: ['<', '>', '='], answer, hint: 'The open end of the sign faces the bigger number.', explanation: `${p} ${answer} ${q}.` };
  }
  if (kind === 'order') {
    const three = shuffle(list.slice(0, 3));
    const right = [...three].sort((p, q) => p - q).join(', ');
    return { idPart: `order.${three.join('.')}`, type: 'choice', prompt: 'Which goes from smallest to biggest?', choices: choices(right, () => shuffle(three).join(', '), 3), answer: right, hint, explanation: `From smallest to biggest: ${right}.` };
  }
  const answer = String(kind === 'big' ? sorted[3] : sorted[0]);
  return { idPart: `${kind}.${list.join('.')}`, type: 'choice', prompt: `Which number is the ${kind === 'big' ? 'biggest' : 'smallest'}?`, choices: list.map(String), answer, hint, explanation: `In order: ${sorted.join(', ')}.` };
}

function moreLess(level) {
  const step = pick([10, 100]);
  const more = Math.random() < 0.5;
  let x;
  // From the middle level the hundreds may change when adding or taking 10 (395 and 10 more).
  do { x = level <= 3.5 ? rand(111, 888) : rand(100, 989); }
  while ((more ? x + step > 999 : x - step < 0) || (level <= 3.5 && step === 10 && (more ? digitAt(x, 10) === 9 : digitAt(x, 10) === 0)));
  const answer = more ? x + step : x - step;
  const word = more ? 'more' : 'less';
  return { idPart: `${word}${step}.${x}`, type: 'number', prompt: `What is ${step} ${word} than ${x}?`, answer, hint: step === 10 ? 'Count one ten on or back. The ones stay the same.' : 'The hundreds change. The tens and ones stay the same.', explanation: `${step} ${word} than ${x} is ${answer}.` };
}

function counting(level) {
  const step = pick(band(level, [4, 50], [4, 8, 50, 100], [4, 8, 50, 100]));
  const start = rand(0, step === 100 ? 5 : step === 50 ? 12 : 8) * step;
  const back = level >= 4 && Math.random() < 0.3;
  const row = [0, 1, 2, 3, 4].map((i) => start + i * step);
  if (back) row.reverse();
  const hidden = level <= 3.5 ? 4 : pick([4, 4, 2, 3]);
  return {
    idPart: `step${step}.${back ? 'back' : 'on'}.${start}.${hidden}`, type: 'number',
    prompt: row.map((x, i) => (i === hidden ? '?' : x)).join(', '),
    say: `Count ${back ? 'back ' : ''}in ${step}s. ${row.map((x, i) => (i === hidden ? 'what' : x)).join(', ')}. What is the missing number?`,
    answer: row[hidden], hint: `The numbers go ${back ? 'down' : 'up'} by ${step} each time.`, explanation: `Counting ${back ? 'back ' : ''}in ${step}s: ${row.join(', ')}.`,
  };
}

// ---------- Adding and taking away ----------

const sum = (idPart, a, op, b, hint, explanation) => ({ idPart, type: 'number', prompt: `${n(a)} ${op} ${n(b)} = ?`, answer: op === '+' ? a + b : a - b, hint, explanation });

// A 3-digit number add or take away some ones, in your head.
function mentalOnes(level) {
  const add = Math.random() < 0.5;
  const cross = level > 6.5 || (level > 3.5 && Math.random() < 0.5);
  let a; let b;
  do { a = rand(101, 989); b = rand(2, 9); } while ((add ? digitAt(a, 1) + b >= 10 : digitAt(a, 1) < b) !== cross);
  const answer = add ? a + b : a - b;
  return sum(`${add ? 'add' : 'sub'}.${a}.${b}`, a, add ? '+' : '-', b, cross ? 'Go to the next ten first, then do the rest.' : 'Only the ones change.', `${a} ${add ? '+' : '-'} ${b} = ${answer}.`);
}

// A 3-digit number add or take away tens or hundreds, in your head.
function mentalTens(level) {
  const add = Math.random() < 0.5;
  const size = pick([10, 100]);
  const cross = size === 10 && level > 3.5 && Math.random() < 0.5;
  let a; let k;
  do { a = rand(101, 949); k = rand(2, 8); }
  while (add ? (a + k * size > 999 || (size === 10 && (digitAt(a, 10) + k >= 10) !== cross))
    : (a - k * size < 1 || (size === 10 && (digitAt(a, 10) < k) !== cross)));
  const b = k * size;
  const answer = add ? a + b : a - b;
  return sum(`${add ? 'add' : 'sub'}.${a}.${b}`, a, add ? '+' : '-', b, size === 10 ? `Think of ${k} tens.` : `Think of ${k} hundreds. The tens and ones stay the same.`, `${a} ${add ? '+' : '-'} ${b} = ${answer}.`);
}

// Written adding and taking away with up to 3 digits. Easy ones need no carrying or exchanging.
function written(op) {
  return (level) => {
    let a; let b; let crosses;
    do {
      a = rand(112, 888);
      b = level <= 3.5 || Math.random() < 0.35 ? rand(12, 99) : rand(112, 888);
      if (op === '-' && b > a) [a, b] = [b, a];
      crosses = op === '+' ? (digitAt(a, 1) + digitAt(b, 1) >= 10 || digitAt(a, 10) + digitAt(b, 10) >= 10) : (digitAt(a, 1) < digitAt(b, 1) || digitAt(a, 10) < digitAt(b, 10));
    } while ((op === '+' && a + b > 999) || (op === '-' && a === b) || crosses !== (level > 3.5));
    const answer = op === '+' ? a + b : a - b;
    return sum(`${op === '+' ? 'add' : 'sub'}.${a}.${b}`, a, op, b,
      op === '+' ? 'Line up the columns. Add the ones first and carry when you get 10 or more.' : 'Line up the columns. Start with the ones and exchange from the next column when you need to.',
      `${a} ${op} ${b} = ${answer}. Check: ${op === '+' ? `${answer} - ${b} = ${a}` : `${answer} + ${b} = ${a}`}.`);
  };
}

function missing(level) {
  const top = band(level, 100, 500, 999);
  let total; let a;
  do { total = rand(Math.round(top / 2), top); a = rand(11, total - 11); if (level <= 3.5) { total = Math.round(total / 10) * 10; a = Math.round(a / 10) * 10; } } while (a < 10 || total - a < 10);
  const b = total - a;
  const kind = pick(['add', 'from', 'start']);
  if (kind === 'from') return { idPart: `from.${total}.${a}`, type: 'number', prompt: `${total} - ? = ${b}`, say: `${total} take away what leaves ${b}?`, answer: a, hint: `Take ${b} away from ${total}.`, explanation: `${total} - ${a} = ${b}.` };
  if (kind === 'start') return { idPart: `start.${total}.${a}`, type: 'number', prompt: `? - ${a} = ${b}`, say: `What number take away ${a} leaves ${b}?`, answer: total, hint: `Do the opposite: add ${a} and ${b}.`, explanation: `${b} + ${a} = ${total}, so ${total} - ${a} = ${b}.` };
  return { idPart: `add.${total}.${a}`, type: 'number', prompt: `${a} + ? = ${total}`, say: `${a} add what makes ${total}?`, answer: b, hint: `Do the opposite: ${total} take away ${a}.`, explanation: `${total} - ${a} = ${b}, so ${a} + ${b} = ${total}.` };
}

// Rounding to estimate an answer, and using the opposite sum to check one.
function estimate(level) {
  const to = level <= 3.5 ? 100 : pick([10, 100]);
  let a; let b;
  do { a = rand(112, 689); b = rand(112, 489); } while (a % 10 === 5 || b % 10 === 5 || a % 100 === 50 || b % 100 === 50 || a <= b || a === 2 * b);
  if (level > 3.5 && Math.random() < 0.4) {
    const add = Math.random() < 0.5;
    const c = add ? a + b : a - b;
    const answer = add ? `${c} - ${b}` : `${c} + ${b}`;
    return {
      idPart: `check.${add ? 'add' : 'sub'}.${a}.${b}`, type: 'choice', prompt: `Which sum checks ${a} ${add ? '+' : '-'} ${b} = ${c}?`,
      choices: shuffle([answer, add ? `${c} + ${b}` : `${c} - ${b}`, add ? `${a} - ${b}` : `${a} + ${b}`, add ? `${b} - ${a}` : `${b} - ${c}`]), answer,
      hint: 'Do the opposite to get back to where you started.', explanation: `${answer} = ${a}, so the sum is right.`,
    };
  }
  const add = Math.random() < 0.6;
  const round = (x) => Math.round(x / to) * to;
  const answer = add ? round(a) + round(b) : round(a) - round(b);
  return {
    idPart: `est.${add ? 'add' : 'sub'}.${to}.${a}.${b}`, type: 'choice', prompt: `Round to the nearest ${to}. About what is ${a} ${add ? '+' : '-'} ${b}?`,
    choices: choices(answer, () => Math.max(0, answer + pick([-3, -2, -1, 1, 2, 3]) * to)), answer: String(answer),
    hint: `Round each number to the nearest ${to} first.`, explanation: `${a} is about ${round(a)} and ${b} is about ${round(b)}. ${round(a)} ${add ? '+' : '-'} ${round(b)} = ${answer}.`,
  };
}

// ---------- The topic list ----------

export const NUMBER_Y3_TOPICS = [
  { key: 'y3.place', year: 3, area: 'number', name: 'Hundreds, tens and ones', make: placeValue },
  { key: 'y3.words', year: 3, area: 'number', name: 'Numbers to 1,000 in words', make: numberWords },
  { key: 'y3.comparing', year: 3, area: 'number', name: 'Comparing numbers', make: comparing },
  { key: 'y3.more_less', year: 3, area: 'number', name: '10 and 100 more or less', make: moreLess },
  { key: 'y3.steps', year: 3, area: 'number', name: 'Counting in 4s, 8s, 50s and 100s', make: counting },
  { key: 'y3.mental_ones', year: 3, area: 'addsub', name: 'Ones in your head', make: mentalOnes },
  { key: 'y3.mental_tens', year: 3, area: 'addsub', name: 'Tens and hundreds in your head', make: mentalTens },
  { key: 'y3.add', year: 3, area: 'addsub', name: 'Adding 3-digit numbers', make: written('+') },
  { key: 'y3.sub', year: 3, area: 'addsub', name: 'Taking away 3-digit numbers', make: written('-') },
  { key: 'y3.missing', year: 3, area: 'addsub', name: 'Missing numbers', make: missing },
  { key: 'y3.estimate', year: 3, area: 'addsub', name: 'Estimating and checking', make: estimate },
];
