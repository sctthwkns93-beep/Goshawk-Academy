// Maths topics, Year 2: Measurement. make(level) works as in number-y2.js.
import { rand, pick, shuffle, band, choices } from './helpers.js';
import { ruler, thermometer, jug, coins, clock } from '../pictures.js';

// ---------- Units ----------

// [thing, what is measured, best unit, a sensible size, a silly size in the other unit]
const THINGS = [
  ['a pencil', 'long', 'cm', '15 cm', '15 m'], ['a book', 'long', 'cm', '25 cm', '25 m'], ['your hand', 'long', 'cm', '12 cm', '12 m'], ['a spoon', 'long', 'cm', '18 cm', '18 m'],
  ['a bus', 'long', 'm', '11 m', '11 cm'], ['a swimming pool', 'long', 'm', '25 m', '25 cm'], ['a football pitch', 'long', 'm', '90 m', '90 cm'], ['a house', 'tall', 'm', '8 m', '8 cm'], ['a tree', 'tall', 'm', '10 m', '10 cm'], ['a mug', 'tall', 'cm', '10 cm', '10 m'],
  ['an apple', 'heavy', 'g', '100 g', '100 kg'], ['a strawberry', 'heavy', 'g', '20 g', '20 kg'], ['an egg', 'heavy', 'g', '60 g', '60 kg'], ['a letter', 'heavy', 'g', '10 g', '10 kg'],
  ['a dog', 'heavy', 'kg', '20 kg', '20 g'], ['a child', 'heavy', 'kg', '25 kg', '25 g'], ['a bicycle', 'heavy', 'kg', '10 kg', '10 g'], ['a full suitcase', 'heavy', 'kg', '18 kg', '18 g'],
  ['a teaspoon', 'hold', 'ml', '5 ml', '5 litres'], ['a cup', 'hold', 'ml', '200 ml', '200 litres'], ['an egg cup', 'hold', 'ml', '40 ml', '40 litres'],
  ['a bucket', 'hold', 'litres', '8 litres', '8 ml'], ['a bath', 'hold', 'litres', '80 litres', '80 ml'], ['a fish tank', 'hold', 'litres', '60 litres', '60 ml'],
];
const FULL = { cm: 'centimetres', m: 'metres', g: 'grams', kg: 'kilograms', ml: 'millilitres', litres: 'litres' };
const UNITS_FOR = { long: ['cm', 'm'], tall: ['cm', 'm'], heavy: ['g', 'kg'], hold: ['ml', 'litres'] };
const ASKS = { long: (t) => `how long ${t} is`, tall: (t) => `how tall ${t} is`, heavy: (t) => `how heavy ${t} is`, hold: (t) => `how much ${t} holds` };
const ABOUT = { long: (t) => `About how long is ${t}?`, tall: (t) => `About how tall is ${t}?`, heavy: (t) => `About how heavy is ${t}?`, hold: (t) => `About how much does ${t} hold?` };
const WHY = { cm: 'Use centimetres for short things.', m: 'Use metres for long or tall things.', g: 'Use grams for light things.', kg: 'Use kilograms for heavy things.', ml: 'Use millilitres for small amounts.', litres: 'Use litres for big amounts.' };

function units(level) {
  const [thing, kind, unit, right, silly] = pick(THINGS);
  const id = thing.replace(/^(a|an|your) /, '').replace(/ /g, '-');
  const ask = pick(level <= 3.5 ? ['unit'] : ['unit', 'about', 'compare']);
  if (ask === 'compare') {
    const u = pick(['cm', 'm', 'g', 'kg', 'ml']);
    const a = rand(11, 99);
    let b; do { b = pick([(a % 10) * 10 + Math.floor(a / 10), a + rand(-9, 9), a]); } while (b < 10 || b > 99);
    const answer = a > b ? '>' : a < b ? '<' : '=';
    return {
      idPart: `compare.${u}.${a}.${b}`, type: 'choice', prompt: `${a} ${u} ? ${b} ${u}`, say: `Which sign goes between ${a} ${FULL[u]} and ${b} ${FULL[u]}?`,
      choices: ['<', '=', '>'], answer, answerText: `${a} ${u} ${answer} ${b} ${u}`, hint: 'The wide, open side points to the bigger one.',
      explanation: a === b ? 'The two are the same.' : `${Math.max(a, b)} ${u} is more than ${Math.min(a, b)} ${u}.`,
    };
  }
  if (ask === 'about') {
    return {
      idPart: `about.${id}`, type: 'choice', prompt: ABOUT[kind](thing), choices: shuffle([right, silly]), answer: right,
      hint: `Think about what is bigger: 1 ${UNITS_FOR[kind][0]} or 1 ${UNITS_FOR[kind][1].replace('litres', 'litre')}.`, explanation: `${WHY[unit]} ${right} is about right.`,
    };
  }
  const others = Object.keys(FULL).filter((u) => !UNITS_FOR[kind].includes(u));
  return {
    idPart: `unit.${id}`, type: 'choice', prompt: `What would you use to measure ${ASKS[kind](thing)}?`,
    choices: shuffle([...UNITS_FOR[kind], pick(others)]).map((u) => FULL[u]), answer: FULL[unit],
    hint: kind === 'heavy' ? 'Grams and kilograms tell you how heavy.' : kind === 'hold' ? 'Millilitres and litres tell you how much it holds.' : 'Centimetres and metres tell you how long or tall.',
    explanation: WHY[unit],
  };
}

function scales(level) {
  const kind = pick(['ruler', 'warm', 'jug']);
  if (kind === 'ruler') {
    const x = rand(2, band(level, 10, 14, 14));
    const thing = pick(['pencil', 'crayon', 'ribbon']);
    return {
      idPart: `ruler.${x}`, type: 'number', picture: ruler(x), prompt: 'How long is it, in cm?', say: `How long is the ${thing}, in centimetres?`, answer: x, answerText: `${x} cm`,
      hint: 'Look at the number under the end of it.', explanation: `It starts at 0 and ends at ${x}, so it is ${x} cm long.`,
    };
  }
  if (kind === 'warm') {
    const by = band(level, 10, 5, 2);
    const x = rand(1, Math.floor(40 / by) - 1) * by;
    return {
      idPart: `warm.${by}.${x}`, type: 'number', picture: thermometer(x, by), prompt: 'How warm is it, in °C?', say: 'What is the temperature, in degrees Celsius?', answer: x, answerText: `${x}°C`,
      hint: `Look at the top of the red part. Each mark is ${by} degrees.`, explanation: `The red part goes up to ${x}, so it is ${x}°C.`,
    };
  }
  const [top, by, label] = pick(level <= 3.5 ? [[10, 1, 2], [100, 10, 50]] : [[10, 1, 5], [20, 2, 10], [50, 5, 10], [100, 10, 50]]);
  const x = rand(1, top / by - 1) * by;
  const unit = top <= 20 ? 'litres' : 'ml';
  return {
    idPart: `jug.${top}.${x}`, type: 'number', picture: jug(x, top, by, label), prompt: `How much water, in ${unit}?`, say: `How much water is there, in ${FULL[unit]}?`, answer: x, answerText: `${x} ${unit}`,
    hint: `Each mark is ${by} more.`, explanation: `The water is at ${x}, so there ${x === 1 ? 'is 1 litre' : `are ${x} ${unit}`}.`,
  };
}

// ---------- Money (coins in pence, or pounds written with £, never mixed) ----------

const PENCE = [50, 20, 10, 5, 2, 1];
const POUNDS = [10, 5, 2, 1]; // two notes and two coins
const sum = (list) => list.reduce((a, b) => a + b, 0);
const listed = (list, unit) => list.map((c) => (unit === 'p' ? `${c}p` : `£${c}`)).join(' + ');
function handful(from, count, most) {
  let list;
  do { list = Array.from({ length: count }, () => pick(from)); } while (sum(list) > most);
  return list.sort((a, b) => b - a);
}

function money(level) {
  const kind = pick(level <= 3.5 ? ['count'] : ['count', 'count', 'pounds', 'make', 'more']);
  if (kind === 'count') {
    const list = handful(level <= 3.5 ? [10, 5, 2, 1] : PENCE, rand(2, band(level, 3, 4, 5)), 99);
    return {
      idPart: `count.${list.join('.')}`, type: 'number', picture: coins(list, 'p'), prompt: 'How many pence is this?', say: `The coins are ${list.map((c) => `${c}p`).join(', ')}. How many pence is this altogether?`,
      answer: sum(list), answerText: `${sum(list)}p`, hint: 'Start with the biggest coin. Then add the others.', explanation: `${listed(list, 'p')} = ${sum(list)}p.`,
    };
  }
  if (kind === 'pounds') {
    const list = handful(POUNDS, rand(2, band(level, 3, 4, 5)), 50);
    return {
      idPart: `pounds.${list.join('.')}`, type: 'number', picture: coins(list, '£'), prompt: 'How many pounds is this?', say: 'Look at the notes and coins. How many pounds is this altogether?',
      answer: sum(list), answerText: `£${sum(list)}`, hint: 'Start with the biggest. Then add the others.', explanation: `${listed(list, '£')} = £${sum(list)}.`,
    };
  }
  if (kind === 'more') {
    const a = handful(PENCE, 2, 99);
    let b; do { b = handful([20, 10, 5, 2, 1], 3, 99); } while (sum(b) === sum(a));
    const most = sum(a) > sum(b) ? a : b;
    return {
      idPart: `more.${a.join('.')}_${b.join('.')}`, type: 'choice', prompt: 'Which is more money?', choices: shuffle([listed(a, 'p'), listed(b, 'p')]), answer: listed(most, 'p'),
      hint: 'Add each one up. More coins does not always mean more money.', explanation: `${listed(a, 'p')} = ${sum(a)}p and ${listed(b, 'p')} = ${sum(b)}p.`,
    };
  }
  const list = handful(PENCE, 3, 99);
  const answer = listed(list, 'p');
  return {
    idPart: `make.${list.join('.')}`, type: 'choice', prompt: `Which coins make ${sum(list)}p?`,
    choices: choices(answer, () => { const w = handful(PENCE, 3, 99); return sum(w) === sum(list) ? 'NaN' : listed(w, 'p'); }, 3), answer,
    hint: 'Add up the coins, starting with the biggest.', explanation: `${answer} = ${sum(list)}p.`,
  };
}

const SHOP = ['a sticker', 'an apple', 'a rubber', 'a biscuit', 'a pencil', 'a badge', 'a balloon', 'a lolly'];
function change(level) {
  const paid = pick(band(level, [10, 20], [20, 50, 50, 100], [50, 100]));
  const by = level <= 3.5 ? 1 : paid === 100 ? pick([10, 5]) : level <= 6.5 && paid === 50 ? pick([5, 1]) : 1;
  const price = rand(1, paid / by - 1) * by;
  const answer = paid - price;
  const with_ = paid === 100 ? 'a £1 coin' : `a ${paid}p coin`;
  return {
    idPart: `change.${price}.${paid}`, type: 'number', prompt: `You buy ${pick(SHOP)} for ${price}p. You pay with ${with_}. How many pence change?`, answer, answerText: `${answer}p`,
    hint: `${paid === 100 ? '£1 is 100p. ' : ''}Count on from ${price} to ${paid}.`, explanation: `${paid}p - ${price}p = ${answer}p.`,
  };
}

// ---------- Time ----------

const hour = (h) => ((h + 11) % 12) + 1;
export function timeWords(h, m) {
  if (m === 0) return `${hour(h)} o'clock`;
  if (m === 15) return `quarter past ${hour(h)}`;
  if (m === 30) return `half past ${hour(h)}`;
  if (m === 45) return `quarter to ${hour(h + 1)}`;
  return m < 30 ? `${m} past ${hour(h)}` : `${60 - m} to ${hour(h + 1)}`;
}

function clocks(level) {
  const h = rand(1, 12);
  const m = band(level, pick([0, 30]), pick([rand(0, 11) * 5, 15, 45]), rand(0, 11) * 5);
  if (level > 3.5 && Math.random() < 0.2) {
    const at = rand(1, 11);
    return {
      idPart: `hand.${at}`, type: 'number', prompt: `The long hand is on ${at}. How many minutes past is that?`, answer: at * 5,
      hint: 'Count in 5s round the clock, starting from 1.', explanation: `${at} × 5 = ${at * 5}, so it is ${at * 5} minutes past.`,
    };
  }
  const answer = timeWords(h, m);
  return {
    idPart: `clock.${h}.${m}`, type: 'choice', picture: clock(h, m), prompt: 'What time is it?',
    choices: choices(answer, () => timeWords(pick([h, h, h + 1, h + 11]), pick([m, (60 - m) % 60, (m + 30) % 60, (m + 5) % 60]))), answer,
    hint: 'The short hand shows the hour. The long hand shows the minutes. Count round in 5s.',
    explanation: m === 0 ? `The long hand is on 12, so it is ${answer}.` : `The long hand is on ${m / 5}, which is ${m} minutes past${m > 30 ? ` and ${60 - m} minutes to the next hour` : ''}. It is ${answer}.`,
  };
}

const FACTS = [
  ['minutes.hour', 'How many minutes are in 1 hour?', 60, '1 hour is 60 minutes.'],
  ['hours.day', 'How many hours are in 1 day?', 24, '1 day is 24 hours.'],
  ['minutes.half', 'How many minutes are in half an hour?', 30, 'Half of 60 minutes is 30 minutes.'],
  ['minutes.quarter', 'How many minutes are in a quarter of an hour?', 15, 'A quarter of 60 minutes is 15 minutes.'],
  ['days.week', 'How many days are in 1 week?', 7, '1 week is 7 days.'],
  ['seconds.minute', 'How many seconds are in 1 minute?', 60, '1 minute is 60 seconds.'],
];
// Every length in minutes, so any two can be compared. No two are equal.
const LENGTHS = [['5 minutes', 5], ['10 minutes', 10], ['20 minutes', 20], ['half an hour', 30], ['45 minutes', 45], ['1 hour', 60], ['90 minutes', 90], ['2 hours', 120], ['1 day', 1440], ['30 hours', 1800], ['2 days', 2880]];
const DOING = ['Football', 'Swimming', 'A film', 'A party', 'A walk', 'Art club'];

function timePassing(level) {
  const kind = pick(level <= 3.5 ? ['fact', 'hours'] : ['fact', 'hours', 'longer', 'longer', 'mins', 'end']);
  if (kind === 'fact') {
    const [id, prompt, answer, explanation] = pick(FACTS);
    return { idPart: `fact.${id}`, type: 'number', prompt, answer, hint: 'This is one to remember.', explanation };
  }
  if (kind === 'longer') {
    const i = rand(0, LENGTHS.length - 2);
    const j = Math.min(LENGTHS.length - 1, i + rand(1, 3));
    const long = Math.random() < 0.5;
    const answer = LENGTHS[long ? j : i][0];
    return {
      idPart: `longer.${i}.${j}.${long ? 'l' : 's'}`, type: 'choice', prompt: `Which is ${long ? 'longer' : 'shorter'}?`, choices: shuffle([LENGTHS[i][0], LENGTHS[j][0]]), answer,
      hint: '1 hour is 60 minutes. 1 day is 24 hours.', explanation: `${LENGTHS[j][0]} is longer than ${LENGTHS[i][0]}.`,
    };
  }
  if (kind === 'mins') {
    const extra = rand(1, 8) * 5;
    return {
      idPart: `mins.${extra}`, type: 'number', prompt: `How many minutes is 1 hour and ${extra} minutes?`, answer: 60 + extra,
      hint: '1 hour is 60 minutes. Add the rest.', explanation: `60 + ${extra} = ${60 + extra} minutes.`,
    };
  }
  const h = rand(1, 11);
  if (kind === 'end') {
    const m = pick([15, 30, 45]);
    const answer = timeWords(h, m);
    return {
      idPart: `end.${h}.${m}`, type: 'choice', prompt: `${pick(DOING)} starts at ${h} o'clock and lasts ${m} minutes. When does it end?`,
      choices: choices(answer, () => timeWords(pick([h, h + 1]), pick([0, 15, 30, 45]))), answer,
      hint: `Start at ${h} o'clock and move the long hand on.`, explanation: `${m} minutes after ${h} o'clock is ${answer}.`,
    };
  }
  const lasts = rand(2, 4);
  const answer = `${hour(h + lasts)} o'clock`;
  return {
    idPart: `hours.${h}.${lasts}`, type: 'choice', prompt: `It is ${h} o'clock. What time will it be in ${lasts} hours?`,
    choices: choices(answer, () => `${hour(h + lasts + pick([-2, -1, 1, 2, 6]))} o'clock`), answer,
    hint: `Count on ${lasts} hours from ${h}.`, explanation: `${lasts} hours after ${h} o'clock is ${answer}.`,
  };
}

// ---------- The topic list ----------

export const MEASURE_Y2_TOPICS = [
  { key: 'y2.units', year: 2, area: 'measure', name: 'Choosing units', make: units },
  { key: 'y2.scales', year: 2, area: 'measure', name: 'Reading scales', make: scales },
  { key: 'y2.coins', year: 2, area: 'measure', name: 'Coins and notes', make: money },
  { key: 'y2.change', year: 2, area: 'measure', name: 'Giving change', make: change },
  { key: 'y2.clock', year: 2, area: 'measure', name: 'Telling the time', make: clocks },
  { key: 'y2.time', year: 2, area: 'measure', name: 'Minutes, hours and days', make: timePassing },
];
