// Maths topics, Year 2: Number and place value, Adding and taking away.
// Each topic has make(level) returning one question. Level 1 is easiest, 10 is hardest;
// about level 5 is the standard expected by the end of Year 2 (lessons use level 5).
// Written for children of 6 and 7: short sentences, one step at a time, numbers up to 100.
import { rand, pick, shuffle, band, choices } from './helpers.js';
import { words } from './number-y6.js';
import { tensAndOnes, numberLine } from '../pictures.js';

const tensOf = (x) => Math.floor(x / 10);
const onesOf = (x) => x % 10;
const many = (x, one) => `${x} ${one}${x === 1 ? '' : 's'}`;
// A 2-digit number with some ones, so both columns matter.
const twoDigit = (low, high) => { let x; do { x = rand(low, high); } while (x % 10 === 0); return x; };

// ---------- Number and place value ----------

function tensOnes(level) {
  const x = twoDigit(11, band(level, 39, 99, 99));
  const t = tensOf(x);
  const o = onesOf(x);
  const kind = pick(level <= 3.5 ? ['picture', 'tens', 'make'] : ['picture', 'tens', 'ones', 'make', 'part', 'worth']);
  const hint = 'The first digit tells you the tens. The second digit tells you the ones.';
  const explanation = `${x} is ${many(t, 'ten')} and ${many(o, 'one')}.`;
  if (kind === 'picture') {
    return {
      idPart: `picture.${x}`, type: 'number', picture: tensAndOnes(t, o), prompt: 'What number is this?',
      say: 'Look at the tens and ones. What number is this?', answer: x,
      hint: 'Each tall stick is 10. Count the tens first, then the ones.', explanation,
    };
  }
  if (kind === 'tens') return { idPart: `tens.${x}`, type: 'number', prompt: `${x} has how many tens?`, answer: t, hint, explanation };
  if (kind === 'ones') return { idPart: `ones.${x}`, type: 'number', prompt: `${x} has ${many(t, 'ten')} and how many ones?`, answer: o, hint, explanation };
  if (kind === 'make') return { idPart: `make.${x}`, type: 'number', prompt: `What number is ${many(t, 'ten')} and ${many(o, 'one')}?`, answer: x, hint: 'Write the tens first, then the ones.', explanation };
  if (kind === 'part') {
    const hideTens = Math.random() < 0.5;
    return {
      idPart: `part.${x}.${hideTens ? 't' : 'o'}`, type: 'number', prompt: hideTens ? `${x} = ? + ${o}` : `${x} = ${t * 10} + ?`,
      say: hideTens ? `${x} is the same as what number add ${o}?` : `${x} is the same as ${t * 10} add what number?`,
      answer: hideTens ? t * 10 : o, hint: 'Split the number into tens and ones.', explanation: `${x} = ${t * 10} + ${o}.`,
    };
  }
  // The two digits must be different, or it is not clear which one is meant.
  if (t === o) return tensOnes(level);
  const first = Math.random() < 0.5;
  return {
    idPart: `worth.${x}.${first ? 't' : 'o'}`, type: 'choice', prompt: `In ${x}, what is the ${first ? t : o} worth?`,
    choices: choices(first ? t * 10 : o, () => pick([t, t * 10, o, o * 10, t + o])), answer: String(first ? t * 10 : o),
    hint: 'Is it in the tens or the ones?', explanation,
  };
}

function numberWords(level) {
  const x = level <= 3.5 ? rand(1, 30) : twoDigit(13, band(level, 30, 99, 100));
  const text = words(x);
  // Numbers that children mix up: the digits swapped, or teen and ty (thirteen and thirty).
  const near = () => {
    const t = tensOf(x);
    const o = onesOf(x);
    const w = pick([o * 10 + t, x < 20 ? o * 10 : 10 + t, x + 10, x - 10, x + 1, x - 1]);
    return w >= 1 && w <= 100 ? w : NaN;
  };
  const hint = 'Listen for the tens first, then the ones.';
  const explanation = `${x} is ${text}.`;
  const kind = pick(['figures', 'figures', 'word', 'pick']);
  if (kind === 'figures') return { idPart: `figures.${x}`, type: 'number', prompt: `Write the number ${text}.`, answer: x, hint, explanation };
  if (kind === 'word') {
    return {
      idPart: `word.${x}`, type: 'choice', readChoices: false, prompt: `Which word is ${x}?`,
      choices: choices(text, () => { const w = near(); return Number.isNaN(w) ? 'NaN' : words(w); }), answer: text, hint, explanation,
    };
  }
  return { idPart: `pick.${x}`, type: 'choice', readChoices: false, prompt: `Which number is ${text}?`, choices: choices(x, near), answer: String(x), hint, explanation };
}

function comparing(level) {
  const kind = pick(level <= 3.5 ? ['big', 'small'] : ['sign', 'sign', 'big', 'small', 'order']);
  const a = twoDigit(12, band(level, 50, 98, 99));
  if (kind === 'sign') {
    // Swapped digits (36 and 63) and near neighbours are the ones worth practising.
    const swap = onesOf(a) * 10 + tensOf(a);
    let b = pick([swap, swap, a + rand(1, 9), a - rand(1, 9), a, rand(11, 99)]);
    b = Math.min(100, Math.max(10, b));
    const answer = a > b ? '>' : a < b ? '<' : '=';
    return {
      idPart: `sign.${a}.${b}`, type: 'choice', readChoices: false, prompt: `${a} ? ${b}`, say: `Which sign goes between ${a} and ${b}?`,
      choices: ['<', '=', '>'], answer, answerText: `${a} ${answer} ${b}`,
      hint: 'The wide, open side points to the bigger number.',
      explanation: a === b ? 'The two numbers are the same.' : `${Math.max(a, b)} is bigger, so the open side points to ${Math.max(a, b)}.`,
    };
  }
  const set = new Set([a]);
  const swap = onesOf(a) * 10 + tensOf(a);
  if (swap >= 10) set.add(swap);
  while (set.size < 4) set.add(Math.min(100, Math.max(10, a + rand(-20, 20))));
  const list = shuffle([...set]);
  const sorted = [...list].sort((p, q) => p - q);
  if (kind === 'order') {
    const three = shuffle(list.slice(0, 3));
    const right = [...three].sort((p, q) => p - q).join(', ');
    return {
      idPart: `order.${three.join('.')}`, type: 'choice', prompt: 'Which goes from smallest to biggest?',
      choices: choices(right, () => shuffle(three).join(', '), 3), answer: right,
      hint: 'Look at the tens first. Then look at the ones.', explanation: `From smallest to biggest: ${right}.`,
    };
  }
  const answer = String(kind === 'big' ? sorted[3] : sorted[0]);
  return {
    idPart: `${kind}.${list.join('.')}`, type: 'choice', prompt: `Which number is the ${kind === 'big' ? 'biggest' : 'smallest'}?`,
    choices: list.map(String), answer, hint: 'Look at the tens first. Then look at the ones.',
    explanation: `In order: ${sorted.join(', ')}.`,
  };
}

function countingSteps(level) {
  const step = pick(band(level, [2, 5], [2, 3, 5], [2, 3, 5]));
  const last = band(level, 6, 9, 12); // how many steps from 0 the counting can start
  const start = rand(0, last) * step;
  const back = level >= 4 && Math.random() < 0.35;
  const row = [0, 1, 2, 3, 4].map((i) => start + i * step);
  if (back) row.reverse();
  const hidden = level <= 3.5 ? 4 : pick([4, 4, 2, 3]);
  const shown = row.map((x, i) => (i === hidden ? '?' : x));
  return {
    idPart: `step${step}.${back ? 'back' : 'on'}.${start}.${hidden}`, type: 'number',
    prompt: shown.join(', '), say: `Count ${back ? 'back ' : ''}in ${step}s. ${row.map((x, i) => (i === hidden ? 'what' : x)).join(', ')}. What is the missing number?`,
    answer: row[hidden], hint: `The numbers go ${back ? 'down' : 'up'} by ${step} each time.`,
    explanation: `Counting ${back ? 'back ' : ''}in ${step}s: ${row.join(', ')}.`,
  };
}

function countingTens(level) {
  const kind = pick(level <= 3.5 ? ['more', 'row'] : ['more', 'less', 'row', 'back']);
  if (kind === 'more' || kind === 'less') {
    const x = kind === 'more' ? rand(1, 89) : rand(11, 99);
    const answer = kind === 'more' ? x + 10 : x - 10;
    return {
      idPart: `${kind}.${x}`, type: 'number', prompt: `What is 10 ${kind} than ${x}?`, answer,
      hint: 'The tens change. The ones stay the same.', explanation: `10 ${kind} than ${x} is ${answer}.`,
    };
  }
  const start = level <= 3.5 ? rand(0, 5) * 10 : rand(1, 59);
  const row = [0, 1, 2, 3, 4].map((i) => start + i * 10);
  if (kind === 'back') row.reverse();
  const hidden = level <= 3.5 ? 4 : pick([4, 4, 2]);
  return {
    idPart: `${kind}.${start}.${hidden}`, type: 'number', prompt: row.map((x, i) => (i === hidden ? '?' : x)).join(', '),
    say: `Count ${kind === 'back' ? 'back ' : ''}in tens. ${row.map((x, i) => (i === hidden ? 'what' : x)).join(', ')}. What is the missing number?`,
    answer: row[hidden], hint: 'The tens change. The ones stay the same.', explanation: `Counting ${kind === 'back' ? 'back ' : ''}in tens: ${row.join(', ')}.`,
  };
}

function numberLines(level) {
  const kind = level <= 3.5 ? 'ones' : pick(['ones', 'tens', 'half', 'about']);
  if (kind === 'ones') {
    const from = level <= 3.5 ? 0 : rand(1, 9) * 10;
    const at = rand(1, 9);
    return {
      idPart: `ones.${from}.${at}`, type: 'number', picture: numberLine(from, from + 10, { ticks: 10, arrow: from + at }),
      prompt: 'What number is the arrow on?', say: `The line goes from ${from} to ${from + 10}. What number is the arrow on?`, answer: from + at,
      hint: 'Each small mark is 1 more.', explanation: `Count on ${at} from ${from} to get ${from + at}.`,
    };
  }
  if (kind === 'tens') {
    const at = rand(1, 9) * 10;
    return {
      idPart: `tens.${at}`, type: 'number', picture: numberLine(0, 100, { ticks: 10, arrow: at }),
      prompt: 'What number is the arrow on?', say: 'The line goes from 0 to 100. What number is the arrow on?', answer: at,
      hint: 'Each mark is 10 more. Count in tens.', explanation: `Count in tens from 0 to get ${at}.`,
    };
  }
  if (kind === 'half') {
    const from = pick([0, 0, 20, 40, 60, 80]);
    const to = from ? from + 20 : pick([10, 20, 40, 60, 80, 100]);
    return {
      idPart: `half.${from}.${to}`, type: 'number', picture: numberLine(from, to, { ticks: 2, arrow: (from + to) / 2 }),
      prompt: 'The arrow is halfway. What number is it on?', say: `The line goes from ${from} to ${to}. The arrow is halfway. What number is it on?`, answer: (from + to) / 2,
      hint: `What number is in the middle of ${from} and ${to}?`, explanation: `${(from + to) / 2} is halfway between ${from} and ${to}.`,
    };
  }
  // No marks to count, so the child has to judge. The choices are at least 20 apart.
  const spots = [10, 30, 50, 70, 90];
  const at = pick(spots);
  return {
    idPart: `about.${at}`, type: 'choice', picture: numberLine(0, 100, { arrow: at }),
    prompt: 'About what number is the arrow on?', say: 'The line goes from 0 to 100. About what number is the arrow on?',
    choices: choices(at, () => pick(spots)), answer: String(at),
    hint: 'Halfway along is 50. Is the arrow before or after that?', explanation: `The arrow is at about ${at}.`,
  };
}

// ---------- Adding and taking away ----------

// One number bond, asked in different ways.
function bond(total, a) {
  const b = total - a;
  const kind = pick(['end', 'start', 'sub']);
  if (kind === 'sub') {
    return { idPart: `sub.${total}.${a}`, type: 'number', prompt: `${total} - ${a} = ?`, answer: b, hint: `What goes with ${a} to make ${total}?`, explanation: `${a} + ${b} = ${total}, so ${total} - ${a} = ${b}.` };
  }
  return {
    idPart: `${kind}.${total}.${a}`, type: 'number', prompt: kind === 'end' ? `${a} + ? = ${total}` : `? + ${a} = ${total}`,
    say: kind === 'end' ? `${a} add what makes ${total}?` : `What add ${a} makes ${total}?`, answer: b,
    hint: `Start at ${a}. How many more to get to ${total}?`, explanation: `${a} + ${b} = ${total}.`,
  };
}

function bonds20(level) {
  const total = level <= 3.5 ? 10 : pick(band(level, [10], [20, 20, 20, 10, rand(11, 19)], [20, rand(11, 19)]));
  return bond(total, rand(1, total - 1));
}

function bonds100(level) {
  if (level > 6.5) return bond(100, pick([rand(1, 19) * 5, twoDigit(11, 89)]));
  // Tens that make 100, and the small fact that helps (3 + 7 = 10, so 30 + 70 = 100).
  const total = level <= 3.5 ? 100 : pick([100, 100, 100, rand(5, 9) * 10]);
  const q = bond(total, rand(1, total / 10 - 1) * 10);
  return { ...q, hint: `Use the ones you know: think of ${total / 10} instead of ${total}.` };
}

const sumQ = (kind, a, b, hint, explanation) => ({
  idPart: `${kind}.${a}.${b}`, type: 'number', prompt: `${a} ${kind === 'add' ? '+' : '-'} ${b} = ?`, answer: kind === 'add' ? a + b : a - b, hint, explanation,
});

function addOnesTens(level) {
  if (Math.random() < 0.5) {
    const a = rand(1, 7) * 10 + rand(1, 9);
    const b = rand(1, 9 - tensOf(a)) * 10;
    return sumQ('add', a, b, 'Add the tens. The ones stay the same.', `${tensOf(a) * 10} + ${b} = ${tensOf(a) * 10 + b}, then add ${onesOf(a)} to get ${a + b}.`);
  }
  // Easy ones stay inside the same ten; from the middle level some go past it.
  const cross = level > 3.5 && Math.random() < 0.6;
  const o = cross ? rand(3, 9) : rand(1, 7);
  const a = rand(1, 8) * 10 + o;
  const b = cross ? rand(11 - o, 9) : rand(1, 9 - o);
  const toTen = 10 - o;
  return sumQ('add', a, b, cross ? 'Add enough to get to the next ten. Then add the rest.' : 'The tens stay the same. Add the ones.',
    cross ? `${a} + ${toTen} = ${a + toTen}, then add ${b - toTen} more to get ${a + b}.` : `${o} + ${b} = ${o + b}, so ${a} + ${b} = ${a + b}.`);
}

function addTwoDigits(level) {
  const cross = level > 6.5 || (level > 3.5 && Math.random() < 0.5);
  let a; let b;
  do { a = twoDigit(11, 79); b = twoDigit(11, 79); } while (a + b > 100 || (onesOf(a) + onesOf(b) >= 10) !== cross);
  const t = (tensOf(a) + tensOf(b)) * 10;
  const o = onesOf(a) + onesOf(b);
  return sumQ('add', a, b, 'Add the tens. Add the ones. Then put them together.', `Tens: ${t}. Ones: ${o}. ${t} + ${o} = ${a + b}.`);
}

function addThree(level) {
  const top = band(level, 5, 9, 9);
  let list = [rand(1, top), rand(1, top), rand(1, top)];
  // Half the time two of them make 10, which is the trick to spot.
  const ten = level > 3.5 && Math.random() < 0.5;
  if (ten) { const x = rand(1, 9); list = shuffle([x, 10 - x, rand(1, 9)]); }
  const total = list[0] + list[1] + list[2];
  const pair = [[0, 1, 2], [0, 2, 1], [1, 2, 0]].find(([i, j]) => list[i] + list[j] === 10);
  return {
    idPart: `three.${list.join('.')}`, type: 'number', prompt: `${list.join(' + ')} = ?`, say: `${list.join(' add ')}. What is the total?`, answer: total,
    hint: pair ? 'Look for two numbers that make 10. Add them first.' : 'Add two of the numbers first. Then add the last one.',
    explanation: pair ? `${list[pair[0]]} + ${list[pair[1]]} = 10, then 10 + ${list[pair[2]]} = ${total}.` : `${list[0]} + ${list[1]} = ${list[0] + list[1]}, then add ${list[2]} to get ${total}.`,
  };
}

function subOnesTens(level) {
  if (Math.random() < 0.5) {
    const a = rand(2, 9) * 10 + rand(1, 9);
    const b = rand(1, tensOf(a)) * 10;
    return sumQ('sub', a, b, 'Take away the tens. The ones stay the same.', `${tensOf(a) * 10} - ${b} = ${tensOf(a) * 10 - b}, and the ${onesOf(a)} stays, so the answer is ${a - b}.`);
  }
  const cross = level > 3.5 && Math.random() < 0.6;
  const o = cross ? rand(1, 7) : rand(2, 9);
  const a = rand(2, 9) * 10 + o;
  const b = cross ? rand(o + 1, 9) : rand(1, o - 1);
  return sumQ('sub', a, b, cross ? 'Take away enough to get to the ten below. Then take away the rest.' : 'The tens stay the same. Take away the ones.',
    cross ? `${a} - ${o} = ${a - o}, then take away ${b - o} more to get ${a - b}.` : `${o} - ${b} = ${o - b}, so ${a} - ${b} = ${a - b}.`);
}

function subTwoDigits(level) {
  const cross = level > 6.5 || (level > 3.5 && Math.random() < 0.5);
  let a; let b;
  do { a = twoDigit(23, 99); b = twoDigit(11, 88); } while (a - b < 2 || (onesOf(a) < onesOf(b)) !== cross);
  const t = tensOf(b) * 10;
  return sumQ('sub', a, b, 'Take away the tens first. Then take away the ones.', `${a} - ${t} = ${a - t}, then ${a - t} - ${onesOf(b)} = ${a - b}.`);
}

function missing(level) {
  const top = band(level, 20, 60, 100);
  let total; let a;
  do { total = rand(Math.round(top / 2), top); a = rand(2, total - 2); } while (level <= 6.5 && onesOf(total) < onesOf(a));
  const b = total - a;
  const kind = pick(['add', 'start', 'from', 'check']);
  if (kind === 'start') {
    return { idPart: `start.${total}.${a}`, type: 'number', prompt: `? - ${a} = ${b}`, say: `What number take away ${a} leaves ${b}?`, answer: total, hint: `Do the opposite: add ${a} and ${b}.`, explanation: `${b} + ${a} = ${total}, so ${total} - ${a} = ${b}.` };
  }
  if (kind === 'from') {
    return { idPart: `from.${total}.${a}`, type: 'number', prompt: `${total} - ? = ${b}`, say: `${total} take away what leaves ${b}?`, answer: a, hint: `Start at ${b}. How many more to get to ${total}?`, explanation: `${total} - ${a} = ${b}.` };
  }
  if (kind === 'check') {
    // Adding and taking away undo each other. Only one choice is a true fact from the same family.
    const answer = `${total} - ${b} = ${a}`;
    return {
      idPart: `check.${a}.${b}`, type: 'choice', prompt: `${a} + ${b} = ${total}. What else must be true?`,
      choices: choices(answer, () => pick([`${total} + ${b} = ${a}`, `${a} - ${b} = ${total}`, `${b} - ${total} = ${a}`, `${total} + ${a} = ${b}`]), 3), answer,
      hint: 'Taking away undoes adding. Start with the biggest number.', explanation: `${a} + ${b} = ${total}, so ${answer}.`,
    };
  }
  return { idPart: `add.${total}.${a}`, type: 'number', prompt: `${a} + ? = ${total}`, say: `${a} add what makes ${total}?`, answer: b, hint: `Do the opposite: ${total} take away ${a}.`, explanation: `${total} - ${a} = ${b}, so ${a} + ${b} = ${total}.` };
}

// ---------- The topic list ----------

export const NUMBER_Y2_TOPICS = [
  { key: 'y2.tens_ones', year: 2, area: 'number', name: 'Tens and ones', make: tensOnes },
  { key: 'y2.words', year: 2, area: 'number', name: 'Numbers in words', make: numberWords },
  { key: 'y2.comparing', year: 2, area: 'number', name: 'Comparing numbers', make: comparing },
  { key: 'y2.steps', year: 2, area: 'number', name: 'Counting in 2s, 3s and 5s', make: countingSteps },
  { key: 'y2.tens', year: 2, area: 'number', name: 'Counting in tens', make: countingTens },
  { key: 'y2.number_line', year: 2, area: 'number', name: 'Number lines', make: numberLines },
  { key: 'y2.bonds20', year: 2, area: 'addsub', name: 'Number bonds to 20', make: bonds20 },
  { key: 'y2.bonds100', year: 2, area: 'addsub', name: 'Bonds to 100', make: bonds100 },
  { key: 'y2.add_ones_tens', year: 2, area: 'addsub', name: 'Adding ones and tens', make: addOnesTens },
  { key: 'y2.add_two_digit', year: 2, area: 'addsub', name: 'Adding 2-digit numbers', make: addTwoDigits },
  { key: 'y2.add_three', year: 2, area: 'addsub', name: 'Adding three numbers', make: addThree },
  { key: 'y2.sub_ones_tens', year: 2, area: 'addsub', name: 'Taking away ones and tens', make: subOnesTens },
  { key: 'y2.sub_two_digit', year: 2, area: 'addsub', name: 'Taking away 2-digit numbers', make: subTwoDigits },
  { key: 'y2.missing', year: 2, area: 'addsub', name: 'Missing numbers', make: missing },
];
