// Maths topics, Year 6: Shape and position, and Data.
// make(level) returns one question; about level 5 is the standard expected by the end of Year 6.
import { rand, pick, shuffle, n, band, choices } from './helpers.js';
import { anglesAtPoint, triangleAngles, circlePart, net, fourQuadrants, pieChart, lineGraph } from '../pictures.js';

// ---------- Angles ----------

function angleFacts(level) {
  const kind = pick(band(level, ['line', 'opposite'], ['line3', 'point', 'opposite', 'cross'], ['line3', 'point', 'cross']));
  if (kind === 'opposite' || kind === 'cross') {
    // Two straight lines crossing make two pairs of equal angles.
    const a = rand(35, 80);
    const b = 180 - a;
    const swap = Math.random() < 0.5;
    const [p, q] = swap ? [b, a] : [a, b];
    const same = kind === 'opposite';
    const answer = same ? p : q;
    const labels = same ? [`${p}°`, '', 'x', ''] : [`${p}°`, 'x', '', ''];
    return {
      idPart: `${kind}.${p}`, type: 'number', picture: anglesAtPoint([p, q, p, q].map((deg, i) => ({ deg, label: labels[i] }))),
      prompt: 'Two straight lines cross. What is the size of angle x in degrees?', say: `Two straight lines cross. One angle is ${p} degrees. What is the size of angle x?`,
      answer, answerText: `${answer}°`,
      hint: same ? 'Angles opposite each other are equal.' : 'The two angles next to each other sit on a straight line.',
      explanation: same ? `Opposite angles are equal, so x is ${p}°.` : `Angles on a straight line add up to 180°. 180 - ${p} = ${q}.`,
    };
  }
  if (kind === 'point') {
    const a = rand(60, 140); const b = rand(60, 140); const c = 360 - a - b;
    return {
      idPart: `point.${a}.${b}`, type: 'number', picture: anglesAtPoint([{ deg: a, label: `${a}°` }, { deg: b, label: `${b}°` }, { deg: c, label: 'x' }]),
      prompt: 'What is the size of angle x in degrees?', say: `Three angles meet at a point. Two are ${a} degrees and ${b} degrees. What is the size of angle x?`,
      answer: c, answerText: `${c}°`, hint: 'Angles around a point add up to 360°.',
      explanation: `${a} + ${b} = ${a + b}, and 360 - ${a + b} = ${c}.`,
    };
  }
  const a = kind === 'line' ? rand(35, 145) : rand(35, 75);
  const b = kind === 'line' ? 0 : rand(35, 70);
  const c = 180 - a - b;
  const parts = [{ deg: a, label: `${a}°` }, ...(b ? [{ deg: b, label: `${b}°` }] : []), { deg: c, label: 'x' }];
  return {
    idPart: `${kind}.${a}.${b}`, type: 'number', picture: anglesAtPoint(parts),
    prompt: 'What is the size of angle x in degrees?', say: `Angles sit on a straight line. ${b ? `Two are ${a} degrees and ${b} degrees` : `One is ${a} degrees`}. What is the size of angle x?`,
    answer: c, answerText: `${c}°`, hint: 'Angles on a straight line add up to 180°.',
    explanation: b ? `${a} + ${b} = ${a + b}, and 180 - ${a + b} = ${c}.` : `180 - ${a} = ${c}.`,
  };
}

const REGULAR = [
  { name: 'pentagon', sides: 5 }, { name: 'hexagon', sides: 6 }, { name: 'octagon', sides: 8 }, { name: 'decagon', sides: 10 },
];

function anglesInShapes(level) {
  const kind = pick(band(level, ['triangle'], ['triangle', 'isosceles', 'quad', 'equalPair'], ['isosceles', 'quad', 'equalPair', 'regular']));
  if (kind === 'triangle') {
    const a = rand(35, 85); const b = rand(35, Math.min(85, 145 - a)); const c = 180 - a - b;
    return {
      idPart: `tri.${a}.${b}`, type: 'number', picture: triangleAngles(a, b, [`${a}°`, `${b}°`, 'x']),
      prompt: 'What is the size of angle x in degrees?', say: `A triangle has angles of ${a} degrees and ${b} degrees. What is the size of angle x?`,
      answer: c, answerText: `${c}°`, hint: 'The angles in a triangle add up to 180°.',
      explanation: `${a} + ${b} = ${a + b}, and 180 - ${a + b} = ${c}.`,
    };
  }
  if (kind === 'isosceles' || kind === 'equalPair') {
    const base = rand(35, 70); const top = 180 - 2 * base;
    const findTop = kind === 'isosceles';
    return {
      idPart: `${kind}.${base}`, type: 'number', picture: triangleAngles(base, base, findTop ? [`${base}°`, '', 'x'] : ['x', '', `${top}°`]),
      prompt: 'This triangle is isosceles and the two bottom angles are equal. What is angle x in degrees?',
      say: `This triangle is isosceles and the two bottom angles are equal. The ${findTop ? `bottom angles are ${base}` : `top angle is ${top}`} degrees. What is angle x?`,
      answer: findTop ? top : base, answerText: `${findTop ? top : base}°`,
      hint: findTop ? 'Both bottom angles are the same. All three add up to 180°.' : 'Take the top angle from 180°, then share what is left between the two equal angles.',
      explanation: findTop ? `${base} + ${base} = ${2 * base}, and 180 - ${2 * base} = ${top}.` : `180 - ${top} = ${2 * base}, and ${2 * base} ÷ 2 = ${base}.`,
    };
  }
  if (kind === 'quad') {
    const a = rand(60, 120); const b = rand(60, 120); const c = rand(60, 110); const d = 360 - a - b - c;
    return {
      idPart: `quad.${a}.${b}.${c}`, type: 'number', prompt: `Three angles of a quadrilateral are ${a}°, ${b}° and ${c}°. What is the fourth angle in degrees?`,
      say: `Three angles of a quadrilateral are ${a} degrees, ${b} degrees and ${c} degrees. What is the fourth angle?`,
      answer: d, answerText: `${d}°`, hint: 'The angles in a quadrilateral add up to 360°.',
      explanation: `${a} + ${b} + ${c} = ${a + b + c}, and 360 - ${a + b + c} = ${d}.`,
    };
  }
  const s = pick(REGULAR);
  const total = (s.sides - 2) * 180;
  return {
    idPart: `regular.${s.name}`, type: 'number', prompt: `The angles in a regular ${s.name} add up to ${n(total)}°. How big is each angle in degrees?`,
    say: `The angles in a regular ${s.name} add up to ${total} degrees. How big is each angle?`,
    answer: total / s.sides, answerText: `${total / s.sides}°`, hint: `Regular means all the angles are equal. A ${s.name} has ${s.sides} angles.`,
    explanation: `${n(total)} ÷ ${s.sides} = ${total / s.sides}.`,
  };
}

// ---------- Circles ----------

const PARTS = { radius: 'the line from the centre to the edge', diameter: 'the line right across the circle through the centre', circumference: 'the distance all the way round the circle' };

function circles(level) {
  const kind = pick(band(level, ['name', 'double'], ['name', 'double', 'half', 'fit'], ['double', 'half', 'fit']));
  if (kind === 'name') {
    const part = pick(Object.keys(PARTS));
    return {
      idPart: `name.${part}`, type: 'choice', picture: circlePart(part), prompt: 'What is the coloured part of this circle called?',
      choices: shuffle(['Radius', 'Diameter', 'Circumference', 'Right angle']), answer: part[0].toUpperCase() + part.slice(1),
      hint: 'Does it go from the centre, right across, or all the way round?',
      explanation: `The ${part} is ${PARTS[part]}.`,
    };
  }
  const half = level >= 4 && Math.random() < 0.4;
  const r = half ? rand(2, band(level, 9, 20, 60)) + 0.5 : rand(3, band(level, 12, 30, 95));
  if (kind === 'fit') {
    const count = rand(2, 6);
    const whole = Math.round(r);
    return {
      idPart: `fit.${whole}.${count}`, type: 'number', prompt: `${count} circles sit in a row, touching. Each has a radius of ${whole} cm. How long is the row in cm?`,
      answer: 2 * whole * count, answerText: `${n(2 * whole * count)} cm`, hint: 'Find the diameter of one circle first.',
      explanation: `Each diameter is ${whole} × 2 = ${2 * whole} cm. ${2 * whole} × ${count} = ${2 * whole * count}.`,
    };
  }
  const toDiameter = kind === 'double';
  return {
    idPart: `${kind}.${r}`, type: 'number', decimals: true, picture: circlePart(toDiameter ? 'radius' : 'diameter', `${toDiameter ? r : 2 * r} cm`),
    prompt: `What is the ${toDiameter ? 'diameter' : 'radius'} of this circle in cm?`,
    say: `The ${toDiameter ? 'radius' : 'diameter'} is ${toDiameter ? r : 2 * r} centimetres. What is the ${toDiameter ? 'diameter' : 'radius'}?`,
    answer: toDiameter ? 2 * r : r, answerText: `${toDiameter ? 2 * r : r} cm`,
    hint: 'The diameter is twice the radius.',
    explanation: toDiameter ? `${r} × 2 = ${2 * r}.` : `${2 * r} ÷ 2 = ${r}.`,
  };
}

// ---------- 3D shapes and nets ----------

const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const T = Math.sqrt(3) / 2;
const NETS = {
  Cuboid: () => { const w = rand(3, 4); const h = rand(1, 2); const d = 2; return [box(0, 0, w, h), box(0, h, w, d), box(0, h + d, w, h), box(0, 2 * h + d, w, d), box(-h, h, h, d), box(w, h, h, d)]; },
  'Square-based pyramid': () => { const s = 2; const t = rand(5, 8) / 2; return [box(0, 0, s, s), [[0, 0], [s, 0], [s / 2, -t]], [[0, s], [s, s], [s / 2, s + t]], [[0, 0], [0, s], [-t, s / 2]], [[s, 0], [s, s], [s + t, s / 2]]]; },
  'Triangular prism': () => { const s = 2; const l = rand(3, 5); return [box(0, 0, l, s), box(0, s, l, s), box(0, 2 * s, l, s), [[0, s], [0, 2 * s], [-s * T, 1.5 * s]], [[l, s], [l, 2 * s], [l + s * T, 1.5 * s]]]; },
  'Triangular-based pyramid': () => [[[0, 0], [1, 0], [0.5, T]], [[1, 0], [2, 0], [1.5, T]], [[1, 0], [0.5, T], [1.5, T]], [[0.5, T], [1.5, T], [1, 2 * T]]],
  Cube: () => pickCells(true).map(([x, y]) => box(x, y, 1, 1)),
};

// Folds six joined squares up in the mind's eye: true when they cover all six faces of a cube.
export function foldsToCube(cells) {
  const has = new Set(cells.map((c) => c.join()));
  const neg = (v) => v.map((k) => -k);
  const faces = new Set();
  const seen = new Set();
  // down: the face the square lies on. right and fwd: which way the net's x and y point.
  const visit = ([x, y], down, right, fwd) => {
    seen.add(`${x},${y}`);
    faces.add(down.map((k) => k + 0).join());
    const go = (dx, dy, d, r, f) => { const k = `${x + dx},${y + dy}`; if (has.has(k) && !seen.has(k)) visit([x + dx, y + dy], d, r, f); };
    go(1, 0, right, neg(down), fwd);
    go(-1, 0, neg(right), down, fwd);
    go(0, 1, fwd, right, neg(down));
    go(0, -1, neg(fwd), right, down);
  };
  visit(cells[0], [0, 0, -1], [1, 0, 0], [0, 1, 0]);
  return seen.size === 6 && faces.size === 6;
}

// Six joined squares that do (or do not) fold into a cube.
function pickCells(good) {
  for (;;) {
    const cells = [[0, 0]];
    while (cells.length < 6) {
      const [x, y] = pick(cells);
      const [dx, dy] = pick([[1, 0], [-1, 0], [0, 1], [0, -1]]);
      if (!cells.some((c) => c[0] === x + dx && c[1] === y + dy)) cells.push([x + dx, y + dy]);
    }
    const mx = Math.min(...cells.map((c) => c[0])); const my = Math.min(...cells.map((c) => c[1]));
    const moved = cells.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
    if (foldsToCube(moved) === good) return moved;
  }
}

const SOLIDS = [
  { name: 'cube', faces: 6, edges: 12, vertices: 8 }, { name: 'square-based pyramid', faces: 5, edges: 8, vertices: 5 },
  { name: 'triangular prism', faces: 5, edges: 9, vertices: 6 }, { name: 'triangular-based pyramid', faces: 4, edges: 6, vertices: 4 },
  { name: 'pentagonal prism', faces: 7, edges: 15, vertices: 10 }, { name: 'hexagonal prism', faces: 8, edges: 18, vertices: 12 },
];

function solidsNets(level) {
  const kind = pick(band(level, ['which', 'count'], ['which', 'cube', 'count'], ['cube', 'cube', 'which', 'count']));
  if (kind === 'which') {
    const name = pick(Object.keys(NETS));
    const faces = NETS[name]();
    const w = Math.round(faces.flat().reduce((t, [x, y]) => t + x * 7 + y * 13, 0) * 10);
    return {
      idPart: `net.${name.replace(/ /g, '-')}.${w}`, type: 'choice', picture: net(faces), prompt: 'Which 3D shape does this net make?',
      choices: choices(name, () => pick(Object.keys(NETS))), answer: name,
      hint: 'Count the faces and look at their shapes: squares, rectangles or triangles?',
      explanation: {
        Cube: 'It has 6 equal square faces, so it folds into a cube.',
        Cuboid: 'It has 6 faces and some are rectangles, so it folds into a cuboid.',
        'Square-based pyramid': 'It has 1 square and 4 triangles, so it folds into a square-based pyramid.',
        'Triangular prism': 'It has 2 triangles joined by 3 rectangles, so it folds into a triangular prism.',
        'Triangular-based pyramid': 'It has 4 triangles, so it folds into a triangular-based pyramid.',
      }[name],
    };
  }
  if (kind === 'cube') {
    const answer = Math.random() < 0.5;
    const cells = pickCells(answer);
    return {
      idPart: `cube.${cells.map((c) => c.join('-')).join('.')}`, type: 'truefalse', picture: net(cells.map(([x, y]) => box(x, y, 1, 1))),
      prompt: 'This net folds up to make a cube.', say: 'True or false: this net folds up to make a cube.', answer,
      hint: 'Pick one square as the bottom and fold the others up in your head. Do any two land in the same place?',
      explanation: answer ? 'Every square lands on a different side, so it makes a cube.' : 'Two squares land on the same side and one side is left open, so it does not make a cube.',
    };
  }
  const s = pick(SOLIDS.slice(0, band(level, 3, 5, 6)));
  const part = pick(['faces', 'edges', 'vertices']);
  return {
    idPart: `${part}.${s.name.replace(/ /g, '-')}`, type: 'number', prompt: `How many ${part} does a ${s.name} have?`, answer: s[part],
    hint: { faces: 'Faces are the flat surfaces.', edges: 'Edges are the lines where two faces meet.', vertices: 'Vertices are the corners.' }[part],
    explanation: `A ${s.name} has ${s.faces} faces, ${s.edges} edges and ${s.vertices} vertices.`,
  };
}

// ---------- Coordinates in four quadrants ----------

const SIZE = 5;
const pt = ([x, y]) => `(${x}, ${y})`;
const onGrid = ([x, y]) => Math.abs(x) <= SIZE && Math.abs(y) <= SIZE;
const near = (list) => () => { const ok = list.filter(onGrid); return pt(pick([...ok, [rand(-SIZE, SIZE), rand(-SIZE, SIZE)]])); };

function fourQuadrantPoints(level) {
  if (level >= 4 && Math.random() < 0.45) {
    // Three corners of a rectangle: where is the fourth?
    const x1 = rand(-5, 0); const x2 = rand(x1 + 2, 5); const y1 = rand(-5, 0); const y2 = rand(y1 + 2, 5);
    const corners = [[x1, y1], [x1, y2], [x2, y2], [x2, y1]];
    const missing = rand(0, 3);
    const shown = corners.filter((_, i) => i !== missing);
    const answer = pt(corners[missing]);
    const [x, y] = corners[missing];
    return {
      idPart: `corner.${x1}.${y1}.${x2}.${y2}.${missing}`, type: 'choice', picture: fourQuadrants(SIZE, shown.map((c, i) => ({ x: c[0], y: c[1], label: 'ABC'[i] }))),
      prompt: 'A, B and C are three corners of a rectangle. Where is the fourth corner?',
      choices: choices(answer, near([[y, x], [-x, y], [x, -y], [x + 1, y], [x, y - 1]])), answer,
      hint: 'The fourth corner lines up with one corner across and another corner up or down.',
      explanation: `It lines up with the other corners at x = ${x} and y = ${y}, so it is ${answer}.`,
    };
  }
  let x; let y;
  do { x = rand(-SIZE, SIZE); y = rand(-SIZE, SIZE); } while (x === y || (level >= 4 && x >= 0 && y >= 0));
  const answer = pt([x, y]);
  return {
    idPart: `read.${x}.${y}`, type: 'choice', picture: fourQuadrants(SIZE, [{ x, y, label: 'A' }]), prompt: 'What are the coordinates of point A?',
    choices: choices(answer, near([[y, x], [-x, y], [x, -y], [-x, -y], [x + 1, y]])), answer,
    hint: 'Start at the middle. Go left or right first, then up or down. Left and down are negative.',
    explanation: `A is ${x === 0 ? '0 across' : `${Math.abs(x)} ${x < 0 ? 'left' : 'right'}`} and ${y === 0 ? '0 up' : `${Math.abs(y)} ${y < 0 ? 'down' : 'up'}`}, so it is ${answer}.`,
  };
}

function moveShapes(level) {
  const triangle = () => {
    const x = rand(-4, 2); const y = rand(-4, 2);
    return shuffle([[x, y], [x + rand(1, 2), y], [x + rand(0, 1), y + 2]]);
  };
  const shape = triangle();
  const [ax, ay] = shape[0];
  const picture = fourQuadrants(SIZE, [{ x: ax, y: ay, label: 'A' }], { shape });
  if (Math.random() < 0.5) {
    let dx; let dy;
    let tries = 0;
    do { dx = rand(1, band(level, 3, 5, 7)) * pick([-1, 1]); dy = rand(1, band(level, 3, 5, 7)) * pick([-1, 1]); tries += 1; if (tries > 200) return moveShapes(level); }
    while (!shape.every(([x, y]) => onGrid([x + dx, y + dy])));
    const answer = pt([ax + dx, ay + dy]);
    const words = `${Math.abs(dx)} ${dx < 0 ? 'left' : 'right'} and ${Math.abs(dy)} ${dy < 0 ? 'down' : 'up'}`;
    return {
      idPart: `move.${shape.flat().join('.')}.${dx}.${dy}`, type: 'choice', picture, prompt: `The triangle moves ${words}. Where does corner A go?`,
      choices: choices(answer, near([[ax - dx, ay - dy], [ax + dx, ay - dy], [ax - dx, ay + dy], [ay + dy, ax + dx], [ax + dx + 1, ay + dy]])), answer,
      hint: 'Left and right change the first number. Up and down change the second number.',
      explanation: `A starts at ${pt([ax, ay])}. ${ax} ${dx < 0 ? '-' : '+'} ${Math.abs(dx)} = ${ax + dx} and ${ay} ${dy < 0 ? '-' : '+'} ${Math.abs(dy)} = ${ay + dy}.`,
    };
  }
  const overX = Math.random() < 0.5;
  // A corner sitting on the mirror line would not move, so choose again.
  if ((overX && ay === 0) || (!overX && ax === 0)) return moveShapes(level);
  const to = overX ? [ax, -ay] : [-ax, ay];
  const answer = pt(to);
  return {
    idPart: `reflect.${overX ? 'x' : 'y'}.${shape.flat().join('.')}`, type: 'choice', picture, prompt: `The triangle is reflected in the ${overX ? 'x-axis (the line going across)' : 'y-axis (the line going up)'}. Where does corner A go?`,
    choices: choices(answer, near([[ax, ay], [-ax, -ay], overX ? [-ax, ay] : [ax, -ay], [to[1], to[0]], [to[0] + 1, to[1]]])), answer,
    hint: `The mirror line is the ${overX ? 'x-axis' : 'y-axis'}. The new corner is the same distance on the other side.`,
    explanation: `A starts at ${pt([ax, ay])}. Only the ${overX ? 'second' : 'first'} number changes sign, giving ${answer}.`,
  };
}

// ---------- Data ----------

const SURVEYS = [
  { about: 'their favourite pet', labels: ['Dog', 'Cat', 'Fish', 'Bird'] },
  { about: 'their favourite sport', labels: ['Tennis', 'Rugby', 'Judo', 'Golf'] },
  { about: 'how they get to school', labels: ['Walk', 'Bus', 'Car', 'Bike'] },
  { about: 'their favourite fruit', labels: ['Apple', 'Pear', 'Plum', 'Kiwi'] },
];
// Each set of slices adds up to 100%.
const SPLITS = { easy: [[50, 25, 25]], middle: [[50, 25, 15, 10], [40, 30, 20, 10], [45, 25, 20, 10], [35, 30, 25, 10]], hard: [[35, 30, 20, 15], [45, 30, 15, 10], [55, 20, 15, 10], [40, 35, 15, 10]] };

function charts(level) {
  if (level >= 4 && Math.random() < 0.35) {
    // Between which two times did the line change the most?
    const labels = ['9am', '10am', '11am', '12pm', '1pm', '2pm'];
    const jumps = shuffle([4, 2, 1, 1, 0]).map((j) => j * 2);
    const values = [rand(1, 3) * 2];
    jumps.forEach((j) => values.push(values[values.length - 1] + j));
    const i = jumps.indexOf(8);
    const name = (k) => `${labels[k]} to ${labels[k + 1]}`;
    return {
      idPart: `rise.${values.join('.')}`, type: 'choice', picture: lineGraph(labels, values, Math.max(...values) + 2, 2, 'Temperature (°C)'),
      prompt: 'This graph shows the temperature during a morning. When did it rise the fastest?',
      choices: choices(name(i), () => name(rand(0, 4))), answer: name(i),
      hint: 'Look for the steepest part of the line.', explanation: `The line goes up 8 degrees from ${name(i)}, more than at any other time.`,
    };
  }
  const survey = pick(SURVEYS);
  const split = shuffle(pick(band(level, SPLITS.easy, SPLITS.middle, SPLITS.hard)));
  const labels = shuffle(survey.labels).slice(0, split.length);
  const total = pick(band(level, [20, 40, 80], [40, 60, 80, 200], [120, 180, 240, 300]));
  const i = rand(0, split.length - 1);
  const part = (total * split[i]) / 100;
  const picture = pieChart(split.map((p, k) => ({ share: p / 100, label: labels[k], note: `${p}%` })));
  const id = `${total}.${labels.join('.')}.${split.join('.')}.${i}`;
  if (level >= 4 && Math.random() < 0.35) {
    return {
      idPart: `pieall.${id}`, type: 'number', picture, prompt: `Children were asked about ${survey.about}. ${part} said ${labels[i]}. How many children were asked altogether?`,
      answer: total, hint: `${labels[i]} is ${split[i]}% of the children. Work out 10% or 5% first, then 100%.`,
      explanation: `${split[i]}% is ${part}, so 5% is ${part / (split[i] / 5)}. 100% is 20 times that: ${total}.`,
    };
  }
  return {
    idPart: `pie.${id}`, type: 'number', picture, prompt: `${total} children were asked about ${survey.about}. How many said ${labels[i]}?`,
    answer: part, hint: `Find ${split[i]}% of ${total}.`, explanation: `${split[i]}% of ${total} is ${part}.`,
  };
}

function mean(level) {
  const count = rand(3, band(level, 4, 5, 6));
  const m = rand(4, band(level, 10, 20, 60));
  const list = [];
  let sum = 0;
  for (let i = 0; i < count - 1; i += 1) { const v = Math.max(1, m + rand(-Math.min(m - 1, 6), 6)); list.push(v); sum += v; }
  const last = m * count - sum;
  if (last < 1 || last > m * 2 + 6 || list.every((v) => v === last)) return mean(level);
  list.push(last);
  if (level >= 4 && Math.random() < 0.4) {
    const shown = list.slice(0, -1);
    return {
      idPart: `missing.${shown.join('.')}.${m}`, type: 'number', prompt: `The mean of ${count} numbers is ${m}. ${count === 3 ? 'Two' : count === 4 ? 'Three' : count === 5 ? 'Four' : 'Five'} of them are ${shown.slice(0, -1).join(', ')} and ${shown[shown.length - 1]}. What is the last number?`,
      answer: last, hint: `All ${count} numbers must add up to ${count} × ${m}.`,
      explanation: `${count} × ${m} = ${count * m}. The numbers shown add up to ${sum}, and ${count * m} - ${sum} = ${last}.`,
    };
  }
  const order = shuffle(list);
  return {
    idPart: `mean.${order.join('.')}`, type: 'number', prompt: `What is the mean of ${order.slice(0, -1).join(', ')} and ${order[order.length - 1]}?`, answer: m,
    hint: `Add them all up, then divide by how many there are (${count}).`,
    explanation: `${order.join(' + ')} = ${m * count}, and ${m * count} ÷ ${count} = ${m}.`,
  };
}

export const SHAPE_DATA_Y6_TOPICS = [
  { key: 'y6.angle_facts', year: 6, area: 'shape', name: 'Working out angles', make: angleFacts },
  { key: 'y6.shape_angles', year: 6, area: 'shape', name: 'Angles in shapes', make: anglesInShapes },
  { key: 'y6.circles', year: 6, area: 'shape', name: 'Circles', make: circles },
  { key: 'y6.nets', year: 6, area: 'shape', name: '3D shapes and nets', make: solidsNets },
  { key: 'y6.coordinates', year: 6, area: 'shape', name: 'Coordinates in four quadrants', make: fourQuadrantPoints },
  { key: 'y6.moving', year: 6, area: 'shape', name: 'Translation and reflection', make: moveShapes },
  { key: 'y6.charts', year: 6, area: 'data', name: 'Pie charts and line graphs', make: charts },
  { key: 'y6.mean', year: 6, area: 'data', name: 'The mean', make: mean },
];
