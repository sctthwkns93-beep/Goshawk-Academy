// Maths topics, Year 3: Measurement. make(level) works as in number-y3.js.
import { rand, pick, shuffle, band, choices } from './helpers.js';
import { mmRuler, ruler, weighDial, jug, coins, clock, sidesShape } from '../pictures.js';

const FULL = { mm: 'millimetres', cm: 'centimetres', m: 'metres', g: 'grams', kg: 'kilograms', ml: 'millilitres', litres: 'litres' };
const litres = (x) => `${x} litre${x === 1 ? '' : 's'}`;
const withUnit = (x, u) => (u === 'litres' ? litres(x) : `${x} ${u}`);

// Two units that change into each other: [big, small, how many small make 1 big].
function convert(pairs, level) {
  const [big, small, by] = pick(pairs);
  const x = rand(1, band(level, 5, 9, 9));
  const kind = pick(level <= 3.5 ? ['down'] : ['down', 'up', 'mix']);
  const fact = `1 ${big.replace('litres', 'litre')} is ${by} ${small}.`;
  if (kind === 'up') return { idPart: `up.${big}.${x}`, type: 'number', prompt: `${x * by} ${small} = ? ${big}`, say: `How many ${FULL[big]} is ${x * by} ${FULL[small]}?`, answer: x, answerText: withUnit(x, big), hint: fact, explanation: `${fact} So ${x * by} ${small} is ${withUnit(x, big)}.` };
  if (kind === 'mix') {
    const extra = by === 1000 ? rand(1, 9) * 100 : by === 100 ? rand(1, 19) * 5 : rand(1, 9);
    const total = x * by + extra;
    return { idPart: `mix.${big}.${x}.${extra}`, type: 'number', prompt: `${withUnit(x, big)} and ${extra} ${small} = ? ${small}`, say: `How many ${FULL[small]} is ${x} ${FULL[big]} and ${extra} ${FULL[small]}?`, answer: total, answerText: `${total} ${small}`, hint: `${fact} Change the ${FULL[big]} first, then add the rest.`, explanation: `${withUnit(x, big)} is ${x * by} ${small}. ${x * by} + ${extra} = ${total} ${small}.` };
  }
  return { idPart: `down.${big}.${x}`, type: 'number', prompt: `${withUnit(x, big)} = ? ${small}`, say: `How many ${FULL[small]} is ${x} ${FULL[big]}?`, answer: x * by, answerText: `${x * by} ${small}`, hint: fact, explanation: `${fact} So ${withUnit(x, big)} is ${x * by} ${small}.` };
}

// Which is more, when the units are different?
function compareUnits(pairs) {
  const [big, small, by] = pick(pairs);
  const x = rand(1, 8);
  const y = x * by + pick([-1, 1]) * (by === 1000 ? pick([100, 200, 500]) : by === 100 ? pick([10, 20, 50]) : rand(1, 5));
  const [a, b] = [withUnit(x, big), `${y} ${small}`];
  const more = Math.random() < 0.6;
  const answer = (x * by > y) === more ? a : b;
  return { idPart: `compare.${big}.${x}.${y}.${more ? 'm' : 'l'}`, type: 'choice', prompt: `Which is ${more ? 'more' : 'less'}?`, choices: shuffle([a, b]), answer, hint: `Change them both to ${FULL[small]} first.`, explanation: `${a} is ${x * by} ${small}. ${b} is ${y > x * by ? 'more' : 'less'} than that.` };
}

function addMeasures(unit, things, level) {
  const step = band(level, 10, 5, 1);
  // Grams and millilitres are bigger numbers, so that the things weighed make sense.
  const heavy = unit !== 'cm';
  const a = heavy ? rand(30, 60) * 10 + step : rand(4, 60) * step + 20;
  const b = heavy ? rand(10, 28) * 10 + step : rand(2, 30) * step + 5;
  const [one, two] = pick(things);
  if (Math.random() < 0.5) return { idPart: `add.${unit}.${a}.${b}`, type: 'number', prompt: `${one} is ${a} ${unit}. ${two} is ${b} ${unit}. How many ${unit} altogether?`, answer: a + b, answerText: `${a + b} ${unit}`, hint: 'Add the two amounts.', explanation: `${a} + ${b} = ${a + b}, so it is ${a + b} ${unit}.` };
  const [p, q] = a > b ? [a, b] : [b + a, a];
  return { idPart: `diff.${unit}.${p}.${q}`, type: 'number', prompt: `${one} is ${p} ${unit}. ${two} is ${q} ${unit}. How many ${unit} is the difference?`, answer: p - q, answerText: `${p - q} ${unit}`, hint: 'Take the smaller amount away from the bigger one.', explanation: `${p} - ${q} = ${p - q}, so the difference is ${p - q} ${unit}.` };
}

const LONG = [['cm', 'mm', 10], ['m', 'cm', 100]];
function length(level) {
  const kind = pick(level <= 3.5 ? ['ruler', 'convert'] : ['ruler', 'ruler', 'convert', 'convert', 'compare', 'sum']);
  if (kind === 'convert') return convert(LONG, level);
  if (kind === 'compare') return compareUnits(LONG);
  if (kind === 'sum') return addMeasures('cm', [['A ribbon', 'A string'], ['A table', 'A shelf'], ['A snake', 'A lizard']], level);
  if (level <= 3.5) {
    const x = rand(2, 14);
    return { idPart: `cm.${x}`, type: 'number', picture: ruler(x), prompt: 'How long is it, in cm?', say: 'How long is the pencil, in centimetres?', answer: x, answerText: `${x} cm`, hint: 'Look at the number under the end of it.', explanation: `It ends at ${x}, so it is ${x} cm long.` };
  }
  let x; do { x = rand(12, 96); } while (x % 10 === 0);
  if (level <= 6.5 && Math.random() < 0.5) x = Math.floor(x / 10) * 10 + 5;
  return { idPart: `mm.${x}`, type: 'number', picture: mmRuler(x), prompt: 'How long is the strip, in mm?', say: 'The ruler is numbered in centimetres. How long is the strip, in millimetres?', answer: x, answerText: `${x} mm`, hint: 'Each number is 1 cm, which is 10 mm. Each small mark is 1 mm.', explanation: `It goes past ${Math.floor(x / 10)} cm, which is ${Math.floor(x / 10) * 10} mm, and ${x % 10} mm more. That is ${x} mm.` };
}

const HEAVY = [['kg', 'g', 1000]];
const HOLDS = [['litres', 'ml', 1000]];
function massCapacity(level) {
  const kind = pick(level <= 3.5 ? ['dial', 'jug', 'convert'] : ['dial', 'dial', 'jug', 'jug', 'convert', 'compare', 'sum']);
  const mass = Math.random() < 0.5;
  if (kind === 'convert') return convert(mass ? HEAVY : HOLDS, level);
  if (kind === 'compare') return compareUnits(mass ? HEAVY : HOLDS);
  if (kind === 'sum') return mass ? addMeasures('g', [['A bag of flour', 'A bag of nuts'], ['A melon', 'A mango']], level) : addMeasures('ml', [['A bottle of juice', 'A cup of water'], ['A jug of milk', 'A glass of squash']], level);
  if (kind === 'dial') {
    const [top, by, label, unit] = pick(level <= 3.5 ? [[10, 1, 5, 'kg'], [500, 100, 100, 'g']] : [[1000, 100, 500, 'g'], [500, 50, 100, 'g'], [200, 20, 100, 'g'], [20, 2, 10, 'kg'], [400, 50, 100, 'g']]);
    const x = rand(1, top / by - 1) * by;
    return { idPart: `dial.${top}.${by}.${x}`, type: 'number', picture: weighDial(x, top, by, label, unit), prompt: `How heavy is it, in ${unit}?`, say: `Look at the scales. How heavy is it, in ${FULL[unit]}?`, answer: x, answerText: `${x} ${unit}`, hint: `Work out what each small mark is worth. Here it is ${by} ${unit}.`, explanation: `Each mark is ${by} ${unit}, and the red needle is at ${x} ${unit}.` };
  }
  const [top, by, label] = pick(level <= 3.5 ? [[100, 10, 50], [500, 100, 100]] : [[1000, 100, 500], [500, 50, 100], [200, 20, 100], [400, 50, 100]]);
  const x = rand(1, top / by - 1) * by;
  return { idPart: `jug.${top}.${x}`, type: 'number', picture: jug(x, top, by, label), prompt: 'How much water, in ml?', say: 'How much water is in the jug, in millilitres?', answer: x, answerText: `${x} ml`, hint: `Work out what each small mark is worth. Here it is ${by} ml.`, explanation: `Each mark is ${by} ml, and the water is at ${x} ml.` };
}

// ---------- Money. Pounds and pence are kept apart (£3 and 45p), as Year 3 does not use decimals. ----------

const cash = (p) => { const l = Math.floor(p / 100); const r = p % 100; return l && r ? `£${l} and ${r}p` : l ? `£${l}` : `${r}p`; };
const GOODS = ['a comic', 'a ball', 'a kite', 'a puzzle', 'a torch', 'a paint set', 'a yo-yo', 'a book'];
function money(level) {
  const kind = pick(level <= 3.5 ? ['pence', 'add'] : ['pence', 'add', 'add', 'change', 'change', 'change', 'count']);
  const by = band(level, 10, 5, 5);
  if (kind === 'pence') {
    const x = rand(1, 5) * 100 + rand(1, 99 / by) * by;
    if (Math.random() < 0.5) return { idPart: `pence.${x}`, type: 'number', prompt: `How many pence is ${cash(x)}?`, answer: x, answerText: `${x}p`, hint: '£1 is 100p.', explanation: `£${Math.floor(x / 100)} is ${Math.floor(x / 100) * 100}p. Add ${x % 100}p to make ${x}p.` };
    return { idPart: `pounds.${x}`, type: 'choice', prompt: `What is ${x}p the same as?`, choices: choices(cash(x), () => cash(pick([x + 100, x - 100 || 50, x + 10, Math.floor(x / 100) * 10 + (x % 100) * 10]))), answer: cash(x), hint: 'Every 100p is £1.', explanation: `${x}p is ${cash(x)}.` };
  }
  if (kind === 'count') {
    const pounds = [2, 2, 1, 1].slice(rand(0, 2));
    const list = [50, 20, 20, 10, 5].filter(() => Math.random() < 0.6);
    if (!list.length) list.push(20);
    const total = pounds.reduce((a, b) => a + b, 0) * 100 + list.reduce((a, b) => a + b, 0);
    // Pound coins are described in words, and the pence are drawn.
    const l = pounds.reduce((a, b) => a + b, 0);
    return { idPart: `count.${l}.${list.join('.')}`, type: 'choice', picture: coins(list, 'p'), prompt: `You have £${l} and these coins. How much altogether?`, choices: choices(cash(total), () => cash(total + pick([-100, 100, -10, 10, -20, 20]))), answer: cash(total), hint: 'Add up the pence first. If they make 100p, that is another £1.', explanation: `The coins are ${total - l * 100}p, so with £${l} you have ${cash(total)}.` };
  }
  if (kind === 'add') {
    const a = rand(3, level <= 3.5 ? 12 : 60) * by + 100; const b = rand(3, level <= 3.5 ? 8 : 50) * by;
    const [p, q] = shuffle(GOODS);
    const total = a + b;
    return { idPart: `add.${a}.${b}`, type: 'choice', prompt: `${cap(p)} costs ${cash(a)}. ${cap(q)} costs ${cash(b)}. How much altogether?`, choices: choices(cash(total), () => cash(Math.max(5, total + pick([-100, 100, -10, 10, -20])))), answer: cash(total), hint: 'Add the pounds. Add the pence. 100p makes another £1.', explanation: `${cash(a)} add ${cash(b)} is ${cash(total)}.` };
  }
  const paid = pick([200, 500, 500, 1000]);
  const cost = rand(paid === 200 ? 12 : 21, paid / 5 - 5) * 5;
  const left = paid - cost;
  return { idPart: `change.${cost}.${paid}`, type: 'choice', prompt: `You buy ${pick(GOODS)} for ${cash(cost)}. You pay with ${paid === 200 ? 'a £2 coin' : paid === 500 ? 'a £5 note' : 'a £10 note'}. How much change?`, choices: choices(cash(left), () => cash(Math.max(5, left + pick([-100, 100, -10, 10, 20, -20])))), answer: cash(left), hint: 'Count on to the next whole pound. Then count on in pounds.', explanation: `£${paid / 100} take away ${cash(cost)} is ${cash(left)}.` };
}
const cap = (t) => t[0].toUpperCase() + t.slice(1);

// ---------- Time ----------

const hour = (h) => ((h + 11) % 12) + 1;
const two = (x) => String(x).padStart(2, '0');
const mins = (m) => `${m} minute${m === 1 ? '' : 's'}`;
export function timeText(h, m) {
  if (m === 0) return `${hour(h)} o'clock`;
  if (m === 15) return `quarter past ${hour(h)}`;
  if (m === 30) return `half past ${hour(h)}`;
  if (m === 45) return `quarter to ${hour(h + 1)}`;
  return m < 30 ? `${mins(m)} past ${hour(h)}` : `${mins(60 - m)} to ${hour(h + 1)}`;
}
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

function clocks(level) {
  if (level > 3.5 && Math.random() < 0.25) {
    const x = rand(1, 12);
    if (Math.random() < 0.5) return { idPart: `roman.${x}`, type: 'number', prompt: `On a clock, what number is ${ROMAN[x - 1]}?`, say: 'Look at the Roman numeral. What number is it?', answer: x, hint: 'I is 1, V is 5 and X is 10. A smaller one in front is taken away.', explanation: `${ROMAN[x - 1]} is ${x}.` };
    return { idPart: `numeral.${x}`, type: 'choice', prompt: `What is ${x} in Roman numerals?`, choices: choices(ROMAN[x - 1], () => ROMAN[Math.max(0, Math.min(11, x - 1 + pick([-3, -2, -1, 1, 2, 3])))]), answer: ROMAN[x - 1], hint: 'I is 1, V is 5 and X is 10.', explanation: `${x} is ${ROMAN[x - 1]}.` };
  }
  const roman = level > 3.5 && Math.random() < 0.4;
  const h = rand(1, 12);
  // Roman clocks keep to 5 minute steps. Other clocks go to the nearest minute.
  const m = level <= 3.5 || roman ? rand(0, 11) * 5 : rand(0, 59);
  const answer = timeText(h, m);
  return {
    idPart: `clock.${h}.${m}.${roman ? 'r' : 'a'}`, type: 'choice', picture: clock(h, m, roman), prompt: 'What time is it?',
    choices: choices(answer, () => timeText(pick([h, h, h + 1, h + 11]), pick([m, (60 - m) % 60, (m + 30) % 60, (m + 10) % 60, (m + 5) % 60]))), answer,
    hint: `The short hand shows the hour. The long hand shows the minutes. Each ${roman ? 'numeral' : 'number'} is 5 minutes${roman ? '' : ' and each small mark is 1 minute'}.`,
    explanation: m === 0 ? `The long hand is at the top, so it is ${answer}.` : `The long hand shows ${mins(m)} past${m > 30 ? `, which is ${mins(60 - m)} to the next hour` : ''}. It is ${answer}.`,
  };
}

const t12 = (h, m) => `${hour(h)}:${two(m)} ${h < 12 ? 'am' : 'pm'}`;
const t24 = (h, m) => `${two(h)}:${two(m)}`;
const DAY = [['eat breakfast', 7, 30], ['start school', 8, 50], ['have lunch', 12, 15], ['walk home from school', 15, 30], ['eat dinner', 17, 45], ['go to bed', 20, 0]];
function amPm(level) {
  const kind = pick(level <= 3.5 ? ['which', 'fact'] : ['to24', 'to24', 'to12', 'to12', 'which', 'fact']);
  if (kind === 'fact') {
    const [id, prompt, answer, wrong, explanation] = pick([
      ['noon', 'What do we call 12 o\'clock in the middle of the day?', 'noon', ['midnight', 'evening', 'morning'], 'Noon is 12 o\'clock in the middle of the day.'],
      ['midnight', 'What do we call 12 o\'clock at night?', 'midnight', ['noon', 'afternoon', 'morning'], 'Midnight is 12 o\'clock at night.'],
      ['am', 'Which times are am?', 'midnight to noon', ['noon to midnight', 'only the evening', 'only the afternoon'], 'am is from midnight to noon.'],
      ['pm', 'Which times are pm?', 'noon to midnight', ['midnight to noon', 'only the morning', 'only before breakfast'], 'pm is from noon to midnight.'],
      ['midnight24', 'What is midnight on a 24-hour clock?', '00:00', ['12:00', '20:00', '10:00'], 'A new day starts at 00:00.'],
    ]);
    return { idPart: `fact.${id}`, type: 'choice', prompt, choices: shuffle([answer, ...wrong]), answer, hint: 'am comes before the middle of the day. pm comes after.', explanation };
  }
  if (kind === 'which') {
    const [what, h, m] = pick(DAY);
    const am = h < 12;
    return { idPart: `which.${h}.${m}`, type: 'choice', prompt: `You ${what} at ${hour(h)}:${two(m)}. Is that am or pm?`, choices: ['am', 'pm'], answer: am ? 'am' : 'pm', hint: 'am is morning. pm is afternoon and evening.', explanation: `${am ? 'The morning is am' : 'After the middle of the day is pm'}, so it is ${t12(h, m)}.` };
  }
  const h = pick([rand(1, 11), rand(13, 23), rand(13, 23)]);
  const m = rand(0, 11) * 5;
  const to24 = kind === 'to24';
  const make = to24 ? t24 : t12;
  const answer = make(h, m);
  const wrong = () => make(pick([(h + 12) % 24, h < 13 ? h + 10 : h - 10, h < 23 ? h + 1 : 22, h > 1 ? h - 1 : 2]), m);
  return { idPart: `${kind}.${h}.${m}`, type: 'choice', prompt: to24 ? `What is ${t12(h, m)} on a 24-hour clock?` : `What is ${t24(h, m)} on a 12-hour clock?`, choices: choices(answer, wrong), answer, hint: to24 ? 'For pm times from 1 o\'clock, add 12 to the hour.' : 'If the hour is more than 12, take away 12. Then it is pm.', explanation: `${t12(h, m)} is ${t24(h, m)}.` };
}

const TIME_FACTS = [
  ['seconds', 'How many seconds are in 1 minute?', 60, '1 minute is 60 seconds.'], ['year', 'How many days are in a year that is not a leap year?', 365, 'Most years have 365 days.'],
  ['leap', 'How many days are in a leap year?', 366, 'A leap year has 366 days, one more than other years.'], ['months', 'How many months are in a year?', 12, 'A year has 12 months.'],
  ['april', 'How many days are in April?', 30, 'April, June, September and November have 30 days.'], ['june', 'How many days are in June?', 30, 'April, June, September and November have 30 days.'],
  ['july', 'How many days are in July?', 31, 'July has 31 days.'], ['december', 'How many days are in December?', 31, 'December has 31 days.'],
  ['february', 'How many days are in February in a leap year?', 29, 'February has 28 days, or 29 in a leap year.'],
];
const JOBS = ['Football', 'Swimming', 'A film', 'Art club', 'A party', 'A walk'];
function durations(level) {
  const kind = pick(level <= 3.5 ? ['fact', 'last'] : ['fact', 'last', 'last', 'end', 'end', 'convert', 'fastest']);
  if (kind === 'fact') { const [id, prompt, answer, explanation] = pick(TIME_FACTS); return { idPart: `fact.${id}`, type: 'number', prompt, answer, hint: 'This is one to remember.', explanation }; }
  if (kind === 'convert') {
    const m = rand(2, 5); const s = pick([0, 0, 10, 20, 30]);
    return { idPart: `secs.${m}.${s}`, type: 'number', prompt: `How many seconds is ${mins(m)}${s ? ` and ${s} seconds` : ''}?`, answer: m * 60 + s, hint: '1 minute is 60 seconds.', explanation: `${m} × 60 = ${m * 60}${s ? `, then add ${s} to get ${m * 60 + s}` : ''} seconds.` };
  }
  if (kind === 'fastest') {
    const names = shuffle(['Ava', 'Ben', 'Isla', 'Omar']).slice(0, 3);
    const base = rand(62, 100);
    const secs = shuffle([base, base + rand(3, 15), base + rand(18, 40)]);
    const show = (x, i) => (i === 0 ? `${Math.floor(x / 60)} min ${x % 60} s` : `${x} s`);
    const answer = names[secs.indexOf(base)];
    return { idPart: `fastest.${secs.join('.')}`, type: 'choice', prompt: `${names.map((n, i) => `${n}: ${show(secs[i], i)}`).join('. ')}. Who was fastest?`, say: `${names.map((n, i) => `${n} took ${i === 0 ? `${mins(Math.floor(secs[i] / 60))} and ${secs[i] % 60} seconds` : `${secs[i]} seconds`}`).join('. ')}. Who was fastest?`, choices: names, answer, hint: '1 minute is 60 seconds. The fastest takes the least time.', explanation: `${names[0]} took ${secs[0]} seconds. The shortest time is ${base} seconds, so ${answer} was fastest.` };
  }
  const h = rand(1, 10);
  const start = band(level, 0, rand(0, 8) * 5, rand(0, 11) * 5);
  const len = kind === 'end' ? rand(2, 11) * 5 : band(level, rand(2, 11) * 5, rand(2, 16) * 5, rand(3, 23) * 5);
  const total = h * 60 + start + len;
  const [eh, em] = [Math.floor(total / 60), total % 60];
  const at = (a, b) => `${hour(a)}:${two(b)}`;
  if (kind === 'last') return { idPart: `last.${h}.${start}.${len}`, type: 'number', prompt: `${pick(JOBS)} starts at ${at(h, start)} and ends at ${at(eh, em)}. How many minutes is that?`, answer: len, answerText: mins(len), hint: 'Count on to the next hour first. Then count the rest.', explanation: `From ${at(h, start)} to ${at(eh, em)} is ${len} minutes.` };
  const answer = at(eh, em);
  return { idPart: `end.${h}.${start}.${len}`, type: 'choice', prompt: `${pick(JOBS)} starts at ${at(h, start)} and lasts ${len} minutes. When does it end?`, choices: choices(answer, () => { const t = total + pick([-60, 60, -10, 10, 5, -5]); return at(Math.floor(t / 60), t % 60); }), answer, hint: 'Count on to the next hour first. Then add the rest.', explanation: `${len} minutes after ${at(h, start)} is ${answer}.` };
}

// ---------- Perimeter ----------

function perimeter(level) {
  const kind = pick(level <= 3.5 ? ['rect'] : ['rect', 'rect', 'square', 'triangle', 'lshape', 'half']);
  const hint = 'Perimeter is the distance all the way round. Add up every side.';
  const done = (id, points, sides, prompt = 'What is the perimeter, in cm?') => {
    const p = sides.reduce((a, b) => a + b, 0);
    return { idPart: `${id}.${sides.join('.')}`, type: 'number', picture: sidesShape(points, sides.map((x) => `${x} cm`)), prompt, say: 'What is the perimeter of this shape, in centimetres?', answer: p, answerText: `${p} cm`, hint, explanation: `${sides.join(' + ')} = ${p}, so the perimeter is ${p} cm.` };
  };
  const box = (w, h) => [[-w, -h], [w, -h], [w, h], [-w, h]];
  if (kind === 'triangle') { const a = rand(5, 12); const b = rand(5, 12); const c = rand(Math.abs(a - b) + 2, a + b - 2); return done('tri', [[-10, -46], [65, 42], [-65, 42]], [a, c, b]); }
  if (kind === 'lshape') {
    const [w, h] = [rand(6, 10), rand(6, 10)]; const [cw, ch] = [rand(2, w - 3), rand(2, h - 3)];
    return done('l', [[-85, -52], [-25, -52], [-25, 14], [95, 14], [95, 50], [-85, 50]], [w - cw, ch, cw, h - ch, w, h]);
  }
  if (kind === 'square') { const s = rand(3, band(level, 9, 12, 25)); return done('square', box(46, 46), [s, s, s, s]); }
  const h = rand(2, band(level, 5, 9, 15)); const w = h + rand(1, band(level, 5, 10, 20));
  if (kind === 'half') {
    return { ...done('half', box(85, 40), [w, h, w, h]), picture: sidesShape(box(85, 40), [`${w} cm`, `${h} cm`]), hint: 'The sides facing each other are the same length. Add all four sides.', explanation: `The other two sides are ${w} cm and ${h} cm. ${w} + ${h} + ${w} + ${h} = ${2 * (w + h)}.` };
  }
  return done('rect', box(85, 40), [w, h, w, h]);
}

// ---------- The topic list ----------

export const MEASURE_Y3_TOPICS = [
  { key: 'y3.length', year: 3, area: 'measure', name: 'Length', make: length },
  { key: 'y3.mass', year: 3, area: 'measure', name: 'Mass and capacity', make: massCapacity },
  { key: 'y3.money', year: 3, area: 'measure', name: 'Money and change', make: money },
  { key: 'y3.clock', year: 3, area: 'measure', name: 'Telling the time', make: clocks },
  { key: 'y3.am_pm', year: 3, area: 'measure', name: 'am, pm and 24-hour time', make: amPm },
  { key: 'y3.durations', year: 3, area: 'measure', name: 'How long things take', make: durations },
  { key: 'y3.perimeter', year: 3, area: 'measure', name: 'Perimeter', make: perimeter },
];
