// Maths topics, Year 3: Shape and position, Data. make(level) works as in number-y3.js.
import { rand, pick, shuffle, band, choices } from './helpers.js';
import { plainAngle, linesPicture, sidesShape, turnArrow, flatShape, solidShape, lowBars, dataRows, lowTable } from '../pictures.js';

const an = (name) => (/^[aeiou]/.test(name) ? `an ${name}` : `a ${name}`);
const cap = (t) => t[0].toUpperCase() + t.slice(1);
const spin = () => rand(0, 23) * 15;

// ---------- Right angles and turns ----------

// Shapes with a known number of right angles inside.
const CORNERS = [
  ['rectangle', [[-80, -42], [80, -42], [80, 42], [-80, 42]], 4], ['square', [[-48, -48], [48, -48], [48, 48], [-48, 48]], 4],
  ['right triangle', [[-65, -46], [65, 46], [-65, 46]], 1], ['triangle', [[0, -48], [60, 46], [-60, 46]], 0],
  ['house', [[0, -56], [55, -14], [55, 48], [-55, 48], [-55, -14]], 2], ['ramp', [[-60, -44], [15, -44], [75, 44], [-60, 44]], 2],
  ['slanted', [[-45, -40], [85, -40], [45, 40], [-85, 40]], 0], ['corner off', [[-75, -46], [30, -46], [75, 0], [75, 46], [-75, 46]], 3],
];
const WAYS = ['up', 'right', 'down', 'left'];
const POINTS = ['north', 'east', 'south', 'west'];
const TURN = { 1: 'quarter turn', 2: 'half turn', 3: 'three-quarter turn', 4: 'whole turn' };

function rightAngles(level) {
  const kind = pick(level <= 3.5 ? ['is', 'fact'] : ['is', 'count', 'count', 'turn', 'turn', 'fact', 'compass']);
  if (kind === 'is') {
    const yes = Math.random() < 0.5;
    const deg = yes ? 90 : pick([35, 50, 60, 120, 135, 150]);
    const turn = level <= 3.5 ? 0 : spin();
    return { idPart: `is.${deg}.${turn}`, type: 'truefalse', picture: plainAngle(deg, turn), prompt: 'This is a right angle.', answer: yes, hint: 'A right angle is a square corner, like the corner of a book.', explanation: yes ? 'It is a square corner, so it is a right angle.' : `It is ${deg < 90 ? 'smaller' : 'bigger'} than a square corner, so it is not a right angle.` };
  }
  if (kind === 'count') {
    const [name, points, count] = pick(CORNERS);
    return { idPart: `count.${name.replace(' ', '-')}`, type: 'number', picture: sidesShape(points, []), prompt: 'How many right angles are inside?', say: 'How many right angles are inside this shape?', answer: count, hint: 'Look for square corners, like the corner of a book.', explanation: count ? `${count} of the corners ${count === 1 ? 'is a square corner' : 'are square corners'}.` : 'None of the corners are square corners.' };
  }
  if (kind === 'turn' || kind === 'compass') {
    const from = rand(0, 3); const by = rand(1, 3); const clock = Math.random() < 0.6;
    const to = (from + (clock ? by : 4 - by)) % 4;
    const right = `${by} right angle${by === 1 ? '' : 's'}`;
    const words = `${right}${by === 2 ? '' : clock ? ' clockwise' : ' anticlockwise'}`;
    const names = kind === 'turn' ? WAYS : POINTS;
    return {
      idPart: `${kind}.${from}.${by}.${by === 2 ? 'h' : clock ? 'c' : 'a'}`, type: 'choice', ...(kind === 'turn' ? { picture: turnArrow(from) } : {}),
      prompt: kind === 'turn' ? `The arrow turns ${words}. Where does it point?` : `You face ${names[from]} and turn ${words}. Which way do you face?`, choices: names, answer: names[to],
      hint: `One right angle is a quarter turn.${kind === 'compass' ? ' Clockwise goes north, east, south, west.' : ''}`, explanation: `${cap(right)} is a ${TURN[by]}. From ${names[from]} you end up ${kind === 'turn' ? 'pointing' : 'facing'} ${names[to]}.`,
    };
  }
  const n = rand(1, 4);
  if (Math.random() < 0.5) return { idPart: `fact.${n}`, type: 'number', prompt: `How many right angles make a ${TURN[n]}?`, answer: n, hint: 'A quarter turn is 1 right angle.', explanation: `A ${TURN[n]} is ${n} right angle${n === 1 ? '' : 's'}.` };
  return { idPart: `name.${n}`, type: 'choice', prompt: `What turn is ${n} right angle${n === 1 ? '' : 's'}?`, choices: Object.values(TURN), answer: TURN[n], hint: 'A quarter turn is 1 right angle.', explanation: `${n} right angle${n === 1 ? ' is' : 's make'} a ${TURN[n]}.` };
}

// ---------- Bigger or smaller than a right angle ----------

const SIZES = ['smaller than a right angle', 'a right angle', 'bigger than a right angle'];
function angleSizes(level) {
  const kind = pick(level <= 3.5 ? ['size'] : ['size', 'size', 'size', 'true', 'clock']);
  const deg = pick(band(level, [30, 45, 90, 135, 150], [25, 40, 55, 65, 90, 90, 115, 130, 145, 160], [70, 75, 90, 90, 105, 110]));
  const i = deg < 90 ? 0 : deg === 90 ? 1 : 2;
  const hint = 'Think of the corner of a book. Would the angle fit inside it, match it or open wider?';
  const turn = level <= 3.5 ? 0 : spin();
  if (kind === 'size') return { idPart: `size.${deg}.${turn}`, type: 'choice', picture: plainAngle(deg, turn), prompt: 'How big is this angle?', choices: SIZES, answer: SIZES[i], hint, explanation: `It ${['is not open as wide as', 'matches', 'is open wider than'][i]} a square corner, so it is ${SIZES[i]}.` };
  if (kind === 'true') { const j = pick([0, 2]); return { idPart: `true.${deg}.${turn}.${j}`, type: 'truefalse', picture: plainAngle(deg, turn), prompt: `This angle is ${SIZES[j]}.`, answer: i === j, hint, explanation: `It is ${SIZES[i]}.` }; }
  // Clock hands at whole hours: 3 and 9 make a right angle.
  const h = pick([1, 2, 3, 4, 5, 7, 8, 9, 10, 11]);
  const gap = Math.min(h, 12 - h);
  const k = gap < 3 ? 0 : gap === 3 ? 1 : 2;
  return { idPart: `clock.${h}`, type: 'choice', prompt: `At ${h} o'clock, what is the angle between the hands?`, choices: SIZES, answer: SIZES[k], hint: 'At 3 o\'clock the hands make a right angle.', explanation: `The hands are ${gap} number${gap === 1 ? '' : 's'} apart. A right angle is 3 apart, so it is ${SIZES[k]}.` };
}

// ---------- Types of line ----------

const WHAT = { horizontal: 'It goes straight across, like the horizon.', vertical: 'It goes straight up and down.', parallel: 'The lines stay the same distance apart and never meet.', perpendicular: 'The lines meet at a right angle.', neither: 'The lines are not the same distance apart, and they do not make a right angle.' };
const MEANS = [
  ['parallel', 'Which lines never meet?'], ['perpendicular', 'Which lines meet at a right angle?'], ['horizontal', 'Which line goes straight across?'], ['vertical', 'Which line goes straight up and down?'],
  ['parallel', 'What are the two rails of a straight train track?'], ['vertical', 'What sort of line is the edge of a wall from floor to ceiling?'], ['horizontal', 'What sort of line is the edge of a flat table top?'], ['perpendicular', 'What are the two lines in a plus sign?'],
];
const LINES = ['horizontal', 'vertical', 'parallel', 'perpendicular'];
function lineTypes(level) {
  const kind = pick(level <= 3.5 ? ['one', 'pair'] : ['one', 'pair', 'pair', 'means', 'means', 'true']);
  if (kind === 'means') { const i = rand(0, MEANS.length - 1); const [answer, prompt] = MEANS[i]; return { idPart: `means.${i}`, type: 'choice', prompt, choices: shuffle(LINES), answer, hint: 'Parallel lines never meet. Perpendicular lines meet at a square corner.', explanation: WHAT[answer] }; }
  if (kind === 'one') { const k = pick(['horizontal', 'vertical', 'diagonal']); return { idPart: `one.${k}`, type: 'choice', picture: linesPicture(k), prompt: 'What sort of line is this?', choices: ['horizontal', 'vertical', 'neither'], answer: k === 'diagonal' ? 'neither' : k, hint: 'Horizontal goes across. Vertical goes up and down.', explanation: k === 'diagonal' ? 'It slopes, so it is neither.' : WHAT[k] }; }
  const k = pick(['parallel', 'perpendicular', 'neither']);
  const turn = level <= 3.5 ? 0 : pick([0, 30, 45, 60, 90, 120, 150]);
  const hint = 'Would the lines ever meet? If they do, is it at a square corner?';
  if (kind === 'true') { const say = pick(['parallel', 'perpendicular']); return { idPart: `true.${k}.${turn}.${say}`, type: 'truefalse', picture: linesPicture(k, turn), prompt: `These lines are ${say}.`, answer: k === say, hint, explanation: WHAT[k] }; }
  return { idPart: `pair.${k}.${turn}`, type: 'choice', picture: linesPicture(k, turn), prompt: 'What are these two lines?', choices: ['parallel', 'perpendicular', 'neither'], answer: k, hint, explanation: WHAT[k] };
}

// ---------- 2D and 3D shapes ----------

// [what is asked, the answer, wrong answers that are not true of it, why]
const FLAT = [
  ['4 equal sides and 4 right angles', 'square', ['triangle', 'pentagon', 'rectangle that is not a square'], 'A square has 4 equal sides and 4 right angles.'],
  ['3 straight sides', 'triangle', ['square', 'pentagon', 'circle'], 'A triangle has 3 sides.'], ['5 straight sides', 'pentagon', ['hexagon', 'octagon', 'square'], 'A pentagon has 5 sides.'],
  ['6 straight sides', 'hexagon', ['pentagon', 'octagon', 'triangle'], 'A hexagon has 6 sides.'], ['8 straight sides', 'octagon', ['hexagon', 'pentagon', 'square'], 'An octagon has 8 sides.'],
  ['no straight sides', 'circle', ['triangle', 'square', 'hexagon'], 'A circle is one curved line.'], ['only 1 pair of parallel sides', 'trapezium', ['square', 'triangle', 'rectangle'], 'A trapezium has 1 pair of parallel sides.'],
];
const SOLID = [
  { name: 'cube', kind: 'cube', faces: 6, edges: 12, vertices: 8, tell: '6 square faces' }, { name: 'cuboid', kind: 'cuboid', faces: 6, edges: 12, vertices: 8 },
  { name: 'square-based pyramid', kind: 'pyramid', faces: 5, edges: 8, vertices: 5, tell: '1 square face and 4 triangle faces' }, { name: 'triangular prism', kind: 'prism', faces: 5, edges: 9, vertices: 6, tell: '2 triangle faces and 3 rectangle faces' },
  { name: 'cylinder', kind: 'cylinder', tell: '2 circle faces and 1 curved surface' }, { name: 'cone', kind: 'cone', tell: '1 circle face and a point' }, { name: 'sphere', kind: 'sphere', tell: '1 curved surface and no edges' },
];
function shapes(level) {
  const kind = pick(level <= 3.5 ? ['flat', 'name'] : ['flat', 'flat', 'name', 'count', 'count', 'tell', 'pairs']);
  if (kind === 'flat') { const [q, answer, wrong, why] = pick(FLAT); return { idPart: `flat.${answer}`, type: 'choice', prompt: `Which shape has ${q}?`, choices: shuffle([answer, ...wrong]), answer, hint: 'Picture each shape and count its sides.', explanation: why }; }
  if (kind === 'pairs') {
    const [shape, name, answer] = pick([['square', 'square', 2], ['rectangle', 'rectangle', 2], ['hexagon', 'regular hexagon', 3], ['octagon', 'regular octagon', 4], ['triangle', 'triangle', 0]]);
    return { idPart: `pairs.${shape}`, type: 'number', picture: flatShape(shape), prompt: 'How many pairs of parallel sides does it have?', say: `This is ${an(name)}. How many pairs of parallel sides does it have?`, answer, hint: 'Look for sides that face each other and would never meet.', explanation: answer ? `${cap(an(name))} has ${answer} pairs of parallel sides.` : 'All the sides of a triangle meet, so none are parallel.' };
  }
  const others = (s) => () => pick(SOLID.filter((x) => x.name !== s.name && !(s.name === 'cube' && x.name === 'cuboid'))).name;
  if (kind === 'name') { const s = pick(SOLID); return { idPart: `name.${s.kind}`, type: 'choice', picture: solidShape(s.kind), prompt: 'What 3D shape is this?', choices: choices(s.name, others(s)), answer: s.name, hint: 'Look at the shape of each face.', explanation: `It has ${s.tell || '6 rectangle faces'}, so it is ${an(s.name)}.` }; }
  if (kind === 'tell') { const s = pick(SOLID.filter((x) => x.tell)); return { idPart: `tell.${s.kind}`, type: 'choice', prompt: `Which 3D shape has ${s.tell}?`, choices: choices(s.name, others(s)), answer: s.name, hint: 'Picture each shape and think about its faces.', explanation: `${cap(an(s.name))} has ${s.tell}.` }; }
  const s = pick(SOLID.filter((x) => x.faces)); const part = pick(['faces', 'edges', 'vertices']);
  return { idPart: `count.${s.kind}.${part}`, type: 'number', picture: solidShape(s.kind), prompt: `How many ${part}?`, say: `This is ${an(s.name)}. How many ${part} does it have?`, answer: s[part], hint: { faces: 'Faces are the flat parts. Do not forget the ones at the back.', edges: 'Edges are the lines where two faces meet. Dashed lines are at the back.', vertices: 'Vertices are the corners. Some are at the back.' }[part], explanation: `${cap(an(s.name))} has ${s.faces} faces, ${s.edges} edges and ${s.vertices} vertices.` };
}

// ---------- Data ----------

const SETS = [['pets', ['cats', 'dogs', 'fish', 'rabbits']], ['fruit', ['apples', 'pears', 'plums', 'grapes']], ['colours', ['red', 'blue', 'green', 'pink']], ['sports', ['tennis', 'rugby', 'judo', 'football']]];

// One question about a chart of children's favourites. value() makes one number; picture(names, list) draws it.
function askData(id, value, picture, hint, level) {
  const [about, all] = pick(SETS);
  const names = shuffle(all);
  let list;
  do { list = names.map(value); } while (new Set(list).size !== list.length);
  const [i, j] = shuffle([0, 1, 2, 3]);
  const [big, small] = list[i] > list[j] ? [i, j] : [j, i];
  const kind = pick(level <= 3.5 ? ['read', 'most'] : ['read', 'read', 'more', 'more', 'both', 'all', 'most']);
  const base = { idPart: `${id}.${kind}.${names.map((x, k) => `${x}${list[k]}`).join('.')}.${i}${j}`, picture: picture(names, list) };
  const q = (rest) => ({ ...base, ...rest, say: `This shows favourite ${about}. ${rest.say || rest.prompt}` });
  if (kind === 'read') return q({ type: 'number', prompt: `How many chose ${names[i]}?`, answer: list[i], hint, explanation: `${list[i]} children chose ${names[i]}.` });
  if (kind === 'more') return q({ type: 'number', prompt: `How many more ${names[big]} than ${names[small]}?`, say: `How many more children chose ${names[big]} than ${names[small]}?`, answer: list[big] - list[small], hint: `${hint} Then take the smaller number away.`, explanation: `${list[big]} - ${list[small]} = ${list[big] - list[small]}.` });
  if (kind === 'both') return q({ type: 'number', prompt: `How many ${names[i]} and ${names[j]}?`, say: `How many children chose ${names[i]} or ${names[j]} altogether?`, answer: list[i] + list[j], hint: `${hint} Then add the two numbers.`, explanation: `${list[i]} + ${list[j]} = ${list[i] + list[j]}.` });
  if (kind === 'all') { const total = list.reduce((a, b) => a + b, 0); return q({ type: 'number', prompt: 'How many children altogether?', answer: total, hint: `${hint} Then add all four numbers.`, explanation: `${list.join(' + ')} = ${total}.` }); }
  const most = Math.random() < 0.5;
  const at = list.indexOf(most ? Math.max(...list) : Math.min(...list));
  return q({ type: 'choice', prompt: `Which was chosen by the ${most ? 'most' : 'fewest'}?`, choices: names, answer: names[at], hint, explanation: `${list[at]} children chose ${names[at]}. That is the ${most ? 'most' : 'fewest'}.` });
}

function bars(level) {
  const step = pick(band(level, [1, 2], [2, 5, 10], [4, 10, 20]));
  // Some bars stop halfway between two lines.
  const halves = level > 3.5 && step % 2 === 0;
  const value = () => { const x = rand(1, 5) * step; return halves && Math.random() < 0.35 ? x + step / 2 : x; };
  return askData(`bar${step}`, value, (names, list) => lowBars(names, list, step), `Each line is ${step} more.${halves ? ` Halfway between two lines is ${step / 2} more.` : ''}`, level);
}

function pictograms(level) {
  const each = pick(level <= 3.5 ? [2] : [2, 4, 5, 10]);
  const halves = level > 3.5 && each !== 5;
  const value = () => rand(1, 5) * each + (halves && Math.random() < 0.4 ? each / 2 : 0);
  return askData(`picto${each}`, value, (names, list) => dataRows('picture', names, list, each), `Each circle is ${each} children.${halves ? ` Half a circle is ${each / 2}.` : ''}`, level);
}

const TABLES = [
  ['books read', ['Mon', 'Tue', 'Wed'], ['Class 3', 'Class 4']], ['cakes sold', ['Fri', 'Sat', 'Sun'], ['Lemon', 'Cherry']],
  ['goals scored', ['May', 'June', 'July'], ['Reds', 'Blues']], ['birds seen', ['Mon', 'Tue', 'Wed'], ['Robins', 'Crows']],
];
const DAYS = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday' };
function tables(level) {
  const [about, cols, names] = pick(TABLES);
  const top = band(level, 12, 30, 90);
  let v;
  do { v = names.map(() => cols.map(() => rand(3, top))); } while (new Set(v.flat()).size !== 6);
  const [r, c] = [rand(0, 1), rand(0, 2)];
  const on = (k) => `${DAYS[cols[k]] ? 'on' : 'in'} ${DAYS[cols[k]] || cols[k]}`;
  const kind = pick(level <= 3.5 ? ['read'] : ['read', 'more', 'more', 'row', 'col', 'when']);
  const base = { idPart: `${kind}.${about.replace(' ', '-')}.${v.flat().join('.')}.${r}${c}`, picture: lowTable([['', ...cols], ...names.map((n, k) => [n, ...v[k]])]) };
  const hint = 'Find the row. Then go along to the right column.';
  const q = (rest) => ({ ...base, hint, ...rest, say: `The table shows ${about}. ${rest.prompt}` });
  if (kind === 'read') return q({ type: 'number', prompt: `What is the number for ${names[r]} ${on(c)}?`, answer: v[r][c], explanation: `${names[r]} ${on(c)} is ${v[r][c]}.` });
  if (kind === 'more') { const [a, b] = v[0][c] > v[1][c] ? [0, 1] : [1, 0]; return q({ type: 'number', prompt: `How many more for ${names[a]} than ${names[b]} ${on(c)}?`, answer: v[a][c] - v[b][c], hint: `${hint} Then take the smaller number away.`, explanation: `${v[a][c]} - ${v[b][c]} = ${v[a][c] - v[b][c]}.` }); }
  if (kind === 'row') { const t = v[r].reduce((a, b) => a + b, 0); return q({ type: 'number', prompt: `What is the total for ${names[r]}?`, answer: t, hint: `Add the three numbers in the ${names[r]} row.`, explanation: `${v[r].join(' + ')} = ${t}.` }); }
  if (kind === 'col') { const t = v[0][c] + v[1][c]; return q({ type: 'number', prompt: `What is the total ${on(c)}?`, answer: t, hint: `Add the two numbers under ${cols[c]}.`, explanation: `${v[0][c]} + ${v[1][c]} = ${t}.` }); }
  const most = Math.random() < 0.5;
  const at = v[r].indexOf(most ? Math.max(...v[r]) : Math.min(...v[r]));
  return q({ type: 'choice', prompt: `When was the ${most ? 'highest' : 'lowest'} number for ${names[r]}?`, choices: cols.map((x) => DAYS[x] || x), answer: DAYS[cols[at]] || cols[at], explanation: `${v[r][at]} is the ${most ? 'highest' : 'lowest'} number for ${names[r]}.` });
}

// ---------- The topic list ----------

export const SHAPE_DATA_Y3_TOPICS = [
  { key: 'y3.right_angles', year: 3, area: 'shape', name: 'Right angles and turns', make: rightAngles },
  { key: 'y3.angle_sizes', year: 3, area: 'shape', name: 'Bigger or smaller angles', make: angleSizes },
  { key: 'y3.lines', year: 3, area: 'shape', name: 'Types of line', make: lineTypes },
  { key: 'y3.shapes', year: 3, area: 'shape', name: '2D and 3D shapes', make: shapes },
  { key: 'y3.bar_charts', year: 3, area: 'data', name: 'Bar charts', make: bars },
  { key: 'y3.pictograms', year: 3, area: 'data', name: 'Pictograms', make: pictograms },
  { key: 'y3.tables', year: 3, area: 'data', name: 'Tables', make: tables },
];
