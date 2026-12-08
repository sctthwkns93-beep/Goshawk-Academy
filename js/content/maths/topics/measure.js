// Maths topics, Years 4 and 5: Measurement (units, money, time, perimeter, area, volume).
import { rand, pick, n, band, choices } from './helpers.js';
import { clock, labelledRectangle, gridShape, lShape } from '../pictures.js';

// ---------- Converting units ----------

const CONVERSIONS = [
  { big: 'km', small: 'm', by: 1000, bigName: 'kilometres', smallName: 'metres' },
  { big: 'kg', small: 'g', by: 1000, bigName: 'kilograms', smallName: 'grams' },
  { big: 'l', small: 'ml', by: 1000, bigName: 'litres', smallName: 'millilitres' },
  { big: 'm', small: 'cm', by: 100, bigName: 'metres', smallName: 'centimetres' },
  { big: 'cm', small: 'mm', by: 10, bigName: 'centimetres', smallName: 'millimetres' },
  { big: 'hours', small: 'minutes', by: 60, bigName: 'hours', smallName: 'minutes', time: true },
  { big: 'minutes', small: 'seconds', by: 60, bigName: 'minutes', smallName: 'seconds', time: true },
  { big: 'weeks', small: 'days', by: 7, bigName: 'weeks', smallName: 'days', time: true },
  { big: 'years', small: 'months', by: 12, bigName: 'years', smallName: 'months', time: true },
];

function convert(year) {
  return (level) => {
    const c = pick(CONVERSIONS);
    const toSmall = Math.random() < 0.5;
    const decimal = !c.time && level >= (year === 5 ? 4 : 7);
    let bigValue;
    if (decimal) bigValue = rand(11, 99) / 10;
    else bigValue = rand(1, band(level, 5, 12, 20));
    let smallValue = Math.round(bigValue * c.by * 1000) / 1000;
    if (!toSmall && !decimal && level >= 6 && !c.time) {
      // Mixed answer such as 3,450 m = 3.45 km
      smallValue = rand(c.by + 1, c.by * 9);
      bigValue = smallValue / c.by;
    }
    const unitsSmall = c.time ? c.smallName : c.small;
    const unitsBig = c.time ? c.bigName : c.big;
    if (toSmall) {
      return {
        idPart: `${c.big}.${bigValue}`, type: 'number', decimals: true,
        prompt: `${n(bigValue)} ${unitsBig} = ? ${unitsSmall}`, say: `How many ${c.smallName} are in ${n(bigValue)} ${c.bigName}?`, answer: smallValue,
        hint: `There are ${n(c.by)} ${c.smallName} in 1 ${c.bigName.replace(/s$/, '')}.`,
        explanation: `${n(bigValue)} × ${n(c.by)} = ${n(smallValue)}, so ${n(bigValue)} ${unitsBig} = ${n(smallValue)} ${unitsSmall}.`,
      };
    }
    const answer = Math.round(bigValue * 1000) / 1000;
    return {
      idPart: `${c.small}.${smallValue}`, type: 'number', decimals: true,
      prompt: `${n(smallValue)} ${unitsSmall} = ? ${unitsBig}`, say: `How many ${c.bigName} is ${n(smallValue)} ${c.smallName}?`, answer,
      hint: `Divide by ${n(c.by)}, because ${n(c.by)} ${c.smallName} make 1 ${c.bigName.replace(/s$/, '')}.`,
      explanation: `${n(smallValue)} ÷ ${n(c.by)} = ${n(answer)}, so ${n(smallValue)} ${unitsSmall} = ${n(answer)} ${unitsBig}.`,
    };
  };
}

// ---------- Money ----------

function pounds(p) { return `£${(p / 100).toFixed(2)}`; }
const ITEMS = ['a book', 'a toy car', 'a sandwich', 'a football', 'some paint', 'a comic', 'a lunchbox', 'a kite', 'a pencil case', 'a box of crayons'];

function money(year) {
  return (level) => {
    const r = Math.random();
    if (r < 0.4) {
      const price = rand(band(level, 1, 10, 20), band(level, 9, 40, year === 5 ? 180 : 95)) * 5;
      const paid = [100, 200, 500, 1000, 2000].find((v) => v > price) || 2000;
      const change = paid - price;
      return {
        idPart: `change.${price}.${paid}`, type: 'number', decimals: true,
        prompt: `You buy ${pick(ITEMS)} for ${pounds(price)} and pay with a ${pounds(paid).replace('.00', '')} ${paid >= 500 ? 'note' : 'coin'}. How much change do you get, in pounds?`,
        answer: change / 100, answerText: pounds(change),
        hint: `Count on from ${pounds(price)} to ${pounds(paid).replace('.00', '')}.`,
        explanation: `${pounds(paid)} - ${pounds(price)} = ${pounds(change)}.`,
      };
    }
    if (r < 0.7) {
      const a = rand(10, band(level, 99, 300, 900));
      const b = rand(10, band(level, 99, 300, 900));
      return {
        idPart: `total.${a}.${b}`, type: 'number', decimals: true,
        prompt: `${pounds(a)} + ${pounds(b)} = ? (in pounds)`, say: `What is ${pounds(a)} add ${pounds(b)}?`,
        answer: (a + b) / 100, answerText: pounds(a + b),
        hint: 'Add the pounds, then the pence. 100p makes £1.',
        explanation: `${pounds(a)} + ${pounds(b)} = ${pounds(a + b)}.`,
      };
    }
    const p = rand(101, band(level, 999, 2999, 9999));
    const toPence = Math.random() < 0.5;
    return toPence ? {
      idPart: `topence.${p}`, type: 'number', prompt: `How many pence is ${pounds(p)}?`, answer: p, answerText: `${p}p`,
      hint: 'There are 100p in £1.', explanation: `${pounds(p)} = ${p}p.`,
    } : {
      idPart: `topounds.${p}`, type: 'number', decimals: true, prompt: `Write ${p}p in pounds.`, answer: p / 100, answerText: pounds(p),
      hint: 'Divide by 100 to change pence into pounds.', explanation: `${p}p = ${pounds(p)}.`,
    };
  };
}

// ---------- Time ----------

function two(x) { return String(x).padStart(2, '0'); }
function twelveHour(h, m) { const hh = h % 12 || 12; return `${hh}:${two(m)} ${h < 12 ? 'am' : 'pm'}`; }
function twentyFour(h, m) { return `${two(h)}:${two(m)}`; }
function inWords(h, m) {
  const hh = h % 12 || 12;
  const next = (h + 1) % 12 || 12;
  if (m === 0) return `${hh} o'clock`;
  if (m === 15) return `quarter past ${hh}`;
  if (m === 30) return `half past ${hh}`;
  if (m === 45) return `quarter to ${next}`;
  return m < 30 ? `${m} minutes past ${hh}` : `${60 - m} minutes to ${next}`;
}

function readClock(level) {
  const h = rand(1, 12);
  const m = band(level, pick([0, 15, 30, 45]), rand(0, 11) * 5, rand(0, 59));
  const roman = level >= 6 && Math.random() < 0.4;
  const answer = inWords(h, m);
  return {
    idPart: `clock.${h}.${m}.${roman ? 'r' : 'a'}`, type: 'choice', picture: clock(h, m, roman),
    prompt: 'What time does the clock show?',
    choices: choices(answer, () => inWords(pick([h, h % 12 + 1, (h + 10) % 12 + 1]), pick([m, (m + 5) % 60, (60 - m) % 60, (m + 30) % 60]))), answer,
    hint: 'The short hand shows the hour. The long hand shows the minutes: each number is 5 minutes.',
    explanation: `The short hand is near ${h} and the long hand shows ${m} minutes. It is ${answer}.`,
  };
}

function clock24(level) {
  const h = rand(0, 23);
  const m = band(level, pick([0, 30]), rand(0, 11) * 5, rand(0, 59));
  const to24 = Math.random() < 0.5;
  const answer = to24 ? twentyFour(h, m) : twelveHour(h, m);
  const wrong = () => {
    const wh = pick([h, (h + 12) % 24, (h + 1) % 24, (h + 23) % 24]);
    const wm = pick([m, (m + 15) % 60]);
    return to24 ? twentyFour(wh, wm) : twelveHour(wh, wm);
  };
  return {
    idPart: `${to24 ? 'to24' : 'to12'}.${h}.${m}`, type: 'choice',
    prompt: to24 ? `Write ${twelveHour(h, m)} as a 24-hour time.` : `Write ${twentyFour(h, m)} as a 12-hour time.`,
    choices: choices(answer, wrong), answer,
    hint: 'For pm times, add 12 to the hour to get the 24-hour time. Midnight is 00:00.',
    explanation: `${twelveHour(h, m)} is ${twentyFour(h, m)} in 24-hour time.`,
  };
}

function durations(level) {
  const sh = rand(8, 18);
  const sm = band(level, pick([0, 30]), rand(0, 11) * 5, rand(0, 59));
  const len = band(level, pick([30, 60, 90]), rand(4, 20) * 5, rand(20, 190));
  const total = sh * 60 + sm + len;
  const eh = Math.floor(total / 60) % 24;
  const em = total % 60;
  const lenText = len >= 60 ? `${Math.floor(len / 60)} hour${len >= 120 ? 's' : ''}${len % 60 ? ` and ${len % 60} minutes` : ''}` : `${len} minutes`;
  const answer = twentyFour(eh, em);
  return {
    idPart: `dur.${sh}.${sm}.${len}`, type: 'choice',
    prompt: `A film starts at ${twentyFour(sh, sm)} and lasts ${lenText}. What time does it finish?`,
    choices: choices(answer, () => { const t = total + pick([-60, 60, -10, 10, -30, 30]); return twentyFour(Math.floor(t / 60) % 24, t % 60); }), answer,
    hint: 'Add the hours first, then the minutes. 60 minutes make an hour.',
    explanation: `${twentyFour(sh, sm)} plus ${lenText} is ${answer}.`,
  };
}

// ---------- Perimeter, area and volume ----------

function perimeter(year) {
  return (level) => {
    if (year === 5 && level >= 5) {
      const W = rand(6, 14); const H = rand(5, 10); const cw = rand(2, W - 3); const ch = rand(2, H - 2);
      const p = 2 * (W + H);
      return {
        idPart: `l.${W}.${H}.${cw}.${ch}`, type: 'number', picture: lShape(W, H, cw, ch), answer: p, answerText: `${p} cm`,
        prompt: 'What is the perimeter of this shape?',
        hint: 'Work out any missing sides first, then add all the sides together.',
        explanation: `The sides are ${W - cw}, ${ch}, ${cw}, ${H - ch}, ${W} and ${H}. Together that is ${p} cm.`,
      };
    }
    const w = rand(2, band(level, 9, 15, 25));
    const h = rand(2, band(level, 6, 10, 15));
    const p = 2 * (w + h);
    return {
      idPart: `rect.${w}.${h}`, type: 'number', picture: labelledRectangle(w, h), answer: p, answerText: `${p} cm`,
      prompt: 'What is the perimeter of this rectangle?',
      hint: 'Perimeter is the distance all the way round. A rectangle has two of each side.',
      explanation: `${w} + ${h} + ${w} + ${h} = ${p} cm.`,
    };
  };
}

function areaCount(level) {
  const cols = 8;
  const rows = 6;
  const w = rand(2, 6);
  const h = rand(2, 5);
  const cells = [];
  for (let r = 0; r < h; r += 1) for (let c = 0; c < w; c += 1) cells.push([c + 1, r + 1]);
  if (level >= 4) {
    // Make an L shape by removing a corner block.
    const cw = rand(1, w - 1); const ch = rand(1, h - 1);
    for (let i = cells.length - 1; i >= 0; i -= 1) if (cells[i][0] > w - cw && cells[i][1] <= ch) cells.splice(i, 1);
  }
  const count = new Set(cells.map((c) => c.join(','))).size;
  return {
    idPart: `count.${w}.${h}.${count}`, type: 'number', picture: gridShape(cols, rows, cells), answer: count, answerText: `${count} squares`,
    prompt: 'Each square is 1 square centimetre. What is the area of the shaded shape?',
    hint: 'Count the shaded squares carefully, row by row.',
    explanation: `There are ${count} shaded squares, so the area is ${count} square centimetres.`,
  };
}

function areaCalc(level) {
  if (level >= 6) {
    const W = rand(6, 12); const H = rand(5, 10); const cw = rand(2, W - 3); const ch = rand(2, H - 2);
    const a = W * H - cw * ch;
    return {
      idPart: `l.${W}.${H}.${cw}.${ch}`, type: 'number', picture: lShape(W, H, cw, ch), answer: a, answerText: `${a} cm²`,
      prompt: 'What is the area of this shape in square centimetres?',
      hint: 'Split the shape into two rectangles, find each area, then add them.',
      explanation: `The whole rectangle is ${W} × ${H} = ${W * H}. Take away the missing corner, ${cw} × ${ch} = ${cw * ch}. ${W * H} - ${cw * ch} = ${a} cm².`,
    };
  }
  const w = rand(2, band(level, 9, 12, 15));
  const h = rand(2, band(level, 6, 9, 12));
  return {
    idPart: `rect.${w}.${h}`, type: 'number', picture: labelledRectangle(w, h), answer: w * h, answerText: `${w * h} cm²`,
    prompt: 'What is the area of this rectangle in square centimetres?',
    hint: 'Area of a rectangle = length × width.',
    explanation: `${w} × ${h} = ${w * h} cm².`,
  };
}

function volume(level) {
  const l = rand(2, band(level, 4, 6, 10));
  const w = rand(2, band(level, 3, 5, 8));
  const h = rand(1, band(level, 3, 5, 6));
  const v = l * w * h;
  return {
    idPart: `cuboid.${l}.${w}.${h}`, type: 'number', answer: v, answerText: `${v} cm³`,
    prompt: `A box is ${l} cm long, ${w} cm wide and ${h} cm high. How many 1 cm cubes would fill it?`,
    hint: 'Find how many cubes cover the bottom layer, then multiply by the number of layers.',
    explanation: `Bottom layer: ${l} × ${w} = ${l * w} cubes. ${h} layers: ${l * w} × ${h} = ${v}. The volume is ${v} cm³.`,
  };
}

export const MEASURE_TOPICS = [
  { key: 'y4.convert', year: 4, area: 'measure', name: 'Converting units', make: convert(4) },
  { key: 'y4.money', year: 4, area: 'measure', name: 'Money', make: money(4) },
  { key: 'y4.clocks', year: 4, area: 'measure', name: 'Reading clocks', make: readClock },
  { key: 'y4.time24', year: 4, area: 'measure', name: '12-hour and 24-hour time', make: clock24 },
  { key: 'y4.perimeter', year: 4, area: 'measure', name: 'Perimeter', make: perimeter(4) },
  { key: 'y4.area', year: 4, area: 'measure', name: 'Area by counting squares', make: areaCount },
  { key: 'y5.convert', year: 5, area: 'measure', name: 'Converting units', make: convert(5) },
  { key: 'y5.money', year: 5, area: 'measure', name: 'Money', make: money(5) },
  { key: 'y5.durations', year: 5, area: 'measure', name: 'Time and durations', make: durations },
  { key: 'y5.perimeter', year: 5, area: 'measure', name: 'Perimeter', make: perimeter(5) },
  { key: 'y5.area', year: 5, area: 'measure', name: 'Area', make: areaCalc },
  { key: 'y5.volume', year: 5, area: 'measure', name: 'Volume', make: volume },
];
