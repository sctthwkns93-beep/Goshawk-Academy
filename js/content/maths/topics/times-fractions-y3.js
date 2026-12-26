// Maths topics, Year 3: Times and dividing, Fractions. make(level) works as in number-y3.js.
// New tables are 3, 4 and 8. Fractions stay within one whole (Year 3 curriculum).
import { rand, pick, shuffle, band, choices as plainChoices, sayFractions, fracValue } from './helpers.js';
import { fractionBar, fractionCircle, dotGroups } from '../pictures.js';

// ---------- Times and dividing ----------

const COUNT_HINT = { 3: 'Count in 3s: 3, 6, 9, 12.', 4: 'Double it, then double it again.', 8: 'Double it, double it, then double it once more.' };

function table(t) {
  return (level) => {
    const k = rand(1, band(level, 6, 12, 12));
    const total = k * t;
    const kind = pick(level <= 3.5 ? ['times', 'turn'] : ['times', 'times', 'turn', 'missing', 'divide']);
    const explanation = `${k} × ${t} = ${total}.`;
    const hint = COUNT_HINT[t];
    if (kind === 'turn') return { idPart: `turn.${k}`, type: 'number', prompt: `${t} × ${k} = ?`, answer: total, hint, explanation: `${t} × ${k} is the same as ${explanation}` };
    if (kind === 'missing') return { idPart: `missing.${k}`, type: 'number', prompt: `? × ${t} = ${total}`, say: `What times ${t} makes ${total}?`, answer: k, hint: `Count in ${t}s until you get to ${total}. How many did you count?`, explanation };
    if (kind === 'divide') return { idPart: `divide.${k}`, type: 'number', prompt: `${total} ÷ ${t} = ?`, answer: k, hint: `How many ${t}s make ${total}?`, explanation: `${k} × ${t} = ${total}, so ${total} ÷ ${t} = ${k}.` };
    return { idPart: `times.${k}`, type: 'number', prompt: `${k} × ${t} = ?`, answer: total, hint, explanation };
  };
}

const THINGS = ['sweets', 'grapes', 'cards', 'pencils', 'marbles', 'stickers'];

function divideBy(level) {
  const d = pick([3, 4, 8]);
  const k = rand(2, band(level, 6, 12, 12));
  const total = d * k;
  const kind = pick(level <= 3.5 ? ['sum'] : ['sum', 'sum', 'share', 'groups']);
  const hint = `Think of the ${d} times table. What times ${d} makes ${total}?`;
  const explanation = `${k} × ${d} = ${total}, so ${total} ÷ ${d} = ${k}.`;
  const thing = pick(THINGS);
  if (kind === 'share') return { idPart: `share.${total}.${d}`, type: 'number', prompt: `${total} ${thing} are shared between ${d} children. How many each?`, answer: k, hint, explanation };
  if (kind === 'groups') return { idPart: `bags.${total}.${d}`, type: 'number', prompt: `${total} ${thing} go into bags of ${d}. How many bags?`, answer: k, hint, explanation };
  return { idPart: `sum.${total}.${d}`, type: 'number', prompt: `${total} ÷ ${d} = ?`, answer: k, hint, explanation };
}

function multiply(level) {
  const b = pick(band(level, [2, 3], [2, 3, 4, 5], [3, 4, 5, 8]));
  let a;
  // Easy ones need no carrying.
  do { a = rand(12, band(level, 33, 48, 96)); } while (a % 10 === 0 || (level <= 3.5 && (a % 10) * b >= 10));
  const tens = a - (a % 10);
  const ones = a % 10;
  return {
    idPart: `mul.${a}.${b}`, type: 'number', prompt: `${a} × ${b} = ?`, answer: a * b,
    hint: `Split ${a} into ${tens} and ${ones}. Times each by ${b}, then add.`,
    explanation: `${tens} × ${b} = ${tens * b} and ${ones} × ${b} = ${ones * b}. ${tens * b} + ${ones * b} = ${a * b}.`,
  };
}

function divideTwoDigits(level) {
  const d = pick(band(level, [2, 3], [2, 3, 4], [3, 4, 8]));
  let q; let x;
  // No remainders. At the easiest level both digits divide on their own (69 ÷ 3).
  do { q = rand(11, Math.floor(99 / d)); x = q * d; } while (level <= 3.5 && (Math.floor(x / 10) % d || (x % 10) % d));
  const tens = 10 * d;
  return {
    idPart: `div.${x}.${d}`, type: 'number', prompt: `${x} ÷ ${d} = ?`, answer: q,
    hint: `Take out ${tens} first. That is 10 lots of ${d}. Then see how many ${d}s are left.`,
    explanation: `10 × ${d} = ${tens}, and ${x - tens} ÷ ${d} = ${q - 10}. So ${x} ÷ ${d} = 10 + ${q - 10} = ${q}.`,
  };
}

function scaling(level) {
  const kind = pick(level <= 3.5 ? ['times', 'picture'] : ['times', 'share', 'outfits', 'each', 'picture']);
  const k = pick([2, 3, 4, 5, 8]);
  const a = rand(2, band(level, 6, 9, 12));
  if (kind === 'picture') {
    const groups = rand(2, 5);
    const each = pick([3, 4]);
    return { idPart: `picture.${groups}.${each}`, type: 'number', picture: dotGroups(groups, each), prompt: 'Another picture has twice as many dots as this one. How many dots does it have?', answer: groups * each * 2, hint: 'Count the dots in this picture first. Then double it.', explanation: `This picture has ${groups} × ${each} = ${groups * each} dots, so twice as many is ${groups * each * 2}.` };
  }
  if (kind === 'share') {
    return { idPart: `smaller.${a}.${k}`, type: 'number', prompt: `A tree is ${a * k} m tall. A bush is ${k} times shorter. How tall is the bush, in metres?`, answer: a, hint: `${k} times shorter means divide by ${k}.`, explanation: `${a * k} ÷ ${k} = ${a}, so the bush is ${a} m tall.` };
  }
  if (kind === 'outfits') {
    const hats = rand(2, 4);
    const coats = rand(2, 5);
    return { idPart: `outfits.${hats}.${coats}`, type: 'number', prompt: `You have ${hats} hats and ${coats} coats. How many different ways can you wear one hat and one coat?`, answer: hats * coats, hint: `Each hat can go with all ${coats} coats.`, explanation: `${hats} × ${coats} = ${hats * coats}.` };
  }
  if (kind === 'each') {
    const n = rand(3, 9);
    const legs = pick([['dog', 'legs', 4], ['spider', 'legs', 8], ['tricycle', 'wheels', 3]]);
    return { idPart: `each.${legs[0]}.${n}`, type: 'number', prompt: `One ${legs[0]} has ${legs[2]} ${legs[1]}. How many ${legs[1]} do ${n} ${legs[0]}s have?`, answer: n * legs[2], hint: `Count in ${legs[2]}s, ${n} times.`, explanation: `${n} × ${legs[2]} = ${n * legs[2]}.` };
  }
  return { idPart: `times.${a}.${k}`, type: 'number', prompt: `A ribbon is ${a} cm long. Another is ${k} times as long. How long is it, in cm?`, answer: a * k, hint: `${k} times as long means ${a} × ${k}.`, explanation: `${a} × ${k} = ${a * k}, so it is ${a * k} cm long.` };
}

// ---------- Fractions ----------

// Two fractions that are equal (1/2 and 2/4) are never both offered.
const choices = (answer, wrong, count = 4) => plainChoices(answer, wrong, count, fracValue);
const spoken = (q) => ({ ...q, say: sayFractions(q.say || q.prompt) });
const f = (a, b) => `${a}/${b}`;
const anyFraction = () => { const d = pick([3, 4, 5, 6, 8, 10]); return f(rand(1, d - 1), d); };

function tenths(level) {
  const kind = pick(level <= 3.5 ? ['shaded', 'whole'] : ['shaded', 'count', 'count', 'divide', 'of', 'whole']);
  const k = rand(1, 9);
  if (kind === 'whole') return spoken({ idPart: `whole.${k}`, type: 'number', prompt: `How many more tenths does ${f(k, 10)} need to make 1 whole?`, answer: 10 - k, hint: '10 tenths make a whole.', explanation: `${k} tenths and ${10 - k} tenths make 10 tenths, which is 1 whole.` });
  if (kind === 'shaded') return spoken({ idPart: `shaded.${k}`, type: 'choice', picture: fractionBar(10, k), prompt: 'What fraction is shaded?', say: 'The bar has 10 equal parts. What fraction is shaded?', choices: choices(f(k, 10), () => f(rand(1, 9), 10)), answer: f(k, 10), hint: 'Count the shaded parts out of 10.', explanation: `${k} of the 10 parts are shaded, so it is ${f(k, 10)}.` });
  if (kind === 'count') {
    const start = rand(1, 5);
    const row = [0, 1, 2, 3].map((i) => f(start + i, 10));
    const answer = row[3];
    return spoken({ idPart: `count.${start}`, type: 'choice', prompt: `${row.slice(0, 3).join(', ')}, ?`, say: `Count in tenths. ${row.slice(0, 3).join(', ')}. What comes next?`, choices: choices(answer, () => f(rand(1, 10), 10)), answer, hint: 'Each step is one more tenth.', explanation: `The next one is ${answer}.` });
  }
  if (kind === 'divide') return spoken({ idPart: `divide.${k}`, type: 'choice', prompt: `What is ${k} ÷ 10?`, say: `What is ${k} divided by 10?`, choices: choices(f(k, 10), () => pick([f(10 - k || 1, 10), f(1, k + 1), f(k, 100), f(rand(1, 9), 10)])), answer: f(k, 10), hint: `Cut ${k} into 10 equal parts.`, explanation: `${k} ÷ 10 = ${f(k, 10)}.` });
  const whole = 10 * rand(2, band(level, 5, 9, 12));
  return spoken({ idPart: `of.${k}.${whole}`, type: 'number', prompt: `What is ${f(k, 10)} of ${whole}?`, answer: (whole / 10) * k, hint: `Find 1 tenth first: ${whole} ÷ 10.`, explanation: `${whole} ÷ 10 = ${whole / 10}, then ${whole / 10} × ${k} = ${(whole / 10) * k}.` });
}

function shapes(level) {
  const d = pick(band(level, [2, 3, 4], [3, 4, 5, 6, 8], [5, 6, 8, 10]));
  const k = rand(1, d - 1);
  const circle = Math.random() < 0.4 && d <= 8;
  const picture = circle ? fractionCircle(d, k) : fractionBar(d, k);
  const id = `${k}.${d}.${circle ? 'c' : 'b'}`;
  const rest = level > 3.5 && Math.random() < 0.35;
  const top = rest ? d - k : k;
  const answer = f(top, d);
  return spoken({
    idPart: `${rest ? 'unshaded' : 'shaded'}.${id}`, type: 'choice', picture,
    prompt: rest ? 'What fraction is NOT shaded?' : 'What fraction is shaded?',
    choices: choices(answer, () => pick([f(d - top, d), f(top, d + 1), f(top + 1, d + 1), anyFraction()])), answer,
    hint: `Count all the equal parts, then the parts that are ${rest ? 'not ' : ''}shaded.`,
    explanation: `There are ${d} equal parts and ${top} ${top === 1 ? 'is' : 'are'} ${rest ? 'not ' : ''}shaded, so the answer is ${answer}.`,
  });
}

function amounts(level) {
  const d = pick(band(level, [2, 4], [3, 4, 5, 8], [3, 5, 6, 8]));
  const k = level <= 3.5 ? 1 : rand(1, d - 1);
  const each = rand(2, band(level, 6, 8, 12));
  const whole = d * each;
  const thing = Math.random() < 0.4 ? pick(THINGS) : null;
  return spoken({
    idPart: `of.${k}.${d}.${whole}`, type: 'number', prompt: thing ? `There are ${whole} ${thing}. How many is ${f(k, d)} of them?` : `What is ${f(k, d)} of ${whole}?`, answer: each * k,
    hint: `Share ${whole} into ${d} equal parts.${k > 1 ? ` Then count ${k} of the parts.` : ''}`,
    explanation: `${whole} ÷ ${d} = ${each}${k > 1 ? `, then ${each} × ${k} = ${each * k}` : ''}. So ${f(k, d)} of ${whole} is ${each * k}.`,
  });
}

function equal(level) {
  const [a, b] = pick(band(level, [[1, 2]], [[1, 2], [1, 3], [1, 4]], [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5]]));
  const m = rand(2, b === 2 ? 6 : b === 3 ? 4 : b === 4 ? 3 : 2);
  const big = f(a * m, b * m);
  const up = level <= 3.5 || Math.random() < 0.65;
  const answer = up ? big : f(a, b);
  const shown = up ? f(a, b) : big;
  const value = a / b;
  return spoken({
    idPart: `${up ? 'up' : 'down'}.${a}.${b}.${m}`, type: 'choice', picture: fractionBar(up ? b : b * m, up ? a : a * m),
    prompt: `Which fraction is equal to ${shown}?`,
    choices: choices(answer, () => { let w; do { w = anyFraction(); } while (Math.abs(fracValue(w) - value) < 0.001); return w; }), answer,
    hint: up ? 'Times the top and the bottom by the same number.' : 'Divide the top and the bottom by the same number.',
    explanation: `${f(a, b)} and ${big} are the same amount.`,
  });
}

function compare(level) {
  const unit = Math.random() < 0.5;
  const big = Math.random() < 0.6;
  const word = big ? 'biggest' : 'smallest';
  if (level > 3.5 && Math.random() < 0.3) {
    const d = pick([5, 6, 7, 8, 10]);
    const a = rand(1, d - 1);
    let b; do { b = rand(1, d - 1); } while (b === a);
    const answer = a > b ? '>' : '<';
    return spoken({ idPart: `sign.${a}.${b}.${d}`, type: 'choice', prompt: `${f(a, d)} ? ${f(b, d)}`, say: `Which sign goes between ${f(a, d)} and ${f(b, d)}?`, choices: ['<', '>', '='], answer, hint: 'The open end of the sign faces the bigger fraction.', explanation: `${f(a, d)} ${answer} ${f(b, d)}.` });
  }
  let list; let sorted;
  if (unit) {
    list = shuffle([2, 3, 4, 5, 6, 8, 10]).slice(0, 4).map((d) => f(1, d));
    sorted = [...list].sort((p, q) => fracValue(p) - fracValue(q));
  } else {
    const d = pick([6, 7, 8, 9, 10]);
    list = shuffle([...Array(d - 1).keys()]).slice(0, 4).map((i) => f(i + 1, d));
    sorted = [...list].sort((p, q) => fracValue(p) - fracValue(q));
  }
  const answer = big ? sorted[3] : sorted[0];
  return spoken({
    idPart: `${word}.${list.join('.')}`, type: 'choice', prompt: `Which fraction is the ${word}?`, choices: list, answer,
    hint: unit ? 'More parts means each part is smaller.' : 'The parts are the same size, so compare the top numbers.',
    explanation: `From smallest to biggest: ${sorted.join(', ')}.`,
  });
}

function addSub(level) {
  const d = pick(band(level, [4, 5, 6], [5, 6, 7, 8], [7, 8, 9, 10]));
  const add = Math.random() < 0.55;
  let a; let b;
  if (add) { a = rand(1, d - 1); b = rand(1, d - a); } else { a = rand(2, level > 3.5 && Math.random() < 0.25 ? d : d - 1); b = rand(1, a - 1); }
  const total = add ? a + b : a - b;
  // A whole is written as 1.
  const answer = total === d ? '1' : f(total, d);
  const start = !add && a === d ? '1' : f(a, d);
  return spoken({
    idPart: `${add ? 'add' : 'sub'}.${a}.${b}.${d}`, type: 'choice', prompt: `${start} ${add ? '+' : '-'} ${f(b, d)} = ?`,
    say: `${start} ${add ? 'add' : 'take away'} ${f(b, d)}. What is the answer?`,
    choices: choices(answer, () => pick([f(total, d * 2), f(Math.min(d, total + 1), d), f(Math.max(1, total - 1), d), f(rand(1, d - 1), d)])), answer,
    hint: start === '1' ? `1 whole is ${f(d, d)}. Then take away the top numbers.` : 'The bottom numbers are the same, so just add or take away the top numbers.',
    explanation: `${a} ${add ? '+' : '-'} ${b} = ${total}, so the answer is ${f(total, d)}${answer === '1' ? ', which is 1 whole' : ''}.`,
  });
}

// ---------- The topic list ----------

export const TIMES_FRACTIONS_Y3_TOPICS = [
  { key: 'y3.times3', year: 3, area: 'muldiv', name: '3 times table', make: table(3) },
  { key: 'y3.times4', year: 3, area: 'muldiv', name: '4 times table', make: table(4) },
  { key: 'y3.times8', year: 3, area: 'muldiv', name: '8 times table', make: table(8) },
  { key: 'y3.divide', year: 3, area: 'muldiv', name: 'Dividing by 3, 4 and 8', make: divideBy },
  { key: 'y3.multiply', year: 3, area: 'muldiv', name: 'Multiplying 2-digit numbers', make: multiply },
  { key: 'y3.divide_two', year: 3, area: 'muldiv', name: 'Dividing 2-digit numbers', make: divideTwoDigits },
  { key: 'y3.scaling', year: 3, area: 'muldiv', name: 'Scaling problems', make: scaling },
  { key: 'y3.tenths', year: 3, area: 'fractions', name: 'Tenths', make: tenths },
  { key: 'y3.fraction_shapes', year: 3, area: 'fractions', name: 'Fractions of shapes', make: shapes },
  { key: 'y3.fraction_amounts', year: 3, area: 'fractions', name: 'Fractions of amounts', make: amounts },
  { key: 'y3.fraction_equal', year: 3, area: 'fractions', name: 'Equal fractions', make: equal },
  { key: 'y3.fraction_compare', year: 3, area: 'fractions', name: 'Comparing fractions', make: compare },
  { key: 'y3.fraction_add', year: 3, area: 'fractions', name: 'Adding and taking away fractions', make: addSub },
];
