// Maths topics, Year 2: Times and dividing, Fractions. make(level) works as in number-y2.js.
// Tables are 2, 5 and 10 only, and fractions are halves, thirds and quarters only (Year 2 curriculum).
import { rand, pick, band, choices as plainChoices, sayFractions, fracValue } from './helpers.js';
import { dotGroups, fractionShape, unequalParts } from '../pictures.js';

const TABLES = [2, 5, 10];

// ---------- Times and dividing ----------

function equalGroups(level) {
  const each = pick(level <= 3.5 ? [2, 5] : [2, 3, 5, 10]);
  const groups = rand(2, each === 10 ? 4 : band(level, 4, 6, 6));
  const total = groups * each;
  const explanation = `${groups} groups of ${each} is ${Array(groups).fill(each).join(' + ')} = ${total}.`;
  const kind = pick(level <= 3.5 ? ['picture', 'groups'] : ['picture', 'picture', 'sum', 'add', 'turn']);
  if (kind === 'picture') {
    return {
      idPart: `picture.${groups}.${each}`, type: 'number', picture: dotGroups(groups, each), prompt: 'How many dots?', say: 'How many dots are there altogether?', answer: total,
      hint: `Each group has ${each}. Count in ${each}s.`, explanation,
    };
  }
  if (kind === 'groups') return { idPart: `groups.${groups}.${each}`, type: 'number', prompt: `What is ${groups} groups of ${each}?`, answer: total, hint: `Count in ${each}s.`, explanation };
  if (kind === 'sum') {
    const answer = `${groups} × ${each}`;
    // Two groups of 5 is also 5 + 5, so a wrong sum must never make the right total.
    const wrong = [[`${groups} + ${each}`, groups + each], [`${groups + 1} × ${each}`, 0], [`${groups} × ${each + 1}`, 0], [`${groups + each} + ${each}`, groups + 2 * each], [`${each} + ${each}`, 2 * each]]
      .filter(([, made]) => made !== total).map(([text]) => text);
    return {
      idPart: `sum.${groups}.${each}`, type: 'choice', picture: dotGroups(groups, each), prompt: 'Which sum is this?', say: 'Which sum matches the picture?',
      choices: plainChoices(answer, () => pick(wrong)), answer,
      hint: 'Count the groups. Then count the dots in one group.', explanation: `There are ${groups} groups of ${each}, so it is ${answer}.`,
    };
  }
  if (kind === 'add') {
    return {
      idPart: `add.${groups}.${each}`, type: 'number', prompt: `${Array(groups).fill(each).join(' + ')} = ? × ${each}`,
      say: `${Array(groups).fill(each).join(' add ')} is the same as how many times ${each}?`, answer: groups,
      hint: `Count how many ${each}s there are.`, explanation: `There are ${groups} lots of ${each}, so it is ${groups} × ${each}.`,
    };
  }
  const b = groups === each ? each + 1 : groups;
  return {
    idPart: `turn.${b}.${each}`, type: 'number', prompt: `${b} × ${each} = ${each} × ?`, say: `${b} times ${each} is the same as ${each} times what?`, answer: b,
    hint: 'You can times in any order.', explanation: `${b} × ${each} and ${each} × ${b} both make ${b * each}.`,
  };
}

function table(t) {
  return (level) => {
    const k = rand(1, band(level, 6, 12, 12));
    const total = k * t;
    const kind = pick(level <= 3.5 ? ['times'] : ['times', 'times', 'turn', 'missing', 'divide']);
    const explanation = `${k} × ${t} = ${total}.`;
    const hint = `Count in ${t}s.`;
    if (kind === 'turn') return { idPart: `turn.${k}`, type: 'number', prompt: `${t} × ${k} = ?`, answer: total, hint, explanation: `${t} × ${k} is the same as ${explanation}` };
    if (kind === 'missing') return { idPart: `missing.${k}`, type: 'number', prompt: `? × ${t} = ${total}`, say: `What times ${t} makes ${total}?`, answer: k, hint: `Count in ${t}s until you get to ${total}. How many did you count?`, explanation };
    if (kind === 'divide') return { idPart: `divide.${k}`, type: 'number', prompt: `${total} ÷ ${t} = ?`, answer: k, hint: `How many ${t}s make ${total}?`, explanation: `${k} × ${t} = ${total}, so ${total} ÷ ${t} = ${k}.` };
    return { idPart: `times.${k}`, type: 'number', prompt: `${k} × ${t} = ?`, answer: total, hint, explanation };
  };
}

const SHARE = ['sweets', 'grapes', 'cards', 'pencils', 'marbles', 'stickers'];

function sharing(level) {
  const t = pick(TABLES);
  const k = rand(level <= 3.5 ? 1 : 2, band(level, 5, 10, 12));
  const total = k * t;
  const things = pick(SHARE);
  const kind = pick(level <= 3.5 ? ['share', 'sum'] : ['share', 'bags', 'sum', 'lots', 'fact']);
  const explanation = `${k} × ${t} = ${total}, so ${total} ÷ ${t} = ${k}.`;
  const hint = `Count in ${t}s until you get to ${total}.`;
  if (kind === 'share') return { idPart: `share.${total}.${t}`, type: 'number', prompt: `${t} children share ${total} ${things}. How many each?`, answer: k, hint, explanation };
  if (kind === 'bags') return { idPart: `bags.${total}.${t}`, type: 'number', prompt: `Put ${total} ${things} in bags of ${t}. How many bags?`, answer: k, hint, explanation };
  if (kind === 'lots') return { idPart: `lots.${total}.${t}`, type: 'number', prompt: `How many ${t}s make ${total}?`, answer: k, hint, explanation };
  if (kind === 'fact') {
    const answer = `${total} ÷ ${t} = ${k}`;
    return {
      idPart: `fact.${total}.${t}`, type: 'choice', prompt: `${k} × ${t} = ${total}. What else must be true?`,
      choices: plainChoices(answer, () => pick([`${t} ÷ ${total} = ${k}`, `${total} × ${t} = ${k}`, `${k} ÷ ${total} = ${t}`]), 3), answer,
      hint: 'Dividing undoes times. Start with the biggest number.', explanation,
    };
  }
  return { idPart: `sum.${total}.${t}`, type: 'number', prompt: `${total} ÷ ${t} = ?`, answer: k, hint, explanation };
}

function oddEven(level) {
  const top = band(level, 20, 99, 99);
  const even = Math.random() < 0.5;
  const word = even ? 'even' : 'odd';
  const isEven = (x) => x % 2 === 0;
  const hint = 'Look at the ones. Even numbers end in 0, 2, 4, 6 or 8.';
  const kind = pick(level <= 3.5 ? ['which', 'is'] : ['which', 'is', 'next', 'not']);
  if (kind === 'is') {
    const x = rand(1, top);
    return { idPart: `is.${x}.${word}`, type: 'truefalse', prompt: `${x} is an ${word} number.`, answer: isEven(x) === even, hint, explanation: `${x} ends in ${x % 10}, so it is ${isEven(x) ? 'even' : 'odd'}.` };
  }
  if (kind === 'next') {
    const x = rand(10, 95);
    const answer = isEven(x) === even ? x + 2 : x + 1;
    return { idPart: `next.${x}.${word}`, type: 'number', prompt: `What is the next ${word} number after ${x}?`, answer, hint: `${hint} Count on from ${x}.`, explanation: `${answer} is the first ${word} number after ${x}.` };
  }
  const get = (e) => { let x; do { x = rand(1, top); } while (isEven(x) !== e); return x; };
  const want = kind === 'not' ? !even : even;
  const answer = get(want);
  return {
    idPart: `${kind}.${word}.${answer}`, type: 'choice', prompt: kind === 'not' ? `Which number is not ${word}?` : `Which number is ${word}?`,
    choices: plainChoices(answer, () => get(!want)), answer: String(answer), hint, explanation: `${answer} ends in ${answer % 10}, so it is ${want ? 'even' : 'odd'}.`,
  };
}

// ---------- Fractions ----------

// Two fractions that are equal (1/2 and 2/4) are never both offered.
const fracChoices = (answer, wrong, count = 4) => plainChoices(answer, wrong, count, fracValue);
const spoken = (q) => ({ ...q, say: sayFractions(q.say || q.prompt) });
const SHAPES = ['bar', 'circle', 'square'];
const NAMES = { 2: ['half', 'halves'], 3: ['third', 'thirds'], 4: ['quarter', 'quarters'] };
const ALL = ['1/2', '1/3', '2/3', '1/4', '3/4'];

// Which parts are shaded: any of them, so children count parts and not just look at the left side.
function someParts(parts, count) {
  const all = [...Array(parts).keys()];
  while (all.length > count) all.splice(rand(0, all.length - 1), 1);
  return all;
}

function shadedQ(parts, count) {
  const shape = pick(SHAPES);
  const set = someParts(parts, count);
  const answer = `${count}/${parts}`;
  return {
    idPart: `shaded.${parts}.${shape}.${set.join('')}`, type: 'choice', picture: fractionShape(shape, parts, set),
    prompt: 'What fraction is shaded?', choices: fracChoices(answer, () => pick(ALL)), answer,
    hint: 'Count all the equal parts. Then count the shaded parts.',
    explanation: `${count} of the ${parts} equal parts ${count === 1 ? 'is' : 'are'} shaded, so ${answer} is shaded.`,
  };
}

function wholeQ(parts) {
  return {
    idPart: `whole.${parts}`, type: 'number', prompt: `How many ${NAMES[parts][1]} make a whole?`, answer: parts,
    hint: `Think of a cake cut into ${NAMES[parts][1]}.`, explanation: `${parts} ${NAMES[parts][1]} make a whole.`,
  };
}

// Is this really a half (third, quarter)? Only when the parts are equal.
function equalQ(parts) {
  const fair = Math.random() < 0.5;
  const at = rand(0, parts - 1);
  const shape = pick(['bar', 'square']);
  return {
    idPart: `equal.${parts}.${fair ? shape : 'uneven'}.${at}`, type: 'truefalse',
    picture: fair ? fractionShape(shape, parts, [at]) : unequalParts(parts, at),
    prompt: `One ${NAMES[parts][0]} is shaded.`, answer: fair,
    hint: `For ${NAMES[parts][1]}, all ${parts} parts must be the same size.`,
    explanation: fair ? `All ${parts} parts are the same size, so it is a ${NAMES[parts][0]}.` : `The parts are not the same size, so they are not ${NAMES[parts][1]}.`,
  };
}

function halvesQuarters(level) {
  const kind = pick(level <= 3.5 ? ['shaded', 'whole'] : ['shaded', 'shaded', 'shaded', 'equal', 'equal', 'whole']);
  if (kind === 'whole') return spoken(wholeQ(pick([2, 4])));
  if (kind === 'equal') return spoken(equalQ(pick([2, 4])));
  const [parts, count] = pick(level <= 3.5 ? [[2, 1], [4, 1]] : [[2, 1], [4, 1], [4, 1], [4, 3], [4, 3], [4, 2]]);
  return spoken(shadedQ(parts, count));
}

function thirds(level) {
  const kind = pick(level <= 3.5 ? ['shaded', 'whole'] : ['shaded', 'shaded', 'shaded', 'equal', 'whole', 'left']);
  if (kind === 'whole') return spoken(wholeQ(3));
  if (kind === 'equal') return spoken(equalQ(3));
  if (kind === 'left') {
    const eaten = pick([1, 2]);
    const food = pick(['pizza', 'cake', 'pie', 'bar of chocolate']);
    const answer = `${3 - eaten}/3`;
    return spoken({
      idPart: `left.${eaten}.${food.split(' ')[0]}`, type: 'choice', prompt: `You eat ${eaten}/3 of a ${food}. What fraction is left?`,
      choices: fracChoices(answer, () => pick(ALL)), answer, hint: '3 thirds make a whole.', explanation: `A whole is 3 thirds. Take away ${eaten} and ${3 - eaten} ${eaten === 2 ? 'is' : 'are'} left, which is ${answer}.`,
    });
  }
  // Mostly thirds, with some halves and quarters mixed in so the parts have to be counted.
  const [parts, count] = pick(level <= 3.5 ? [[3, 1], [3, 2]] : [[3, 1], [3, 2], [3, 1], [3, 2], [2, 1], [4, 1], [4, 3]]);
  return spoken(shadedQ(parts, count));
}

const steps = (whole, top, parts) => `${whole} shared into ${parts} equal parts is ${whole / parts} each${top > 1 ? `. ${top} of those parts make ${(whole / parts) * top}` : ''}.`;

function ofAmounts(level) {
  const [top, parts] = pick(level <= 3.5 ? [[1, 2]] : level <= 6.5 ? [[1, 2], [1, 4], [1, 3], [3, 4]] : [[2, 3], [1, 3], [3, 4], [1, 4]]);
  const whole = parts * rand(parts === 2 ? 2 : 1, parts === 2 ? 10 : band(level, 5, 6, 10));
  const answer = (whole / parts) * top;
  const things = Math.random() < 0.4 ? pick(SHARE) : null;
  return spoken({
    idPart: `of.${top}.${parts}.${whole}`, type: 'number', prompt: things ? `There are ${whole} ${things}. How many is ${top}/${parts} of them?` : `What is ${top}/${parts} of ${whole}?`, answer,
    hint: `Share ${whole} into ${parts} equal parts.${top > 1 ? ` Then count ${top} of the parts.` : ''}`, explanation: steps(whole, top, parts),
  });
}

function sameAsHalf(level) {
  const kind = pick(['amount', 'amount', 'picture', 'count', 'bigger', 'amount4']);
  if (kind === 'count') {
    const half = Math.random() < 0.5;
    return half ? { idPart: 'count.half', type: 'number', prompt: 'How many quarters make a half?', answer: 2, hint: 'Fold a piece of paper in half, then in half again.', explanation: '2 quarters make a half.' }
      : spoken({ idPart: 'count.top', type: 'number', prompt: '1/2 = ?/4', say: '1/2 is the same as how many quarters?', answer: 2, hint: 'Cut each half into 2 to make quarters.', explanation: '1/2 is the same as 2/4.' });
  }
  if (kind === 'picture') {
    const shape = pick(SHAPES);
    const set = someParts(4, 2);
    return spoken({
      idPart: `picture.${shape}.${set.join('')}`, type: 'choice', picture: fractionShape(shape, 4, set), prompt: '2/4 is shaded. What is the same as 2/4?',
      choices: fracChoices('1/2', () => pick(ALL)), answer: '1/2', hint: 'Is it more than half, less than half or just half?', explanation: '2 of the 4 parts is half of them, so 2/4 is the same as 1/2.',
    });
  }
  if (kind === 'bigger') {
    const [a, b] = pick([['1/2', '1/4'], ['3/4', '1/2'], ['3/4', '2/4'], ['2/4', '1/4']]);
    const big = Math.random() < 0.5;
    return spoken({
      idPart: `bigger.${a.replace('/', '')}.${b.replace('/', '')}.${big ? 'b' : 's'}`, type: 'choice', prompt: `Which is ${big ? 'bigger' : 'smaller'}: ${a} or ${b}?`,
      choices: Math.random() < 0.5 ? [a, b] : [b, a], answer: big ? a : b, hint: 'A half is the same as 2 quarters.', explanation: `${a} is bigger than ${b}.`,
    });
  }
  const whole = 4 * rand(1, band(level, 4, 8, 10));
  if (kind === 'amount4') {
    return spoken({
      idPart: `quarters.${whole}`, type: 'number', prompt: `What is 2/4 of ${whole}?`, answer: whole / 2,
      hint: '2/4 is the same as 1/2.', explanation: `2/4 is the same as 1/2, and half of ${whole} is ${whole / 2}.`,
    });
  }
  return spoken({
    idPart: `amount.${whole}`, type: 'number', prompt: `1/2 of ${whole} is ${whole / 2}. What is 2/4 of ${whole}?`, answer: whole / 2,
    hint: 'Are 1/2 and 2/4 the same?', explanation: `1/2 and 2/4 are the same, so the answer is ${whole / 2} too.`,
  });
}

// ---------- The topic list ----------

export const TIMES_FRACTIONS_Y2_TOPICS = [
  { key: 'y2.groups', year: 2, area: 'muldiv', name: 'Equal groups', make: equalGroups },
  { key: 'y2.table2', year: 2, area: 'muldiv', name: '2 times table', make: table(2) },
  { key: 'y2.table5', year: 2, area: 'muldiv', name: '5 times table', make: table(5) },
  { key: 'y2.table10', year: 2, area: 'muldiv', name: '10 times table', make: table(10) },
  { key: 'y2.sharing', year: 2, area: 'muldiv', name: 'Sharing and dividing', make: sharing },
  { key: 'y2.odd_even', year: 2, area: 'muldiv', name: 'Odd and even', make: oddEven },
  { key: 'y2.halves', year: 2, area: 'fractions', name: 'Halves and quarters', make: halvesQuarters },
  { key: 'y2.thirds', year: 2, area: 'fractions', name: 'Thirds', make: thirds },
  { key: 'y2.fraction_of', year: 2, area: 'fractions', name: 'Fractions of amounts', make: ofAmounts },
  { key: 'y2.same_half', year: 2, area: 'fractions', name: 'Two quarters and a half', make: sameAsHalf },
];
