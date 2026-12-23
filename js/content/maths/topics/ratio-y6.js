// Maths topics, Year 6 only: Ratio and algebra.
// make(level) returns one question; about level 5 is the standard expected by the end of Year 6.
import { rand, pick, n, band, choices as plainChoices, gcd } from './helpers.js';

// Two ratios that mean the same (2:3 and 4:6) are never both offered.
const ratioValue = (t) => { const [a, b] = t.split(':').map(Number); return (a / b).toFixed(5); };
const ratioChoices = (answer, wrong) => plainChoices(answer, wrong, 4, ratioValue);

// Two different whole numbers with no common factor, for a ratio in its simplest form.
function simplePair(top) {
  let a; let b;
  do { a = rand(1, top); b = rand(1, top); } while (a === b || gcd(a, b) !== 1);
  return [a, b];
}

// ---------- Ratio ----------

const THINGS = [['red beads', 'blue beads'], ['cats', 'dogs'], ['apples', 'pears'], ['adults', 'children'], ['roses', 'daisies']];

function ratio(level) {
  const [a, b] = simplePair(band(level, 4, 6, 9));
  const m = rand(2, band(level, 5, 9, 15));
  const [p, q] = pick(THINGS);
  const kind = pick(level <= 3.5 ? ['write', 'every'] : ['write', 'every', 'recipe']);
  if (kind === 'write') {
    const answer = `${a}:${b}`;
    return {
      idPart: `write.${a * m}.${b * m}.${p.replace(/ /g, '-')}`, type: 'choice', prompt: `There are ${a * m} ${p} and ${b * m} ${q}. What is the ratio of ${p} to ${q} in its simplest form?`,
      choices: ratioChoices(answer, () => pick([`${b}:${a}`, `${a}:${a + b}`, `${a + 1}:${b}`, `${a}:${b + 1}`, `${b}:${a + b}`])), answer,
      hint: `Write the ${p} first, then divide both numbers by the biggest number that goes into each.`,
      explanation: `${a * m}:${b * m}. Divide both by ${m} to get ${answer}.`,
    };
  }
  if (kind === 'every') {
    return {
      idPart: `every.${a}.${b}.${m}.${p.replace(/ /g, '-')}`, type: 'number', prompt: `For every ${a} ${a === 1 ? single(p) : p} there ${b === 1 ? 'is' : 'are'} ${b} ${b === 1 ? single(q) : q}. There are ${a * m} ${p}. How many ${q} are there?`,
      answer: b * m, hint: `How many lots of ${a} are in ${a * m}?`,
      explanation: `${a * m} ÷ ${a} = ${m}, and ${m} × ${b} = ${b * m}.`,
    };
  }
  const serves = pick([2, 4, 5, 6]);
  let want; do { want = rand(2, band(level, 8, 12, 15)); } while (want === serves);
  const each = pick([5, 10, 15, 20, 25, 30, 40, 50]);
  const [food, unit] = pick([['flour', 'g'], ['rice', 'g'], ['milk', 'ml'], ['butter', 'g']]);
  return {
    idPart: `recipe.${serves}.${want}.${each}.${food}`, type: 'number', prompt: `A recipe for ${serves} people uses ${n(serves * each)} ${unit} of ${food}. How much ${food} is needed for ${want} people, in ${unit}?`,
    answer: want * each, answerText: `${n(want * each)} ${unit}`, hint: 'Find how much is needed for 1 person first.',
    explanation: `${n(serves * each)} ÷ ${serves} = ${each} ${unit} each, and ${each} × ${want} = ${n(want * each)}.`,
  };
}
function single(word) {
  if (word === 'children') return 'child';
  if (word === 'daisies') return 'daisy';
  return word.replace(/s$/, '');
}

const PEOPLE = [['Amy', 'Ben'], ['Zara', 'Leo'], ['Mia', 'Omar'], ['Ella', 'Jack']];

function sharing(level) {
  const [a, b] = simplePair(band(level, 3, 5, 9));
  const part = rand(2, band(level, 6, 10, 25));
  const [p, q] = pick(PEOPLE);
  const total = (a + b) * part;
  const kind = pick(level <= 3.5 ? ['share'] : ['share', 'other', 'total']);
  const first = Math.random() < 0.5;
  const intro = `${p} and ${q} share`;
  if (kind === 'share') {
    const answer = (first ? a : b) * part;
    return {
      idPart: `share.${p}.${a}.${b}.${total}.${first ? 1 : 2}`, type: 'number', prompt: `${intro} £${total} in the ratio ${a}:${b}. How many pounds does ${first ? p : q} get?`,
      say: `${intro} ${total} pounds in the ratio ${a} to ${b}. How many pounds does ${first ? p : q} get?`, answer, answerText: `£${answer}`,
      hint: `There are ${a} + ${b} = ${a + b} equal parts. What is one part worth?`,
      explanation: `£${total} ÷ ${a + b} = £${part} a part. ${first ? p : q} gets ${first ? a : b} × £${part} = £${answer}.`,
    };
  }
  const other = kind === 'other';
  const answer = other ? b * part : total;
  return {
    idPart: `${kind}.${p}.${a}.${b}.${part}`, type: 'number', prompt: `${intro} some stickers in the ratio ${a}:${b}. ${p} gets ${a * part}. ${other ? `How many does ${q} get?` : 'How many stickers are there altogether?'}`,
    say: `${intro} some stickers in the ratio ${a} to ${b}. ${p} gets ${a * part}. ${other ? `How many does ${q} get?` : 'How many stickers are there altogether?'}`,
    answer, hint: `${p} has ${a} part${a > 1 ? 's' : ''}. What is one part worth?`,
    explanation: `One part is ${a * part} ÷ ${a} = ${part}. ${other ? `${q} gets ${b} × ${part} = ${answer}` : `There are ${a + b} parts, and ${a + b} × ${part} = ${answer}`}.`,
  };
}

function scaleFactors(level) {
  const kind = pick(['bigger', 'factor', 'map']);
  const w = rand(3, band(level, 8, 12, 20));
  let h; do { h = rand(2, band(level, 6, 10, 15)); } while (h === w);
  if (kind === 'map') {
    const each = pick(band(level, [2, 5, 10], [4, 5, 8, 20, 25], [15, 25, 40, 50]));
    const cm = level >= 4 && Math.random() < 0.5 ? rand(2, 9) + 0.5 : rand(2, 12);
    const back = Math.random() < 0.4;
    return {
      idPart: `map.${each}.${cm}.${back ? 'b' : 'f'}`, type: 'number', decimals: true,
      prompt: back ? `On a map, 1 cm stands for ${each} km. Two towns are ${n(cm * each)} km apart. How many cm apart are they on the map?` : `On a map, 1 cm stands for ${each} km. Two towns are ${cm} cm apart on the map. How many km apart are they really?`,
      answer: back ? cm : cm * each, answerText: back ? `${cm} cm` : `${n(cm * each)} km`,
      hint: back ? `How many lots of ${each} km are there?` : `Each cm is worth ${each} km, so multiply.`,
      explanation: back ? `${n(cm * each)} ÷ ${each} = ${cm}.` : `${cm} × ${each} = ${n(cm * each)}.`,
    };
  }
  const f = level >= 7 && Math.random() < 0.4 ? pick([1.5, 2.5]) : rand(2, band(level, 4, 6, 9));
  const shape = `A rectangle is ${w} cm long and ${h} cm wide.`;
  if (kind === 'factor') {
    return {
      idPart: `factor.${w}.${h}.${f}`, type: 'number', decimals: true, prompt: `${shape} It is enlarged to ${w * f} cm long and ${h * f} cm wide. What is the scale factor?`,
      answer: f, hint: 'How many times bigger is the new length than the old length?',
      explanation: `${w * f} ÷ ${w} = ${f}, and ${h * f} ÷ ${h} = ${f}. The scale factor is ${f}.`,
    };
  }
  const long = Math.random() < 0.5;
  const answer = (long ? w : h) * f;
  return {
    idPart: `bigger.${w}.${h}.${f}.${long ? 'l' : 'w'}`, type: 'number', decimals: true, prompt: `${shape} It is enlarged by a scale factor of ${f}. How ${long ? 'long' : 'wide'} is it now, in cm?`,
    answer, answerText: `${answer} cm`, hint: `Multiply the ${long ? 'length' : 'width'} by the scale factor.`,
    explanation: `${long ? w : h} × ${f} = ${answer}.`,
  };
}

// ---------- Algebra ----------

function formulae(level) {
  const kind = pick(band(level, ['use', 'solve1'], ['use', 'solve1', 'solve2', 'write', 'cost'], ['use2', 'solve2', 'write', 'cost']));
  const a = rand(2, band(level, 5, 9, 12)); const b = rand(1, band(level, 9, 15, 30)); const v = rand(2, band(level, 6, 10, 15));
  const plus = Math.random() < 0.6 || a * v <= b;
  const sign = plus ? '+' : '-';
  const total = plus ? a * v + b : a * v - b;
  if (kind === 'use') {
    return {
      idPart: `use.${a}.${sign === '+' ? 'p' : 'm'}.${b}.${v}`, type: 'number', prompt: `n = ${v}. What is ${a}n ${sign} ${b}?`, answer: total,
      hint: `${a}n means ${a} × n.`, explanation: `${a} × ${v} = ${a * v}, and ${a * v} ${sign} ${b} = ${total}.`,
    };
  }
  if (kind === 'use2') {
    const w = rand(2, 9);
    return {
      idPart: `usetwo.${a}.${v}.${w}`, type: 'number', prompt: `a = ${v} and b = ${w}. What is ${a}a + 2b?`, answer: a * v + 2 * w,
      hint: `${a}a means ${a} × a, and 2b means 2 × b.`, explanation: `${a} × ${v} = ${a * v} and 2 × ${w} = ${2 * w}. ${a * v} + ${2 * w} = ${a * v + 2 * w}.`,
    };
  }
  if (kind === 'solve1') {
    const times = Math.random() < 0.5;
    return {
      idPart: `solve.${times ? 't' : 'p'}.${a}.${b}.${v}`, type: 'number', prompt: times ? `${a}n = ${a * v}. What is n?` : `n + ${b} = ${v + b}. What is n?`, answer: v,
      hint: times ? `${a}n means ${a} × n. What times ${a} makes ${a * v}?` : `What add ${b} makes ${v + b}?`,
      explanation: times ? `${a * v} ÷ ${a} = ${v}.` : `${v + b} - ${b} = ${v}.`,
    };
  }
  if (kind === 'solve2') {
    return {
      idPart: `solvetwo.${a}.${sign === '+' ? 'p' : 'm'}.${b}.${v}`, type: 'number', prompt: `${a}n ${sign} ${b} = ${total}. What is n?`, answer: v,
      hint: `Work backwards: ${plus ? 'take away' : 'add'} ${b} first, then divide by ${a}.`,
      explanation: `${total} ${plus ? '-' : '+'} ${b} = ${a * v}, and ${a * v} ÷ ${a} = ${v}.`,
    };
  }
  if (kind === 'cost') {
    const item = pick([['a bike', 'hour', 'hours'], ['a boat', 'hour', 'hours'], ['a tent', 'day', 'days']]);
    return {
      idPart: `cost.${a}.${b}.${v}.${item[0].replace(/ /g, '-')}`, type: 'number', prompt: `Hiring ${item[0]} costs £${b} plus £${a} for every ${item[1]}. How many pounds does it cost for ${v} ${item[2]}?`,
      answer: a * v + b, answerText: `£${a * v + b}`, hint: `Work out the cost of the ${item[2]} first, then add the £${b}.`,
      explanation: `${v} × £${a} = £${a * v}, and £${a * v} + £${b} = £${a * v + b}.`,
    };
  }
  const forms = [
    [`Sam has n marbles. Kim has ${b} more. How many does Kim have?`, `n + ${b}`, 'more'],
    [`Sam has n marbles. Kim has ${b} fewer. How many does Kim have?`, `n - ${b}`, 'fewer'],
    [`There are n sweets in each bag. How many are in ${a} bags?`, `${a}n`, 'times'],
    [`There are n sweets in each bag. Dan has ${a} bags and ${b} extra sweets. How many has he altogether?`, `${a}n + ${b}`, 'both'],
  ];
  const [prompt, answer, id] = pick(forms);
  return {
    idPart: `write.${id}.${a}.${b}`, type: 'choice', prompt,
    choices: plainChoices(answer, () => pick([`n + ${b}`, `n - ${b}`, `${b} - n`, `${a}n`, `n + ${a}`, `${a}n + ${b}`, `${b}n + ${a}`, `${b}n`]), 4, (t) => (t === `n + ${a}` && a === b ? `n + ${b}` : t)), answer,
    hint: `${a}n is a short way to write ${a} × n.`, explanation: `The answer is ${answer}.`,
  };
}

function sequences(level) {
  const kind = pick(band(level, ['next', 'missing'], ['next', 'missing', 'rule', 'double'], ['down', 'rule', 'missing', 'double', 'decimal']));
  if (kind === 'rule') {
    const a = rand(2, band(level, 5, 9, 12)); const b = rand(1, a + 5); const minus = b < a && Math.random() < 0.5;
    const place = pick(level <= 6 ? [5, 10, 20] : [20, 50, 100]);
    const answer = a * place + (minus ? -b : b);
    return {
      idPart: `rule.${a}.${minus ? 'm' : 'p'}.${b}.${place}`, type: 'number', prompt: `The rule for a sequence is ${a}n ${minus ? '-' : '+'} ${b}, where n is the position. What is the ${place}th number?`,
      answer, hint: `Put ${place} in place of n.`, explanation: `${a} × ${place} = ${a * place}, and ${a * place} ${minus ? '-' : '+'} ${b} = ${answer}.`,
    };
  }
  if (kind === 'double') {
    const start = rand(1, 6); const by = pick(level >= 7 ? [2, 3] : [2]);
    const list = [0, 1, 2, 3, 4].map((k) => start * by ** k);
    return {
      idPart: `times.${start}.${by}`, type: 'number', prompt: `What comes next? ${list.slice(0, 4).join(', ')}, ?`, say: `What comes next? ${list.slice(0, 4).join(', ')}`,
      answer: list[4], hint: 'The gaps are not equal, so try multiplying.', explanation: `Each number is ${by} times the one before. ${list[3]} × ${by} = ${list[4]}.`,
    };
  }
  const tenths = kind === 'decimal' ? 10 : 1;
  const step = (kind === 'decimal' ? rand(2, 15) : rand(3, band(level, 9, 25, 60))) * (kind === 'down' || (level >= 4 && Math.random() < 0.4) ? -1 : 1);
  const start = step < 0 && level >= 4 ? rand(1, 4) * -step + rand(0, 9) : rand(0, 40) + (step < 0 ? -step * 6 : 0);
  const list = [0, 1, 2, 3, 4].map((k) => Math.round(start + step * k) / tenths);
  const hole = kind === 'missing' ? rand(1, 3) : 4;
  const shown = list.map((v, k) => (k === hole ? '?' : v)).join(', ');
  const answer = list[hole];
  return {
    idPart: `${kind}.${hole}.${list[0]}.${step}`, type: 'number', negative: list.some((v) => v < 0), decimals: kind === 'decimal',
    prompt: `What is the missing number? ${shown}`, say: `What is the missing number? ${list.map((v, k) => (k === hole ? 'what' : v)).join(', ')}`, answer,
    hint: 'Find the gap between two numbers that are next to each other.',
    explanation: `The numbers go ${step < 0 ? 'down' : 'up'} by ${Math.abs(step) / tenths} each time, so the missing number is ${answer}.`,
  };
}

function twoUnknowns(level) {
  const kind = pick(band(level, ['sumdiff', 'fits'], ['sumdiff', 'fits', 'shop'], ['shop', 'sumdiff', 'pairs']));
  const x = rand(3, band(level, 9, 15, 40)); const y = rand(1, x - 1);
  if (kind === 'sumdiff') {
    const big = Math.random() < 0.5;
    return {
      idPart: `sumdiff.${x}.${y}.${big ? 'a' : 'b'}`, type: 'number', prompt: `a + b = ${x + y} and a - b = ${x - y}. What is ${big ? 'a' : 'b'}?`, answer: big ? x : y,
      hint: `Two numbers add up to ${x + y} and the first is ${x - y} bigger. Try some pairs.`,
      explanation: `${x} + ${y} = ${x + y} and ${x} - ${y} = ${x - y}, so a = ${x} and b = ${y}.`,
    };
  }
  if (kind === 'fits') {
    const c = rand(2, 5);
    const total = c * x + y;
    const text = (p, q) => `a = ${p}, b = ${q}`;
    const wrong = () => { const p = Math.max(1, x + rand(-2, 2)); const q = Math.max(1, y + rand(-3, 3)); return c * p + q === total ? text(p, q + 1) : text(p, q); };
    return {
      idPart: `fits.${c}.${x}.${y}`, type: 'choice', prompt: `${c}a + b = ${total}. Which values could a and b have?`, choices: plainChoices(text(x, y), wrong), answer: text(x, y),
      hint: `Try each one: multiply a by ${c}, then add b.`, explanation: `${c} × ${x} = ${c * x}, and ${c * x} + ${y} = ${total}.`,
    };
  }
  if (kind === 'pairs') {
    const total = rand(6, 20); const c = rand(2, 4);
    let count = 0; for (let p = 1; c * p < total; p += 1) count += 1;
    return {
      idPart: `pairs.${c}.${total}`, type: 'number', prompt: `${c}a + b = ${total}. a and b are whole numbers, 1 or more. How many different pairs of values work?`, answer: count,
      hint: 'Start with a = 1, find b, then try a = 2 and keep going. Stop when b is less than 1.',
      explanation: `a can be any whole number from 1 to ${count}. Each one gives a different b, so there are ${count} pair${count === 1 ? '' : 's'}.`,
    };
  }
  // Two shopping lists that differ by one item.
  const [one, two, twos] = pick([['pen', 'ruler', 'rulers'], ['cake', 'drink', 'drinks'], ['apple', 'melon', 'melons']]);
  const p = rand(1, band(level, 4, 8, 15)); const q = rand(1, band(level, 4, 8, 15));
  const findOne = Math.random() < 0.5;
  return {
    idPart: `shop.${one}.${p}.${q}.${findOne ? 1 : 2}`, type: 'number', prompt: `1 ${one} and 1 ${two} cost £${p + q}. 1 ${one} and 2 ${twos} cost £${p + 2 * q}. How many pounds is 1 ${findOne ? one : two}?`,
    answer: findOne ? p : q, answerText: `£${findOne ? p : q}`, hint: `The second list has one extra ${two}. How much more does it cost?`,
    explanation: `The extra ${two} costs £${p + 2 * q} - £${p + q} = £${q}.${findOne ? ` So 1 ${one} is £${p + q} - £${q} = £${p}.` : ''}`,
  };
}

export const RATIO_Y6_TOPICS = [
  { key: 'y6.ratio', year: 6, area: 'ratio', name: 'Ratio', make: ratio },
  { key: 'y6.sharing', year: 6, area: 'ratio', name: 'Sharing in a ratio', make: sharing },
  { key: 'y6.scale', year: 6, area: 'ratio', name: 'Scale factors', make: scaleFactors },
  { key: 'y6.formulae', year: 6, area: 'ratio', name: 'Formulae', make: formulae },
  { key: 'y6.sequences', year: 6, area: 'ratio', name: 'Number sequences', make: sequences },
  { key: 'y6.unknowns', year: 6, area: 'ratio', name: 'Two unknowns', make: twoUnknowns },
];
