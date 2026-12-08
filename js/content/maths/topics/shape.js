// Maths topics, Years 4 and 5: Shape and position.
import { rand, pick, band, choices } from './helpers.js';
import { angle, polygon, coordGrid } from '../pictures.js';

// ---------- Angles ----------

function angleType(deg) {
  if (deg < 90) return 'Acute';
  if (deg === 90) return 'Right angle';
  if (deg < 180) return 'Obtuse';
  return 'Reflex';
}

function angleSize(withReflex) {
  return (level) => {
    const kinds = withReflex && level >= 4 ? ['a', 'r', 'o', 'x'] : ['a', 'r', 'o'];
    const k = pick(kinds);
    const near = level >= 7;
    const deg = k === 'a' ? rand(near ? 70 : 20, near ? 85 : 75) : k === 'r' ? 90 : k === 'o' ? rand(near ? 95 : 105, near ? 115 : 165) : rand(200, 330);
    const answer = angleType(deg);
    const options = withReflex ? ['Acute', 'Right angle', 'Obtuse', 'Reflex'] : ['Acute', 'Right angle', 'Obtuse'];
    return {
      idPart: `type.${deg}`, type: 'choice', picture: angle(deg, rand(0, 40)),
      prompt: 'What type of angle is this?', choices: options, answer,
      hint: 'A right angle is a square corner. Acute is smaller, obtuse is bigger but less than a straight line.',
      explanation: `${answer === 'Right angle' ? 'It is exactly a square corner, so it is a right angle.' : `It is ${answer === 'Acute' ? 'smaller than a right angle' : answer === 'Obtuse' ? 'bigger than a right angle but smaller than a straight line' : 'bigger than a straight line'}, so it is ${answer.toLowerCase()}.`}`,
    };
  };
}

function angleFacts(level) {
  const r = band(level, 0, rand(0, 1), rand(0, 2));
  if (r === 0) {
    const a = rand(10, 80);
    return {
      idPart: `right.${a}`, type: 'number', prompt: `A right angle is split into two angles. One is ${a}°. What is the other?`,
      say: `A right angle is split into two angles. One is ${a} degrees. What is the other?`, answer: 90 - a, answerText: `${90 - a}°`,
      hint: 'A right angle is 90°.', explanation: `90 - ${a} = ${90 - a}°.`,
    };
  }
  if (r === 1) {
    const a = rand(15, 165);
    return {
      idPart: `line.${a}`, type: 'number', prompt: `Two angles sit on a straight line. One is ${a}°. What is the other?`,
      say: `Two angles sit on a straight line. One is ${a} degrees. What is the other?`, answer: 180 - a, answerText: `${180 - a}°`,
      hint: 'Angles on a straight line add up to 180°.', explanation: `180 - ${a} = ${180 - a}°.`,
    };
  }
  const a = rand(40, 160); const b = rand(40, 360 - a - 40);
  return {
    idPart: `point.${a}.${b}`, type: 'number', prompt: `Three angles meet at a point. Two are ${a}° and ${b}°. What is the third?`,
    say: `Three angles meet at a point. Two are ${a} degrees and ${b} degrees. What is the third?`, answer: 360 - a - b, answerText: `${360 - a - b}°`,
    hint: 'Angles around a point add up to 360°.', explanation: `${a} + ${b} = ${a + b}. 360 - ${a + b} = ${360 - a - b}°.`,
  };
}

// ---------- 2D shapes ----------

const SHAPES = {
  Square: () => { const s = rand(3, 5); return [[0, 0], [s, 0], [s, s], [0, s]]; },
  Rectangle: () => { const w = rand(5, 8); const h = rand(2, 4); return [[0, 0], [w, 0], [w, h], [0, h]]; },
  Rhombus: () => { const a = rand(2, 3); const b = a + rand(1, 2); return [[0, b], [a, 0], [0, -b], [-a, 0]]; },
  Parallelogram: () => { const w = rand(4, 6); const h = rand(2, 3); const k = rand(2, 3); return [[0, 0], [w, 0], [w + k, h], [k, h]]; },
  Trapezium: () => { const w = rand(6, 8); const h = rand(2, 4); const k1 = rand(1, 2); const k2 = rand(1, 3); return [[0, 0], [w, 0], [w - k2, h], [k1, h]]; },
  Kite: () => { const a = rand(2, 3); const t = rand(1, 2); const b = t + rand(2, 3); return [[0, t], [a, 0], [0, -b], [-a, 0]]; },
};
const TRIANGLES = {
  Equilateral: () => [[0, 0], [4, 0], [2, 3.4641]],
  Isosceles: () => { const w = rand(3, 5); const h = rand(5, 7); return [[0, 0], [w, 0], [w / 2, h]]; },
  'Right-angled': () => { const w = rand(3, 6); let h = rand(3, 6); if (h === w) h += 1; return [[0, 0], [w, 0], [0, h]]; },
  Scalene: () => { const w = rand(5, 7); return [[0, 0], [w, 0], [w + rand(1, 2), rand(3, 4)]]; },
};

function nameShape(level) {
  const triangles = level >= 4 && Math.random() < 0.5;
  const set = triangles ? TRIANGLES : SHAPES;
  const name = pick(Object.keys(set));
  const pts = set[name]();
  const answer = name;
  const others = Object.keys(set).filter((k) => k !== name);
  return {
    idPart: `${triangles ? 'tri' : 'quad'}.${name}.${pts.flat().join('.')}`, type: 'choice', picture: polygon(pts),
    prompt: triangles ? 'What type of triangle is this?' : 'What is the name of this shape?',
    choices: choices(answer, () => pick(others)), answer,
    hint: triangles ? 'Look at the sides: are any the same length? Is there a square corner?' : 'Look at the sides and corners. Which sides are parallel? Which are equal?',
    explanation: {
      Square: 'It has 4 equal sides and 4 right angles, so it is a square.',
      Rectangle: 'It has 4 right angles and two pairs of equal sides, so it is a rectangle.',
      Rhombus: 'It has 4 equal sides but no right angles, so it is a rhombus.',
      Parallelogram: 'It has two pairs of parallel sides but no right angles, so it is a parallelogram.',
      Trapezium: 'It has exactly one pair of parallel sides, so it is a trapezium.',
      Kite: 'It has two pairs of equal sides next to each other, so it is a kite.',
      Equilateral: 'All three sides are the same length, so it is equilateral.',
      Isosceles: 'Two sides are the same length, so it is isosceles.',
      'Right-angled': 'It has a square corner, so it is right-angled.',
      Scalene: 'All three sides are different lengths, so it is scalene.',
    }[name],
  };
}

// ---------- Symmetry ----------

// Reflect every corner in the line; if the shape lands on itself, the line is a line of symmetry.
function isSymmetryLine(points, [[x1, y1], [x2, y2]]) {
  const dx = x2 - x1; const dy = y2 - y1; const len2 = dx * dx + dy * dy;
  const reflect = ([x, y]) => {
    const t = ((x - x1) * dx + (y - y1) * dy) / len2;
    const px = x1 + t * dx; const py = y1 + t * dy;
    return [2 * px - x, 2 * py - y];
  };
  const key = ([x, y]) => `${x.toFixed(3)},${y.toFixed(3)}`;
  const set = new Set(points.map(key));
  return points.map(reflect).every((p) => set.has(key(p)));
}

function symmetry(level) {
  const all = { ...SHAPES, ...TRIANGLES };
  const name = pick(level <= 3 ? ['Square', 'Rectangle', 'Isosceles', 'Kite'] : Object.keys(all));
  const pts = all[name]();
  const xs = pts.map((p) => p[0]); const ys = pts.map((p) => p[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2; const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) * 0.7;
  // Candidate lines: through the middle in four directions, and corner to corner.
  const lines = [[0, 1], [1, 0], [1, 1], [1, -1]].map(([dx, dy]) => [[cx - dx * span, cy - dy * span], [cx + dx * span, cy + dy * span]]);
  pts.forEach((a, i) => {
    const b = pts[(i + 2) % pts.length];
    const ex = (b[0] - a[0]) * 0.15; const ey = (b[1] - a[1]) * 0.15;
    lines.push([[a[0] - ex, a[1] - ey], [b[0] + ex, b[1] + ey]]);
  });
  // Aim for "true" about half the time when the shape has any line of symmetry.
  const yes = lines.filter((l) => isSymmetryLine(pts, l));
  const no = lines.filter((l) => !isSymmetryLine(pts, l));
  const line = yes.length && (Math.random() < 0.5 || !no.length) ? pick(yes) : pick(no);
  const answer = isSymmetryLine(pts, line);
  return {
    idPart: `sym.${name}.${line.flat().map((v) => v.toFixed(1)).join('.')}`, type: 'truefalse',
    picture: polygon(pts, { line }), prompt: 'The dashed line is a line of symmetry.', say: 'True or false: the dashed line is a line of symmetry.', answer,
    hint: 'Imagine folding the shape along the dashed line. Would the two halves match exactly?',
    explanation: answer ? 'If you fold along the line, both halves match exactly. It is a line of symmetry.' : 'If you fold along the line, the two halves do not match. It is not a line of symmetry.',
  };
}

// ---------- Coordinates and moving shapes ----------

const pt = (x, y) => `(${x}, ${y})`;

function coordinates(level) {
  const size = 10;
  const x = rand(level <= 3 ? 1 : 0, 9); const y = rand(level <= 3 ? 1 : 0, 9);
  if (level >= 5 && Math.random() < 0.5) {
    // Move 1 to 3 squares each way, turning round if it would leave the grid.
    let rx = rand(1, 3) * pick([-1, 1]); let ry = rand(1, 3) * pick([-1, 1]);
    if (x + rx < 0 || x + rx > 10) rx = -rx;
    if (y + ry < 0 || y + ry > 10) ry = -ry;
    const nx = x + rx; const ny = y + ry;
    const moveText = `${Math.abs(rx)} ${rx >= 0 ? 'right' : 'left'} and ${Math.abs(ry)} ${ry >= 0 ? 'up' : 'down'}`;
    const answer = pt(nx, ny);
    return {
      idPart: `move.${x}.${y}.${rx}.${ry}`, type: 'choice', picture: coordGrid(size, [{ x, y, label: 'A' }]),
      prompt: `Point A moves ${moveText}. Where is it now?`,
      choices: choices(answer, () => pick([[x - rx, y - ry], [ny, nx], [x + rx, y - ry], [x - rx, y + ry], [nx + 1, ny], [nx, ny - 1]].filter(([a, b]) => a >= 0 && a <= 10 && b >= 0 && b <= 10).map(([a, b]) => pt(a, b)))), answer,
      hint: 'Left and right change the first number. Up and down change the second number.',
      explanation: `A is at ${pt(x, y)}. Moving ${moveText} takes it to ${answer}.`,
    };
  }
  const answer = pt(x, y);
  return {
    idPart: `read.${x}.${y}`, type: 'choice', picture: coordGrid(size, [{ x, y, label: 'A' }]),
    prompt: 'What are the coordinates of point A?',
    choices: choices(answer, () => pick([pt(y, x), pt(x + 1, y), pt(x, y + 1), pt(Math.abs(x - 1), y), pt(x, Math.abs(y - 1))])), answer,
    hint: 'Go along the bottom first, then up. Along the corridor, then up the stairs.',
    explanation: `A is ${x} along and ${y} up, so its coordinates are ${answer}.`,
  };
}

function reflection(level) {
  const vertical = Math.random() < 0.5 || level <= 3;
  const m = rand(3, 7);
  let x = rand(0, 10); let y = rand(1, 9);
  if (vertical) { while (x === m || 2 * m - x < 0 || 2 * m - x > 10) x = rand(0, 10); } else { while (y === m || 2 * m - y < 0 || 2 * m - y > 10) y = rand(0, 10); }
  const nx = vertical ? 2 * m - x : x; const ny = vertical ? y : 2 * m - y;
  const answer = pt(nx, ny);
  return {
    idPart: `${vertical ? 'v' : 'h'}.${m}.${x}.${y}`, type: 'choice', picture: coordGrid(10, [{ x, y, label: 'A' }], { mirror: vertical ? { x: m } : { y: m } }),
    prompt: 'Point A is reflected in the dashed mirror line. Where is it now?',
    choices: choices(answer, () => pick([[x, y], [ny, nx], [nx + 1, ny], [nx - 1, ny], [nx, ny + 1], [nx, ny - 1]].filter(([a, b]) => a >= 0 && a <= 10 && b >= 0 && b <= 10).map(([a, b]) => pt(a, b)))), answer,
    hint: 'Count how far A is from the mirror line. The reflection is the same distance on the other side.',
    explanation: `A is ${vertical ? Math.abs(x - m) : Math.abs(y - m)} squares from the mirror line, so its reflection is ${vertical ? Math.abs(x - m) : Math.abs(y - m)} squares the other side, at ${answer}.`,
  };
}

// ---------- 3D shapes ----------

const SOLIDS = [
  { name: 'Cube', faces: 6, edges: 12, vertices: 8 },
  { name: 'Cuboid', faces: 6, edges: 12, vertices: 8 },
  { name: 'Square-based pyramid', faces: 5, edges: 8, vertices: 5 },
  { name: 'Triangular prism', faces: 5, edges: 9, vertices: 6 },
  { name: 'Triangular-based pyramid', faces: 4, edges: 6, vertices: 4 },
  { name: 'Pentagonal prism', faces: 7, edges: 15, vertices: 10 },
];

function solids(level) {
  const s = pick(SOLIDS.slice(0, band(level, 3, 5, 6)));
  if (level >= 5 && Math.random() < 0.4 && s.name !== 'Cube' && s.name !== 'Cuboid') {
    return {
      idPart: `which.${s.name}`, type: 'choice', prompt: `Which 3D shape has ${s.faces} faces, ${s.edges} edges and ${s.vertices} vertices?`,
      choices: choices(s.name, () => pick(SOLIDS.filter((o) => o.faces !== s.faces || o.edges !== s.edges)).name), answer: s.name,
      hint: 'Faces are flat surfaces, edges are where two faces meet, and vertices are corners.',
      explanation: `A ${s.name.toLowerCase()} has ${s.faces} faces, ${s.edges} edges and ${s.vertices} vertices.`,
    };
  }
  const part = pick(['faces', 'edges', 'vertices']);
  return {
    idPart: `${part}.${s.name}`, type: 'number', prompt: `How many ${part} does a ${s.name.toLowerCase()} have?`, answer: s[part],
    hint: { faces: 'Faces are the flat surfaces.', edges: 'Edges are the lines where two faces meet.', vertices: 'Vertices are the corners.' }[part],
    explanation: `A ${s.name.toLowerCase()} has ${s.faces} faces, ${s.edges} edges and ${s.vertices} vertices.`,
  };
}

export const SHAPE_TOPICS = [
  { key: 'y4.angles', year: 4, area: 'shape', name: 'Types of angle', make: angleSize(false) },
  { key: 'y4.shapes', year: 4, area: 'shape', name: 'Triangles and quadrilaterals', make: nameShape },
  { key: 'y4.symmetry', year: 4, area: 'shape', name: 'Lines of symmetry', make: symmetry },
  { key: 'y4.coordinates', year: 4, area: 'shape', name: 'Coordinates and moving points', make: coordinates },
  { key: 'y5.angles', year: 5, area: 'shape', name: 'Types of angle', make: angleSize(true) },
  { key: 'y5.angle_facts', year: 5, area: 'shape', name: 'Working out angles', make: angleFacts },
  { key: 'y5.shapes', year: 5, area: 'shape', name: '2D shapes', make: nameShape },
  { key: 'y5.solids', year: 5, area: 'shape', name: '3D shapes', make: solids },
  { key: 'y5.reflection', year: 5, area: 'shape', name: 'Reflection', make: reflection },
  { key: 'y5.coordinates', year: 5, area: 'shape', name: 'Translation', make: (level) => coordinates(Math.max(level, 5)) },
];
