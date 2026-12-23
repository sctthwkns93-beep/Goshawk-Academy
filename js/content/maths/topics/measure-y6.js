// Maths topics, Year 6: Measurement.
// make(level) returns one question; about level 5 is the standard expected by the end of Year 6.
import { rand, pick, n, band, choices } from './helpers.js';
import { labelledRectangle, lShape, baseHeightShape } from '../pictures.js';

const tidy = (x) => Math.round(x * 1000) / 1000;

const UNITS = [
  { big: 'km', small: 'm', by: 1000, bigName: 'kilometres', smallName: 'metres', one: 'kilometre' },
  { big: 'kg', small: 'g', by: 1000, bigName: 'kilograms', smallName: 'grams', one: 'kilogram' },
  { big: 'litres', small: 'ml', by: 1000, bigName: 'litres', smallName: 'millilitres', one: 'litre' },
  { big: 'm', small: 'cm', by: 100, bigName: 'metres', smallName: 'centimetres', one: 'metre' },
  { big: 'cm', small: 'mm', by: 10, bigName: 'centimetres', smallName: 'millimetres', one: 'centimetre' },
];

function convert(level) {
  const u = pick(UNITS);
  const places = String(u.by).length - 1;
  const big = tidy(rand(11, 9999) / 10 ** Math.min(places, band(level, 1, 2, 3)));
  const small = tidy(big * u.by);
  const kind = pick(level >= 4 ? ['toSmall', 'toBig', 'total'] : ['toSmall', 'toBig']);
  if (kind === 'total') {
    const extra = rand(1, u.by - 1);
    const whole = rand(1, 9);
    const answer = whole * u.by + extra;
    return {
      idPart: `total.${u.small}.${whole}.${extra}`, type: 'number',
      prompt: `${whole} ${u.big} and ${extra} ${u.small} = ? ${u.small}`,
      say: `How many ${u.smallName} are in ${whole} ${u.bigName} and ${extra} ${u.smallName}?`, answer,
      hint: `1 ${u.one} is ${n(u.by)} ${u.smallName}.`,
      explanation: `${whole} ${u.big} = ${n(whole * u.by)} ${u.small}. Add ${extra} to get ${n(answer)} ${u.small}.`,
    };
  }
  const toSmall = kind === 'toSmall';
  return {
    idPart: `${toSmall ? 'down' : 'up'}.${u.small}.${toSmall ? big : small}`, type: 'number', decimals: true,
    prompt: toSmall ? `${n(big)} ${u.big} = ? ${u.small}` : `${n(small)} ${u.small} = ? ${u.big}`,
    say: toSmall ? `How many ${u.smallName} are in ${big} ${u.bigName}?` : `How many ${u.bigName} is ${small} ${u.smallName}?`,
    answer: toSmall ? small : big,
    hint: `1 ${u.one} is ${n(u.by)} ${u.smallName}, so ${toSmall ? 'multiply' : 'divide'} by ${n(u.by)}.`,
    explanation: toSmall ? `${n(big)} × ${n(u.by)} = ${n(small)}.` : `${n(small)} ÷ ${n(u.by)} = ${n(big)}.`,
  };
}

// 5 miles is about 8 kilometres.
function miles(level) {
  const lots = rand(band(level, 1, 2, 5), band(level, 6, 20, 60));
  const mi = lots * 5;
  const km = lots * 8;
  const toKm = Math.random() < 0.5;
  if (level >= 4 && Math.random() < 0.25) {
    const other = km + pick([-1, 1]) * rand(2, 12);
    const answer = km > other ? `${mi} miles` : `${other} km`;
    return {
      idPart: `further.${mi}.${other}`, type: 'choice', prompt: `Which is further: ${mi} miles or ${other} km?`,
      say: `Which is further, ${mi} miles or ${other} kilometres?`,
      choices: [`${mi} miles`, `${other} km`], answer,
      hint: 'Change the miles into kilometres first. 5 miles is about 8 km.',
      explanation: `${mi} miles is about ${km} km, so ${answer} is further.`,
    };
  }
  return {
    idPart: `${toKm ? 'km' : 'miles'}.${lots}`, type: 'number',
    prompt: toKm ? `5 miles is about 8 km. About how many km is ${mi} miles?` : `5 miles is about 8 km. About how many miles is ${km} km?`,
    answer: toKm ? km : mi,
    hint: `How many lots of ${toKm ? 5 : 8} are in ${toKm ? mi : km}?`,
    explanation: `${toKm ? mi : km} ÷ ${toKm ? 5 : 8} = ${lots}, and ${lots} × ${toKm ? 8 : 5} = ${toKm ? km : mi}.`,
  };
}

function triangleArea(level) {
  const kind = Math.random() < 0.6 ? 'triangle' : 'parallelogram';
  const base = rand(4, band(level, 10, 14, 24));
  let height = rand(3, band(level, 8, 12, 16));
  // Keep triangle answers to whole numbers or halves.
  if (kind === 'triangle' && level <= 6 && (base * height) % 2) height += 1;
  const area = kind === 'triangle' ? (base * height) / 2 : base * height;
  return {
    idPart: `${kind}.${base}.${height}`, type: 'number', decimals: true, picture: baseHeightShape(kind, base, height),
    prompt: `What is the area of this ${kind} in cm²?`, say: `The base is ${base} centimetres and the height is ${height} centimetres. What is the area of this ${kind}?`,
    answer: area, answerText: `${area} cm²`,
    hint: kind === 'triangle' ? 'A triangle is half of base times height.' : 'Multiply the base by the upright height.',
    explanation: kind === 'triangle' ? `${base} × ${height} = ${base * height}, and half of that is ${area}.` : `${base} × ${height} = ${area}.`,
  };
}

function areaPerimeter(level) {
  const kind = pick(level <= 3.5 ? ['area', 'perimeter'] : ['missing', 'compound', 'compoundP', 'sameArea']);
  if (kind === 'area' || kind === 'perimeter') {
    const w = rand(6, 15);
    const h = rand(3, 9);
    const answer = kind === 'area' ? w * h : 2 * (w + h);
    const unit = kind === 'area' ? 'cm²' : 'cm';
    return {
      idPart: `${kind}.${w}.${h}`, type: 'number', picture: labelledRectangle(w, h), prompt: `What is the ${kind} of this rectangle in ${unit}?`, answer, answerText: `${answer} ${unit}`,
      hint: kind === 'area' ? 'Multiply the length by the width.' : 'Add all four sides.',
      explanation: kind === 'area' ? `${w} × ${h} = ${answer}.` : `${w} + ${h} + ${w} + ${h} = ${answer}.`,
    };
  }
  if (kind === 'missing') {
    const w = rand(4, band(level, 9, 12, 25));
    const h = rand(3, band(level, 9, 12, 16));
    const byArea = Math.random() < 0.5;
    return {
      idPart: `missing.${byArea ? 'a' : 'p'}.${w}.${h}`, type: 'number',
      prompt: byArea ? `A rectangle has an area of ${w * h} cm². One side is ${w} cm. How long is the other side in cm?` : `A rectangle has a perimeter of ${2 * (w + h)} cm. One side is ${w} cm. How long is the other side in cm?`,
      answer: h, answerText: `${h} cm`,
      hint: byArea ? 'Divide the area by the side you know.' : 'Halve the perimeter, then take away the side you know.',
      explanation: byArea ? `${w * h} ÷ ${w} = ${h}.` : `Half of ${2 * (w + h)} is ${w + h}, and ${w + h} - ${w} = ${h}.`,
    };
  }
  if (kind === 'sameArea') {
    const area = pick([24, 36, 40, 48, 60, 72]);
    const sides = [];
    for (let a = 2; a * a <= area; a += 1) if (area % a === 0) sides.push([area / a, a]);
    const [w, h] = pick(sides);
    const answer = `${w} cm by ${h} cm`;
    return {
      idPart: `same.${area}.${w}.${h}`, type: 'choice', prompt: `Which rectangle has an area of ${area} cm²?`,
      choices: choices(answer, () => { const a = rand(2, 9); const b = rand(4, 24); return a * b === area ? `${b + 1} cm by ${a} cm` : `${b} cm by ${a} cm`; }), answer,
      hint: 'Multiply the two sides of each one.',
      explanation: `${w} × ${h} = ${area}.`,
    };
  }
  const W = rand(8, band(level, 10, 14, 20));
  const H = rand(6, band(level, 8, 10, 15));
  const cw = rand(2, W - 3);
  const ch = rand(2, H - 3);
  if (kind === 'compoundP') {
    const p = 2 * (W + H);
    return {
      idPart: `lp.${W}.${H}.${cw}.${ch}`, type: 'number', picture: lShape(W, H, cw, ch), prompt: 'What is the perimeter of this shape in cm?', answer: p, answerText: `${p} cm`,
      hint: 'Find any side that is not labelled first, then add every side.',
      explanation: `${W - cw} + ${ch} + ${cw} + ${H - ch} + ${W} + ${H} = ${p}.`,
    };
  }
  const a = W * H - cw * ch;
  return {
    idPart: `la.${W}.${H}.${cw}.${ch}`, type: 'number', picture: lShape(W, H, cw, ch), prompt: 'What is the area of this shape in cm²?', answer: a, answerText: `${a} cm²`,
    hint: 'Split the shape into two rectangles, or take the missing corner from the big rectangle.',
    explanation: `${W} × ${H} = ${W * H}. The missing corner is ${cw} × ${ch} = ${cw * ch}. ${W * H} - ${cw * ch} = ${a}.`,
  };
}

function volume(level) {
  const l = rand(3, band(level, 6, 12, 25));
  const w = rand(2, band(level, 5, 9, 12));
  const h = rand(2, band(level, 5, 8, 10));
  const v = l * w * h;
  const unit = pick(['cm', 'cm', 'm']);
  const kind = pick(level >= 4 ? ['find', 'missing', 'cube'] : ['find']);
  if (kind === 'cube') {
    const s = rand(2, band(level, 4, 6, 10));
    return {
      idPart: `cube.${s}.${unit}`, type: 'number', prompt: `A cube has sides of ${s} ${unit}. What is its volume in ${unit}³?`,
      say: `A cube has sides of ${s} ${unit === 'm' ? 'metres' : 'centimetres'}. What is its volume?`, answer: s ** 3, answerText: `${s ** 3} ${unit}³`,
      hint: 'Multiply length by width by height. On a cube they are all the same.',
      explanation: `${s} × ${s} × ${s} = ${s ** 3}.`,
    };
  }
  if (kind === 'missing') {
    return {
      idPart: `height.${l}.${w}.${h}.${unit}`, type: 'number', prompt: `A cuboid has a volume of ${n(v)} ${unit}³. It is ${l} ${unit} long and ${w} ${unit} wide. How high is it in ${unit}?`,
      answer: h, answerText: `${h} ${unit}`,
      hint: 'Multiply the length by the width, then divide the volume by that.',
      explanation: `${l} × ${w} = ${l * w}, and ${n(v)} ÷ ${l * w} = ${h}.`,
    };
  }
  return {
    idPart: `cuboid.${l}.${w}.${h}.${unit}`, type: 'number', prompt: `A cuboid is ${l} ${unit} long, ${w} ${unit} wide and ${h} ${unit} high. What is its volume in ${unit}³?`,
    answer: v, answerText: `${n(v)} ${unit}³`,
    hint: 'Multiply length by width by height.',
    explanation: `${l} × ${w} = ${l * w}, then ${l * w} × ${h} = ${n(v)}.`,
  };
}

export const MEASURE_Y6_TOPICS = [
  { key: 'y6.convert', year: 6, area: 'measure', name: 'Converting units', make: convert },
  { key: 'y6.miles', year: 6, area: 'measure', name: 'Miles and kilometres', make: miles },
  { key: 'y6.triangle_area', year: 6, area: 'measure', name: 'Triangles and parallelograms', make: triangleArea },
  { key: 'y6.area', year: 6, area: 'measure', name: 'Area and perimeter', make: areaPerimeter },
  { key: 'y6.volume', year: 6, area: 'measure', name: 'Volume', make: volume },
];
