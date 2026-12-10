// Pictures for Science questions, drawn as SVG so they stay sharp and use each world's colours.
// Colours come from the theme: --link for lines, --accent for shading, --text for labels.
// Bulbs are never drawn lit, so a picture never gives the answer away.

const LINE = 'var(--link)';
const FILL = 'var(--accent)';
const TEXT = 'var(--text)';

function svg(w, h, body) {
  return `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" font-family="Lexend, sans-serif">${body}</svg>`;
}

function esc(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function label(x, y, text, { size = 16, anchor = 'middle', weight = 400 } = {}) {
  return `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" fill="${TEXT}">${esc(text)}</text>`;
}

// Split text into lines of at most max characters (whole words).
function wrap(text, max) {
  const lines = [];
  let line = '';
  for (const word of String(text).split(' ')) {
    if (line && (line + ' ' + word).length > max) { lines.push(line); line = word; } else line = line ? `${line} ${word}` : word;
  }
  if (line) lines.push(line);
  return lines;
}

function box(cx, cy, w, h, text, { size = 15, max = 16, fill = 'none' } = {}) {
  const lines = wrap(text, max);
  const top = cy - ((lines.length - 1) * (size + 3)) / 2 + size * 0.35;
  return `<rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="10" fill="${fill}" stroke="${LINE}" stroke-width="3"/>`
    + lines.map((l, i) => label(cx, top + i * (size + 3), l, { size })).join('');
}

function arrowHead(x, y, angle) {
  const a = (angle * Math.PI) / 180;
  const p = (d, s) => `${(x + 14 * Math.cos(a + s * d)).toFixed(1)},${(y + 14 * Math.sin(a + s * d)).toFixed(1)}`;
  return `<polygon points="${x},${y} ${p(Math.PI - 0.45, 1)} ${p(Math.PI - 0.45, -1)}" fill="${LINE}"/>`;
}

function arrow(x1, y1, x2, y2) {
  const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${LINE}" stroke-width="3"/>${arrowHead(x2, y2, angle)}`;
}

// ---------- Circuits ----------
// circuit({ top: [...], bottom: [...], labels: { 0: 'A' } }) draws a loop of wire.
// Parts: 'cell', 'bulb', 'switch-open', 'switch-closed', 'buzzer', 'motor', 'gap', or
// { gap: 'coin' } for an object bridging a gap. Parts are numbered top first, then bottom.
const PART_W = 70;

function cell(x, y) {
  return `<rect x="${x - 28}" y="${y - 14}" width="50" height="28" rx="5" fill="${FILL}" stroke="${LINE}" stroke-width="3"/>`
    + `<rect x="${x + 22}" y="${y - 6}" width="7" height="12" fill="${LINE}"/>`
    + label(x - 3, y + 6, '+', { size: 18, weight: 600 });
}

function bulb(x, y) {
  return `<path d="M${x - 12},${y + 6} L${x - 12},${y + 16} L${x + 12},${y + 16} L${x + 12},${y + 6}" fill="${FILL}" stroke="${LINE}" stroke-width="3"/>`
    + `<circle cx="${x}" cy="${y - 12}" r="20" fill="none" stroke="${LINE}" stroke-width="3"/>`
    + `<path d="M${x - 6},${y + 4} L${x - 6},${y - 12} Q${x},${y - 22} ${x + 6},${y - 12} L${x + 6},${y + 4}" fill="none" stroke="${LINE}" stroke-width="2"/>`;
}

function switchPart(x, y, closed) {
  const end = closed ? `${x + 24},${y}` : `${x + 18},${y - 24}`;
  return `<circle cx="${x - 24}" cy="${y}" r="5" fill="${LINE}"/><circle cx="${x + 24}" cy="${y}" r="5" fill="${LINE}"/>`
    + `<polyline points="${x - 24},${y} ${end}" fill="none" stroke="${LINE}" stroke-width="4" stroke-linecap="round"/>`;
}

function roundPart(x, y, letter) {
  return `<circle cx="${x}" cy="${y}" r="20" fill="${FILL}" stroke="${LINE}" stroke-width="3"/>` + label(x, y + 6, letter, { size: 17, weight: 600 });
}

function gapPart(x, y, object) {
  let body = `<circle cx="${x - 26}" cy="${y}" r="5" fill="${LINE}"/><circle cx="${x + 26}" cy="${y}" r="5" fill="${LINE}"/>`;
  if (object) body += box(x, y, 64, 30, object, { size: 13, max: 10, fill: 'var(--card, #fff)' });
  return body;
}

function drawPart(part, x, y) {
  if (part === 'cell') return cell(x, y);
  if (part === 'bulb') return bulb(x, y);
  if (part === 'switch-open') return switchPart(x, y, false);
  if (part === 'switch-closed') return switchPart(x, y, true);
  if (part === 'buzzer') return roundPart(x, y, 'B');
  if (part === 'motor') return roundPart(x, y, 'M');
  if (part === 'gap') return gapPart(x, y, null);
  if (part && part.gap) return gapPart(x, y, part.gap);
  return '';
}

const halfWidth = (part) => (part === 'cell' ? 30 : part === 'gap' || (part && part.gap) ? 26 : part === 'bulb' ? 12 : 24);

function wireRow(parts, y, left, right, labels, startIndex, labelBelow) {
  let body = '';
  let x = left;
  const step = (right - left) / (parts.length + 1);
  parts.forEach((part, i) => {
    const cx = left + step * (i + 1);
    const hw = halfWidth(part);
    body += `<line x1="${x}" y1="${y}" x2="${cx - hw}" y2="${y}" stroke="${LINE}" stroke-width="3"/>`;
    body += drawPart(part, cx, y);
    const name = labels[startIndex + i];
    if (name) body += label(cx, labelBelow ? y + 44 : y - 40, name, { size: 18, weight: 600 });
    x = cx + hw;
  });
  body += `<line x1="${x}" y1="${y}" x2="${right}" y2="${y}" stroke="${LINE}" stroke-width="3"/>`;
  return body;
}

export function circuit({ top = [], bottom = ['cell'], labels = {} } = {}) {
  const w = 420;
  const h = 230;
  const left = 30; const right = w - 30; const yTop = 70; const yBottom = 180;
  let body = wireRow(top, yTop, left, right, labels, 0, false);
  body += wireRow(bottom, yBottom, left, right, labels, top.length, true);
  body += `<line x1="${left}" y1="${yTop}" x2="${left}" y2="${yBottom}" stroke="${LINE}" stroke-width="3"/>`;
  body += `<line x1="${right}" y1="${yTop}" x2="${right}" y2="${yBottom}" stroke="${LINE}" stroke-width="3"/>`;
  return svg(w, h + (Object.keys(labels).length ? 10 : 0), body);
}

// ---------- Food chains ----------
// chain(['grass', 'rabbit', 'fox']). Arrows point to the eater. Use '?' for a missing link.
export function chain(names) {
  const bw = names.length > 3 ? 104 : 120; const gap = 30; const h = 90;
  const w = names.length * bw + (names.length - 1) * gap + 8;
  let body = '';
  names.forEach((name, i) => {
    const x = 4 + i * (bw + gap);
    body += box(x + bw / 2, h / 2, bw, 64, name, { size: name === '?' ? 28 : 17, max: 11, fill: name === '?' ? FILL : 'none' });
    if (i < names.length - 1) body += arrow(x + bw + 3, h / 2, x + bw + gap - 3, h / 2);
  });
  return svg(w, h, body);
}

// ---------- Water cycle ----------
// The sea, the sun, a cloud and a hill, with numbered arrows:
// 1 evaporation (sea to air), 2 condensation (cloud forms), 3 precipitation (rain), 4 collection (river to sea).
export function waterCycle() {
  const w = 440; const h = 260;
  let body = '';
  body += `<circle cx="60" cy="50" r="26" fill="${FILL}" stroke="${LINE}" stroke-width="3"/>`;
  body += `<path d="M260,70 q0,-30 30,-30 q10,-25 40,-15 q30,-15 45,15 q30,0 25,30 z" fill="none" stroke="${LINE}" stroke-width="3"/>`;
  body += `<path d="M0,215 q30,-10 60,0 t60,0 t60,0 t60,0 L240,260 L0,260 z" fill="${FILL}" stroke="${LINE}" stroke-width="3"/>`;
  body += `<path d="M240,215 L330,120 L440,190 L440,260 L240,260" fill="none" stroke="${LINE}" stroke-width="3"/>`;
  for (let i = 0; i < 4; i += 1) body += `<line x1="${300 + i * 18}" y1="82" x2="${294 + i * 18}" y2="98" stroke="${LINE}" stroke-width="3"/>`;
  body += arrow(110, 195, 150, 100);
  body += label(112, 150, '1', { size: 22, weight: 600 });
  body += label(255, 40, '2', { size: 22, weight: 600 });
  body += arrow(400, 90, 400, 150);
  body += label(420, 125, '3', { size: 22, weight: 600 });
  body += `<path d="M370,190 q-40,10 -70,10 t-50,12" fill="none" stroke="${LINE}" stroke-width="3"/>` + arrowHead(250, 212, 160);
  body += label(320, 230, '4', { size: 22, weight: 600 });
  return svg(w, h, body);
}

// ---------- Thermometer ----------
// thermometer(25) shows a reading in degrees Celsius on a scale from min to max.
export function thermometer(value, { min = -10, max = 100, step = 10 } = {}) {
  const w = 160; const h = 320;
  const top = 40; const bottom = 260;
  const y = (v) => bottom - ((v - min) / (max - min)) * (bottom - top);
  let body = `<rect x="58" y="${top - 10}" width="24" height="${bottom - top + 20}" rx="12" fill="none" stroke="${LINE}" stroke-width="3"/>`;
  body += `<circle cx="70" cy="${bottom + 26}" r="22" fill="${FILL}" stroke="${LINE}" stroke-width="3"/>`;
  body += `<rect x="64" y="${y(value)}" width="12" height="${bottom + 8 - y(value)}" fill="${FILL}"/>`;
  for (let v = min; v <= max; v += step / 2) {
    const major = (v - min) % step === 0;
    body += `<line x1="82" y1="${y(v)}" x2="${major ? 96 : 90}" y2="${y(v)}" stroke="${LINE}" stroke-width="2"/>`;
    if (major) body += label(102, y(v) + 5, String(v).replace('-', '\u2212'), { size: 14, anchor: 'start' });
  }
  body += label(110, 18, '°C', { size: 16, weight: 600 });
  return svg(w, h, body);
}

// ---------- Bar charts and tables ----------
// barChart({ labels: [...], values: [...], unit: 'cm', axis: 'Distance (cm)', max: 50, step: 10 })
export function barChart({ labels, values, axis = '', max, step }) {
  const top = Math.max(...values);
  const s = step || (top <= 10 ? 2 : top <= 50 ? 10 : top <= 100 ? 20 : 50);
  const m = max || Math.ceil(top / s) * s;
  const w = 440; const h = 270;
  const left = 62; const right = w - 10; const base = 220; const high = 24;
  const y = (v) => base - (v / m) * (base - high);
  let body = '';
  for (let v = 0; v <= m; v += s) {
    body += `<line x1="${left}" y1="${y(v)}" x2="${right}" y2="${y(v)}" stroke="${LINE}" stroke-width="1" opacity="0.35"/>`;
    body += label(left - 8, y(v) + 5, String(v), { size: 13, anchor: 'end' });
  }
  const slot = (right - left) / labels.length;
  labels.forEach((name, i) => {
    const bw = Math.min(60, slot * 0.6);
    const x = left + slot * i + (slot - bw) / 2;
    body += `<rect x="${x}" y="${y(values[i])}" width="${bw}" height="${base - y(values[i])}" fill="${FILL}" stroke="${LINE}" stroke-width="2"/>`;
    wrap(name, 11).forEach((line, j) => { body += label(x + bw / 2, base + 20 + j * 16, line, { size: 13 }); });
  });
  body += `<line x1="${left}" y1="${high - 6}" x2="${left}" y2="${base}" stroke="${LINE}" stroke-width="3"/>`;
  body += `<line x1="${left}" y1="${base}" x2="${right}" y2="${base}" stroke="${LINE}" stroke-width="3"/>`;
  if (axis) body += `<text x="16" y="${(base + high) / 2}" font-size="13" text-anchor="middle" fill="${TEXT}" transform="rotate(-90 16 ${(base + high) / 2})">${esc(axis)}</text>`;
  return svg(w, h, body);
}

// table({ head: ['Material', 'Did the bulb light?'], rows: [['foil', 'yes'], ...] })
export function table({ head, rows }) {
  const cols = head.length;
  const w = 440; const rowH = 34;
  const h = rowH * (rows.length + 1) + 4;
  const cw = (w - 4) / cols;
  let body = `<rect x="2" y="2" width="${w - 4}" height="${rowH}" fill="${FILL}"/>`;
  [head, ...rows].forEach((row, r) => {
    row.forEach((cell, c) => { body += label(2 + cw * c + cw / 2, 2 + r * rowH + 23, cell, { size: 14, weight: r === 0 ? 600 : 400 }); });
  });
  for (let r = 0; r <= rows.length + 1; r += 1) body += `<line x1="2" y1="${2 + r * rowH}" x2="${w - 2}" y2="${2 + r * rowH}" stroke="${LINE}" stroke-width="2"/>`;
  for (let c = 0; c <= cols; c += 1) body += `<line x1="${2 + c * cw}" y1="2" x2="${2 + c * cw}" y2="${h - 2}" stroke="${LINE}" stroke-width="2"/>`;
  return svg(w, h, body);
}

// ---------- Classification keys ----------
// key({ q: 'Does it have legs?', yes: { q: '...', yes: 'spider', no: 'ant' }, no: 'worm' })
// Two levels at most. Leaves are names; use '?' for one the child must work out.
export function key(tree) {
  const w = 460; const h = 300;
  let body = '';
  const node = (n, x, y, width) => {
    if (typeof n === 'string') return box(x, y, Math.min(width, 100), 40, n, { size: 14, max: 11, fill: n === '?' ? FILL : 'none' });
    let out = box(x, y, Math.min(width, 200), 52, n.q, { size: 13, max: 22 });
    const child = (sub, dx, word) => {
      const cx = x + dx; const cy = y + 120;
      out += `<line x1="${x}" y1="${y + 26}" x2="${cx}" y2="${cy - 26}" stroke="${LINE}" stroke-width="3"/>`;
      out += label((x + cx) / 2 + (dx < 0 ? -18 : 18), y + 62, word, { size: 13, weight: 600 });
      out += node(sub, cx, cy, width / 2);
    };
    child(n.yes, -width / 4, 'Yes');
    child(n.no, width / 4, 'No');
    return out;
  };
  body += node(tree, w / 2, 32, w);
  return svg(w, h - (typeof tree.yes === 'string' && typeof tree.no === 'string' ? 110 : 0), body);
}

// ---------- Bottles for pitch ----------
// bottles([20, 50, 80]) draws glass bottles labelled A, B, C with water to that percentage.
export function bottles(levels) {
  const bw = 70; const gap = 30; const h = 210;
  const w = levels.length * bw + (levels.length - 1) * gap + 8;
  let body = '';
  levels.forEach((level, i) => {
    const x = 4 + i * (bw + gap);
    const top = 50; const base = 180;
    const water = base - (level / 100) * (base - top);
    body += `<rect x="${x + 4}" y="${water}" width="${bw - 8}" height="${base - water}" fill="${FILL}"/>`;
    body += `<path d="M${x + bw / 2 - 10},10 L${x + bw / 2 - 10},30 Q${x},40 ${x},${top} L${x},${base} L${x + bw},${base} L${x + bw},${top} Q${x + bw},40 ${x + bw / 2 + 10},30 L${x + bw / 2 + 10},10" fill="none" stroke="${LINE}" stroke-width="3"/>`;
    body += label(x + bw / 2, 204, String.fromCharCode(65 + i), { size: 18, weight: 600 });
  });
  return svg(w, h, body);
}

// ---------- Life cycles ----------
// lifeCycle(['egg', 'larva', 'pupa', 'adult']) draws the stages round a loop with arrows.
// Use '?' for a stage the child must work out.
export function lifeCycle(stages) {
  const w = 440; const h = 300;
  const cx = w / 2; const cy = h / 2; const rx = 150; const ry = 100;
  const n = stages.length;
  const at = (i) => {
    const a = -Math.PI / 2 + (i / n) * 2 * Math.PI;
    return [cx + rx * Math.cos(a), cy + ry * Math.sin(a), a];
  };
  let body = '';
  for (let i = 0; i < n; i += 1) {
    const a1 = -Math.PI / 2 + ((i + 0.3) / n) * 2 * Math.PI;
    const a2 = -Math.PI / 2 + ((i + 0.7) / n) * 2 * Math.PI;
    const x1 = cx + rx * Math.cos(a1); const y1 = cy + ry * Math.sin(a1);
    const x2 = cx + rx * Math.cos(a2); const y2 = cy + ry * Math.sin(a2);
    body += `<path d="M${x1.toFixed(1)},${y1.toFixed(1)} A${rx},${ry} 0 0 1 ${x2.toFixed(1)},${y2.toFixed(1)}" fill="none" stroke="${LINE}" stroke-width="3"/>`;
    const angle = (Math.atan2(ry * Math.cos(a2), -rx * Math.sin(a2)) * 180) / Math.PI;
    body += arrowHead(Number(x2.toFixed(1)), Number(y2.toFixed(1)), angle);
  }
  stages.forEach((name, i) => {
    const [x, y] = at(i);
    body += box(x, y, 112, 46, name, { size: name === '?' ? 24 : 15, max: 12, fill: name === '?' ? FILL : 'var(--card, #fff)' });
  });
  return svg(w, h, body);
}

// ---------- The solar system ----------
// solarSystem({ mark: 3 }) draws the Sun and the 8 planets in order (sizes not to scale for
// distance). mark puts '?' on that planet (1 to 8) instead of its name. names: false hides all names
// and numbers the planets instead.
export const PLANETS = ['Mercury', 'Venus', 'Earth', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'];
export function solarSystem({ mark = 0, names = true } = {}) {
  const w = 460; const h = 170;
  const sizes = [7, 10, 10, 8, 24, 20, 14, 14];
  let body = `<circle cx="-40" cy="80" r="80" fill="${FILL}" stroke="${LINE}" stroke-width="3"/>`;
  body += label(14, 162, 'Sun', { size: 15, weight: 600 });
  let x = 62;
  PLANETS.forEach((name, i) => {
    const r = sizes[i];
    x += r + 10;
    body += `<circle cx="${x}" cy="80" r="${r}" fill="${i + 1 === mark ? FILL : 'none'}" stroke="${LINE}" stroke-width="3"/>`;
    if (i === 5) body += `<ellipse cx="${x}" cy="80" rx="${r + 9}" ry="5" fill="none" stroke="${LINE}" stroke-width="2"/>`;
    const text = !names ? String(i + 1) : i + 1 === mark ? '?' : name;
    const y = i % 2 === 0 ? 80 + r + 24 : 80 - r - 12;
    body += label(x, y, text, { size: i + 1 === mark || !names ? 20 : 14, weight: i + 1 === mark ? 600 : 400 });
    x += r + 10;
  });
  return svg(w, h, body);
}

// ---------- Day and night ----------
// The Sun on the left and the Earth with its far side in shadow. Points A (lit) and B (dark).
export function dayNight() {
  const w = 440; const h = 220;
  let body = `<circle cx="40" cy="110" r="40" fill="${FILL}" stroke="${LINE}" stroke-width="3"/>`;
  for (let i = 0; i < 3; i += 1) body += arrow(100, 70 + i * 40, 190, 70 + i * 40);
  body += `<circle cx="300" cy="110" r="80" fill="none" stroke="${LINE}" stroke-width="3"/>`;
  body += `<path d="M300,30 A80,80 0 0 1 300,190 Z" fill="${LINE}" opacity="0.55"/>`;
  body += `<circle cx="235" cy="110" r="6" fill="${TEXT}"/>` + label(250, 95, 'A', { size: 18, weight: 600 });
  body += `<circle cx="365" cy="110" r="6" fill="${TEXT}"/>` + label(350, 95, 'B', { size: 18, weight: 600 });
  body += label(40, 180, 'Sun', { size: 15, weight: 600 }) + label(300, 214, 'Earth', { size: 15, weight: 600 });
  return svg(w, h, body);
}

// ---------- The Moon's orbit ----------
// The Earth in the middle and the Moon on its path round the Earth, with an arrow.
export function moonOrbit() {
  const w = 300; const h = 240;
  let body = `<ellipse cx="150" cy="120" rx="120" ry="90" fill="none" stroke="${LINE}" stroke-width="2" stroke-dasharray="6 6"/>`;
  body += `<circle cx="150" cy="120" r="34" fill="${FILL}" stroke="${LINE}" stroke-width="3"/>` + label(150, 126, 'Earth', { size: 14, weight: 600 });
  body += `<circle cx="270" cy="120" r="14" fill="none" stroke="${LINE}" stroke-width="3"/>` + label(270, 152, 'Moon', { size: 14, weight: 600 });
  body += `<path d="M240,52 A120,90 0 0 0 150,30" fill="none" stroke="${LINE}" stroke-width="3"/>` + arrowHead(150, 30, 180);
  return svg(w, h, body);
}

// ---------- Levers, pulleys and gears ----------
// lever({ pivot: 0.5 }) draws a plank on a pivot with a load on the left and a push on the right.
// pivot is how far along the plank the pivot sits (0 is the load end, 1 the push end).
export function lever({ pivot = 0.5 } = {}) {
  const w = 440; const h = 190;
  const left = 30; const right = 410;
  const px = left + (right - left) * pivot;
  let body = `<polygon points="${px},120 ${px - 26},170 ${px + 26},170" fill="${FILL}" stroke="${LINE}" stroke-width="3"/>`;
  body += `<rect x="${left}" y="108" width="${right - left}" height="12" rx="4" fill="none" stroke="${LINE}" stroke-width="3"/>`;
  body += `<rect x="${left + 4}" y="62" width="54" height="46" rx="4" fill="${FILL}" stroke="${LINE}" stroke-width="3"/>` + label(left + 31, 92, 'load', { size: 14 });
  body += arrow(right - 20, 30, right - 20, 100) + label(right - 52, 40, 'push', { size: 14 });
  body += label(px, 188, 'pivot', { size: 14 });
  return svg(w, h + 6, body);
}

// pulley({ wheels: 1 }) draws a wheel hanging from a beam with a rope over it lifting a load.
export function pulley() {
  const w = 260; const h = 260;
  let body = `<line x1="20" y1="14" x2="240" y2="14" stroke="${LINE}" stroke-width="6"/>`;
  body += `<line x1="130" y1="14" x2="130" y2="50" stroke="${LINE}" stroke-width="3"/>`;
  body += `<circle cx="130" cy="80" r="30" fill="none" stroke="${LINE}" stroke-width="3"/><circle cx="130" cy="80" r="5" fill="${LINE}"/>`;
  body += `<line x1="100" y1="80" x2="100" y2="190" stroke="${LINE}" stroke-width="3"/>`;
  body += `<line x1="160" y1="80" x2="160" y2="220" stroke="${LINE}" stroke-width="3"/>`;
  body += `<rect x="72" y="190" width="56" height="46" rx="4" fill="${FILL}" stroke="${LINE}" stroke-width="3"/>` + label(100, 219, 'load', { size: 14 });
  body += arrow(190, 170, 190, 235) + label(216, 205, 'pull', { size: 14 });
  return svg(w, h, body);
}

// gears() draws a small gear (A) turning a big gear (B), with A's direction shown.
function gear(cx, cy, r, teeth) {
  let d = '';
  for (let i = 0; i < teeth * 2; i += 1) {
    const a = (i / (teeth * 2)) * 2 * Math.PI;
    const rr = i % 2 === 0 ? r + 8 : r;
    d += `${i ? 'L' : 'M'}${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)} `;
  }
  return `<path d="${d}Z" fill="none" stroke="${LINE}" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="6" fill="${LINE}"/>`;
}
export function gears() {
  const w = 400; const h = 220;
  let body = gear(110, 110, 50, 10) + gear(250, 110, 82, 16);
  body += label(110, 190, 'A', { size: 18, weight: 600 }) + label(250, 214, 'B', { size: 18, weight: 600 });
  body += `<path d="M70,40 A70,70 0 0 1 150,40" fill="none" stroke="${LINE}" stroke-width="3"/>` + arrowHead(150, 40, 35);
  return svg(w, h, body);
}

// ---------- Forces on a parachute ----------
// A parachutist with arrows: up labelled A, down labelled B.
export function parachute() {
  const w = 260; const h = 280;
  let body = `<path d="M40,90 Q130,-10 220,90 Z" fill="${FILL}" stroke="${LINE}" stroke-width="3"/>`;
  body += `<line x1="40" y1="90" x2="122" y2="170" stroke="${LINE}" stroke-width="2"/><line x1="220" y1="90" x2="138" y2="170" stroke="${LINE}" stroke-width="2"/>`;
  body += `<circle cx="130" cy="160" r="10" fill="none" stroke="${LINE}" stroke-width="3"/><line x1="130" y1="170" x2="130" y2="205" stroke="${LINE}" stroke-width="3"/>`;
  body += `<line x1="130" y1="205" x2="118" y2="230" stroke="${LINE}" stroke-width="3"/><line x1="130" y1="205" x2="142" y2="230" stroke="${LINE}" stroke-width="3"/>`;
  body += arrow(30, 110, 30, 40) + label(14, 80, 'A', { size: 18, weight: 600 });
  body += arrow(180, 210, 180, 272) + label(200, 248, 'B', { size: 18, weight: 600 });
  return svg(w, h, body);
}
