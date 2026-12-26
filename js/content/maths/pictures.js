// Pictures for Maths questions, drawn as SVG so they stay sharp and use each world's colours.
// Colours come from the theme: --link for lines, --accent for shading, --text for labels.

const LINE = 'var(--link)';
const FILL = 'var(--accent)';
const TEXT = 'var(--text)';

function svg(w, h, body) {
  return `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" font-family="Lexend, sans-serif">${body}</svg>`;
}

// A bar split into equal parts with some shaded.
export function fractionBar(parts, shaded) {
  const w = 400;
  const h = 70;
  const pw = (w - 8) / parts;
  let body = '';
  for (let i = 0; i < parts; i += 1) {
    body += `<rect x="${4 + i * pw}" y="4" width="${pw}" height="${h - 8}" fill="${i < shaded ? FILL : 'none'}" stroke="${LINE}" stroke-width="3"/>`;
  }
  return svg(w, h, body);
}

// A circle split into equal slices with some shaded.
export function fractionCircle(parts, shaded) {
  const r = 70;
  const c = 80;
  let body = '';
  for (let i = 0; i < parts; i += 1) {
    const a1 = (i / parts) * 2 * Math.PI - Math.PI / 2;
    const a2 = ((i + 1) / parts) * 2 * Math.PI - Math.PI / 2;
    const large = parts === 1 ? 1 : 0;
    const x1 = c + r * Math.cos(a1); const y1 = c + r * Math.sin(a1);
    const x2 = c + r * Math.cos(a2); const y2 = c + r * Math.sin(a2);
    body += `<path d="M${c},${c} L${x1.toFixed(1)},${y1.toFixed(1)} A${r},${r} 0 ${large} 1 ${x2.toFixed(1)},${y2.toFixed(1)} Z" fill="${i < shaded ? FILL : 'none'}" stroke="${LINE}" stroke-width="3"/>`;
  }
  return svg(160, 160, body);
}

// A 10 by 10 grid with some squares shaded (for hundredths and percentages).
export function hundredGrid(shaded) {
  const s = 26;
  let body = '';
  for (let i = 0; i < 100; i += 1) {
    const x = 4 + (i % 10) * s;
    const y = 4 + Math.floor(i / 10) * s;
    body += `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="${i < shaded ? FILL : 'none'}" stroke="${LINE}" stroke-width="1.5"/>`;
  }
  return svg(268, 268, body);
}

// An analogue clock. roman = true uses Roman numerals.
export function clock(hours, minutes, roman = false) {
  const c = 110;
  const r = 100;
  const nums = roman ? ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'] : ['12', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11'];
  let body = `<circle cx="${c}" cy="${c}" r="${r}" fill="var(--card)" stroke="${LINE}" stroke-width="5"/>`;
  for (let i = 0; i < 60; i += 1) {
    const a = (i / 60) * 2 * Math.PI;
    const big = i % 5 === 0;
    const r1 = r - (big ? 12 : 6);
    body += `<line x1="${(c + r1 * Math.sin(a)).toFixed(1)}" y1="${(c - r1 * Math.cos(a)).toFixed(1)}" x2="${(c + (r - 2) * Math.sin(a)).toFixed(1)}" y2="${(c - (r - 2) * Math.cos(a)).toFixed(1)}" stroke="${TEXT}" stroke-width="${big ? 3 : 1.5}"/>`;
  }
  nums.forEach((t, i) => {
    const a = (i / 12) * 2 * Math.PI;
    body += `<text x="${(c + (r - 30) * Math.sin(a)).toFixed(1)}" y="${(c - (r - 30) * Math.cos(a) + 7).toFixed(1)}" font-size="${roman ? 15 : 20}" font-weight="600" text-anchor="middle" fill="${TEXT}">${t}</text>`;
  });
  const ma = (minutes / 60) * 2 * Math.PI;
  const ha = (((hours % 12) + minutes / 60) / 12) * 2 * Math.PI;
  body += `<line x1="${c}" y1="${c}" x2="${(c + 50 * Math.sin(ha)).toFixed(1)}" y2="${(c - 50 * Math.cos(ha)).toFixed(1)}" stroke="${TEXT}" stroke-width="8" stroke-linecap="round"/>`;
  body += `<line x1="${c}" y1="${c}" x2="${(c + 80 * Math.sin(ma)).toFixed(1)}" y2="${(c - 80 * Math.cos(ma)).toFixed(1)}" stroke="${FILL}" stroke-width="5" stroke-linecap="round"/>`;
  body += `<circle cx="${c}" cy="${c}" r="7" fill="${TEXT}"/>`;
  return svg(220, 220, body);
}

// A rectangle with its side lengths written on it.
export function labelledRectangle(w, h, unit = 'cm') {
  const scale = Math.min(300 / w, 150 / h);
  const pw = w * scale;
  const ph = h * scale;
  const W = pw + 120;
  const H = ph + 70;
  const x = 60;
  const y = 20;
  return svg(W, H, `<rect x="${x}" y="${y}" width="${pw}" height="${ph}" fill="none" stroke="${LINE}" stroke-width="4"/>`
    + `<text x="${x + pw / 2}" y="${y + ph + 34}" font-size="22" text-anchor="middle" fill="${TEXT}">${w} ${unit}</text>`
    + `<text x="${x - 10}" y="${y + ph / 2 + 7}" font-size="22" text-anchor="end" fill="${TEXT}">${h} ${unit}</text>`);
}

// A shape made of squares on a grid. cells is a list of [col, row].
export function gridShape(cols, rows, cells) {
  const s = 34;
  let body = '';
  const on = new Set(cells.map(([c, r]) => `${c},${r}`));
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      body += `<rect x="${4 + c * s}" y="${4 + r * s}" width="${s}" height="${s}" fill="${on.has(`${c},${r}`) ? FILL : 'none'}" stroke="${LINE}" stroke-width="1.5" stroke-opacity="${on.has(`${c},${r}`) ? 1 : 0.4}"/>`;
    }
  }
  return svg(cols * s + 8, rows * s + 8, body);
}

// An L-shaped (rectilinear) shape with side lengths. Sides: full width W, full height H,
// with a corner of cw by ch cut from the top right. Only the labelled sides are shown.
export function lShape(W, H, cw, ch, unit = 'cm', hide = []) {
  const scale = Math.min(300 / W, 170 / H);
  const x = 70;
  const y = 20;
  const P = (a, b) => `${(x + a * scale).toFixed(1)},${(y + b * scale).toFixed(1)}`;
  const pts = [P(0, 0), P(W - cw, 0), P(W - cw, ch), P(W, ch), P(W, H), P(0, H)].join(' ');
  const label = (key, tx, ty, text, anchor = 'middle') => (hide.includes(key) ? `<text x="${tx}" y="${ty}" font-size="22" text-anchor="${anchor}" fill="${FILL}" font-weight="700">?</text>` : `<text x="${tx}" y="${ty}" font-size="20" text-anchor="${anchor}" fill="${TEXT}">${text} ${unit}</text>`);
  return svg(W * scale + 150, H * scale + 70, `<polygon points="${pts}" fill="none" stroke="${LINE}" stroke-width="4"/>`
    + label('top', x + ((W - cw) * scale) / 2, y - 6, W - cw)
    + label('left', x - 10, y + (H * scale) / 2 + 7, H, 'end')
    + label('bottom', x + (W * scale) / 2, y + H * scale + 30, W)
    + label('right', x + W * scale + 10, y + ((ch + H) * scale) / 2 + 7, H - ch, 'start')
    + label('step', x + (W - cw) * scale + 8, y + (ch * scale) / 2 + 7, ch, 'start'));
}

// ---------- Shape and position ----------

// An angle of the given size in degrees, with an arc. turn rotates the whole angle.
export function angle(deg, turn = 0) {
  const c = { x: 130, y: 120 };
  const r = 100;
  const a0 = (-turn * Math.PI) / 180;
  const a1 = (-(turn + deg) * Math.PI) / 180;
  const p = (a, len) => `${(c.x + len * Math.cos(a)).toFixed(1)},${(c.y + len * Math.sin(a)).toFixed(1)}`;
  let marker;
  if (deg === 90) {
    const s = 18;
    const u = (a) => [Math.cos(a) * s, Math.sin(a) * s];
    const [ux, uy] = u(a0); const [vx, vy] = u(a1);
    marker = `<path d="M${(c.x + ux).toFixed(1)},${(c.y + uy).toFixed(1)} L${(c.x + ux + vx).toFixed(1)},${(c.y + uy + vy).toFixed(1)} L${(c.x + vx).toFixed(1)},${(c.y + vy).toFixed(1)}" fill="none" stroke="${FILL}" stroke-width="3"/>`;
  } else {
    const ar = 30;
    const large = deg > 180 ? 1 : 0;
    marker = `<path d="M${p(a0, ar)} A${ar},${ar} 0 ${large} 0 ${p(a1, ar)}" fill="none" stroke="${FILL}" stroke-width="4"/>`;
  }
  return svg(260, 240, `${marker}<line x1="${c.x}" y1="${c.y}" x2="${p(a0, r).split(',')[0]}" y2="${p(a0, r).split(',')[1]}" stroke="${LINE}" stroke-width="5" stroke-linecap="round"/>`
    + `<line x1="${c.x}" y1="${c.y}" x2="${p(a1, r).split(',')[0]}" y2="${p(a1, r).split(',')[1]}" stroke="${LINE}" stroke-width="5" stroke-linecap="round"/>`
    + `<circle cx="${c.x}" cy="${c.y}" r="5" fill="${TEXT}"/>`);
}

// A polygon from points in "maths" coordinates (y up), fitted into the picture. line = optional
// dashed line [[x1,y1],[x2,y2]] in the same coordinates (for symmetry questions).
export function polygon(points, { line = null, fill = true } = {}) {
  const all = line ? [...points, ...line] : points;
  const xs = all.map((p) => p[0]); const ys = all.map((p) => p[1]);
  const minX = Math.min(...xs); const maxX = Math.max(...xs); const minY = Math.min(...ys); const maxY = Math.max(...ys);
  const scale = Math.min(260 / (maxX - minX || 1), 180 / (maxY - minY || 1));
  const W = (maxX - minX) * scale + 40; const H = (maxY - minY) * scale + 40;
  const P = ([x, y]) => `${(20 + (x - minX) * scale).toFixed(1)},${(20 + (maxY - y) * scale).toFixed(1)}`;
  let body = `<polygon points="${points.map(P).join(' ')}" fill="${fill ? FILL : 'none'}" fill-opacity="0.35" stroke="${LINE}" stroke-width="4" stroke-linejoin="round"/>`;
  if (line) body += `<line x1="${P(line[0]).split(',')[0]}" y1="${P(line[0]).split(',')[1]}" x2="${P(line[1]).split(',')[0]}" y2="${P(line[1]).split(',')[1]}" stroke="${TEXT}" stroke-width="3" stroke-dasharray="10 7"/>`;
  return svg(W, H, body);
}

// A first-quadrant grid from 0 to size, with labelled points and an optional vertical or horizontal mirror line.
export function coordGrid(size, points, { mirror = null } = {}) {
  const s = 30; const o = 34; const W = size * s + o + 20; const H = size * s + o + 20;
  const X = (x) => o + x * s; const Y = (y) => H - o - y * s;
  let body = '';
  for (let i = 0; i <= size; i += 1) {
    body += `<line x1="${X(i)}" y1="${Y(0)}" x2="${X(i)}" y2="${Y(size)}" stroke="${LINE}" stroke-opacity="0.3" stroke-width="1.5"/>`;
    body += `<line x1="${X(0)}" y1="${Y(i)}" x2="${X(size)}" y2="${Y(i)}" stroke="${LINE}" stroke-opacity="0.3" stroke-width="1.5"/>`;
    body += `<text x="${X(i)}" y="${Y(0) + 22}" font-size="15" text-anchor="middle" fill="${TEXT}">${i}</text>`;
    if (i > 0) body += `<text x="${X(0) - 10}" y="${Y(i) + 5}" font-size="15" text-anchor="end" fill="${TEXT}">${i}</text>`;
  }
  body += `<line x1="${X(0)}" y1="${Y(0)}" x2="${X(size)}" y2="${Y(0)}" stroke="${TEXT}" stroke-width="3"/><line x1="${X(0)}" y1="${Y(0)}" x2="${X(0)}" y2="${Y(size)}" stroke="${TEXT}" stroke-width="3"/>`;
  if (mirror) {
    body += mirror.x !== undefined
      ? `<line x1="${X(mirror.x)}" y1="${Y(0)}" x2="${X(mirror.x)}" y2="${Y(size)}" stroke="${FILL}" stroke-width="4" stroke-dasharray="10 6"/>`
      : `<line x1="${X(0)}" y1="${Y(mirror.y)}" x2="${X(size)}" y2="${Y(mirror.y)}" stroke="${FILL}" stroke-width="4" stroke-dasharray="10 6"/>`;
  }
  points.forEach(({ x, y, label }) => {
    body += `<circle cx="${X(x)}" cy="${Y(y)}" r="7" fill="${FILL}" stroke="${TEXT}" stroke-width="2"/>`;
    body += `<text x="${X(x) + 10}" y="${Y(y) - 10}" font-size="20" font-weight="700" fill="${TEXT}">${label}</text>`;
  });
  return svg(W, H, body);
}

// ---------- Data ----------

function axisSteps(max, step) {
  const out = [];
  for (let v = 0; v <= max; v += step) out.push(v);
  return out;
}

// A bar chart with labelled bars and a scale up the side.
export function barChart(labels, values, max, step, yTitle = '') {
  const W = 460; const H = 300; const left = 64; const bottom = 58; const top = 20;
  const plotH = H - bottom - top; const plotW = W - left - 10;
  const Y = (v) => H - bottom - (v / max) * plotH;
  const bw = plotW / labels.length;
  let body = '';
  axisSteps(max, step).forEach((v) => {
    body += `<line x1="${left}" y1="${Y(v)}" x2="${W - 10}" y2="${Y(v)}" stroke="${LINE}" stroke-opacity="0.25" stroke-width="1.5"/>`;
    body += `<text x="${left - 8}" y="${Y(v) + 5}" font-size="19" text-anchor="end" fill="${TEXT}">${v}</text>`;
  });
  labels.forEach((l, i) => {
    const x = left + i * bw + bw * 0.18;
    body += `<rect x="${x.toFixed(1)}" y="${Y(values[i]).toFixed(1)}" width="${(bw * 0.64).toFixed(1)}" height="${(H - bottom - Y(values[i])).toFixed(1)}" fill="${FILL}" stroke="${LINE}" stroke-width="2"/>`;
    body += `<text x="${(left + i * bw + bw / 2).toFixed(1)}" y="${H - bottom + 22}" font-size="19" text-anchor="middle" fill="${TEXT}">${l}</text>`;
  });
  body += `<line x1="${left}" y1="${Y(0)}" x2="${W - 10}" y2="${Y(0)}" stroke="${TEXT}" stroke-width="3"/><line x1="${left}" y1="${Y(0)}" x2="${left}" y2="${top - 6}" stroke="${TEXT}" stroke-width="3"/>`;
  if (yTitle) body += `<text x="14" y="${top + plotH / 2}" font-size="17" text-anchor="middle" fill="${TEXT}" transform="rotate(-90 14 ${top + plotH / 2})">${yTitle}</text>`;
  return svg(W, H, body);
}

// A line graph with points joined, x labels along the bottom.
export function lineGraph(labels, values, max, step, yTitle = '') {
  const W = 460; const H = 300; const left = 64; const bottom = 58; const top = 20;
  const plotH = H - bottom - top; const plotW = W - left - 46;
  const Y = (v) => H - bottom - (v / max) * plotH;
  const X = (i) => left + 15 + (i * plotW) / (labels.length - 1);
  let body = '';
  axisSteps(max, step).forEach((v) => {
    body += `<line x1="${left}" y1="${Y(v)}" x2="${W - 10}" y2="${Y(v)}" stroke="${LINE}" stroke-opacity="0.25" stroke-width="1.5"/>`;
    body += `<text x="${left - 8}" y="${Y(v) + 5}" font-size="19" text-anchor="end" fill="${TEXT}">${v}</text>`;
  });
  labels.forEach((l, i) => {
    body += `<line x1="${X(i)}" y1="${Y(0)}" x2="${X(i)}" y2="${top}" stroke="${LINE}" stroke-opacity="0.15" stroke-width="1.5"/>`;
    body += `<text x="${X(i)}" y="${H - bottom + 22}" font-size="17" text-anchor="middle" fill="${TEXT}">${l}</text>`;
  });
  body += `<polyline points="${values.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ')}" fill="none" stroke="${FILL}" stroke-width="4"/>`;
  values.forEach((v, i) => { body += `<circle cx="${X(i).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="6" fill="${FILL}" stroke="${TEXT}" stroke-width="2"/>`; });
  body += `<line x1="${left}" y1="${Y(0)}" x2="${W - 10}" y2="${Y(0)}" stroke="${TEXT}" stroke-width="3"/><line x1="${left}" y1="${Y(0)}" x2="${left}" y2="${top - 6}" stroke="${TEXT}" stroke-width="3"/>`;
  if (yTitle) body += `<text x="14" y="${top + plotH / 2}" font-size="17" text-anchor="middle" fill="${TEXT}" transform="rotate(-90 14 ${top + plotH / 2})">${yTitle}</text>`;
  return svg(W, H, body);
}

// A simple table: rows is a list of lists of text; the first row is the heading.
export function table(rows) {
  const colW = rows[0].map((_, c) => Math.max(...rows.map((r) => String(r[c]).length)) * 11 + 28);
  const rowH = 40;
  const W = colW.reduce((a, b) => a + b, 0) + 4;
  const H = rows.length * rowH + 4;
  let body = '';
  let y = 2;
  rows.forEach((r, ri) => {
    let x = 2;
    r.forEach((cell, ci) => {
      body += `<rect x="${x}" y="${y}" width="${colW[ci]}" height="${rowH}" fill="${ri === 0 ? FILL : 'none'}" fill-opacity="${ri === 0 ? 0.35 : 0}" stroke="${LINE}" stroke-width="2"/>`;
      body += `<text x="${x + colW[ci] / 2}" y="${y + 26}" font-size="17" ${ri === 0 || ci === 0 ? 'font-weight="700"' : ''} text-anchor="middle" fill="${TEXT}">${cell}</text>`;
      x += colW[ci];
    });
    y += rowH;
  });
  return svg(W, H, body);
}

// A triangle or parallelogram with its base and upright height marked (dashed line).
export function baseHeightShape(kind, base, height, unit = 'cm') {
  const lean = kind === 'triangle' ? 0.3 : 0.25;
  const pw = Math.max(150, Math.min(280, (base / height) * 140));
  const ph = 140;
  const x = 30;
  const y = 20;
  const top = x + pw * lean;
  const points = kind === 'triangle'
    ? `${x},${y + ph} ${x + pw},${y + ph} ${top},${y}`
    : `${x},${y + ph} ${x + pw},${y + ph} ${x + pw + pw * lean},${y} ${top},${y}`;
  const width = (kind === 'triangle' ? pw : pw * (1 + lean)) + 60;
  return svg(width, ph + 70, `<polygon points="${points}" fill="none" stroke="${LINE}" stroke-width="4"/>`
    + `<line x1="${top}" y1="${y}" x2="${top}" y2="${y + ph}" stroke="${FILL}" stroke-width="3" stroke-dasharray="8 6"/>`
    + `<polyline points="${top},${y + ph - 14} ${top + 14},${y + ph - 14} ${top + 14},${y + ph}" fill="none" stroke="${FILL}" stroke-width="2"/>`
    + `<text x="${top + 10}" y="${y + ph / 2 + 16}" font-size="22" fill="${TEXT}">${height} ${unit}</text>`
    + `<text x="${x + pw / 2}" y="${y + ph + 34}" font-size="22" text-anchor="middle" fill="${TEXT}">${base} ${unit}</text>`);
}

// ---------- Year 6 ----------

const along = (cx, cy, r, deg) => [cx + r * Math.cos((deg * Math.PI) / 180), cy - r * Math.sin((deg * Math.PI) / 180)];
const at = ([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`;

// Lines meeting at a point. parts: [{ deg, label }] going anticlockwise from the right.
// Parts adding up to 180 sit on a straight line; parts adding up to 360 go all the way round.
export function anglesAtPoint(parts) {
  const total = parts.reduce((t, p) => t + p.deg, 0);
  const half = total <= 180;
  const c = [170, half ? 150 : 135];
  const r = 125;
  let body = '';
  let from = 0;
  const ray = (deg) => { const [x, y] = along(...c, r, deg); return `<line x1="${c[0]}" y1="${c[1]}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${LINE}" stroke-width="4" stroke-linecap="round"/>`; };
  for (const p of parts) {
    body += ray(from);
    const ar = 28;
    body += `<path d="M${at(along(...c, ar, from))} A${ar},${ar} 0 ${p.deg > 180 ? 1 : 0} 0 ${at(along(...c, ar, from + p.deg))}" fill="none" stroke="${FILL}" stroke-width="3"/>`;
    const [tx, ty] = along(...c, p.deg < 50 ? 92 : 62, from + p.deg / 2);
    body += `<text x="${tx.toFixed(1)}" y="${(ty + 7).toFixed(1)}" font-size="22" font-weight="600" text-anchor="middle" fill="${TEXT}">${p.label}</text>`;
    from += p.deg;
  }
  if (half) body += ray(180);
  return svg(340, half ? 172 : 270, `${body}<circle cx="${c[0]}" cy="${c[1]}" r="5" fill="${TEXT}"/>`);
}

// A triangle drawn from its two bottom angles, with a label in each corner (left, right, top).
export function triangleAngles(left, right, labels) {
  const rad = (d) => (d * Math.PI) / 180;
  const h = (Math.sin(rad(left)) * Math.sin(rad(right))) / Math.sin(rad(left + right));
  const topX = h / Math.tan(rad(left));
  const minX = Math.min(0, topX); const maxX = Math.max(1, topX);
  const scale = Math.min(300 / (maxX - minX), 210 / h);
  const P = (x, y) => [20 + (x - minX) * scale, 20 + (h - y) * scale];
  const pts = [P(0, 0), P(1, 0), P(topX, h)];
  const sizes = [left, right, 180 - left - right];
  // Each label sits on the line that halves its corner, further in for sharper corners.
  const inward = [left / 2, 180 - right / 2, 180 + left + sizes[2] / 2];
  let body = `<polygon points="${pts.map(at).join(' ')}" fill="none" stroke="${LINE}" stroke-width="4" stroke-linejoin="round"/>`;
  pts.forEach((p, i) => {
    const d = Math.min(74, 24 / Math.sin(rad(sizes[i] / 2)));
    const [tx, ty] = along(p[0], p[1], d, inward[i]);
    body += `<text x="${tx.toFixed(1)}" y="${(ty + 7).toFixed(1)}" font-size="20" font-weight="600" text-anchor="middle" fill="${TEXT}">${labels[i]}</text>`;
  });
  return svg((maxX - minX) * scale + 40, h * scale + 40, body);
}

// A circle with one part picked out: 'radius', 'diameter' or 'circumference'. label is optional.
export function circlePart(part, label = '') {
  const c = 110; const r = 95;
  let body = `<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${part === 'circumference' ? FILL : LINE}" stroke-width="${part === 'circumference' ? 8 : 4}"/>`;
  if (part === 'radius') body += `<line x1="${c}" y1="${c}" x2="${c + r}" y2="${c}" stroke="${FILL}" stroke-width="5"/>`;
  if (part === 'diameter') body += `<line x1="${c - r}" y1="${c}" x2="${c + r}" y2="${c}" stroke="${FILL}" stroke-width="5"/>`;
  body += `<circle cx="${c}" cy="${c}" r="5" fill="${TEXT}"/>`;
  if (label) body += `<text x="${part === 'radius' ? c + r / 2 : c}" y="${c - 14}" font-size="22" font-weight="600" text-anchor="middle" fill="${TEXT}">${label}</text>`;
  return svg(220, 220, body);
}

// A flat net made of polygons. faces: lists of points, y going down, in any units.
export function net(faces) {
  const all = faces.flat();
  const xs = all.map((p) => p[0]); const ys = all.map((p) => p[1]);
  const minX = Math.min(...xs); const minY = Math.min(...ys);
  const w = Math.max(...xs) - minX; const h = Math.max(...ys) - minY;
  const s = Math.min(300 / w, 210 / h);
  return svg(w * s + 16, h * s + 16, faces.map((f) => `<polygon points="${f.map(([x, y]) => `${(8 + (x - minX) * s).toFixed(1)},${(8 + (y - minY) * s).toFixed(1)}`).join(' ')}" fill="${FILL}" fill-opacity="0.35" stroke="${LINE}" stroke-width="3" stroke-linejoin="round"/>`).join(''));
}

// A grid with all four quadrants, from -size to size. shape: optional list of points to join up.
export function fourQuadrants(size, points, { shape = null } = {}) {
  const s = 32; const o = 16; const W = size * 2 * s + o * 2;
  const X = (x) => o + (x + size) * s; const Y = (y) => o + (size - y) * s;
  let body = '';
  for (let i = -size; i <= size; i += 1) {
    body += `<line x1="${X(i)}" y1="${Y(-size)}" x2="${X(i)}" y2="${Y(size)}" stroke="${LINE}" stroke-opacity="0.3" stroke-width="1.5"/>`;
    body += `<line x1="${X(-size)}" y1="${Y(i)}" x2="${X(size)}" y2="${Y(i)}" stroke="${LINE}" stroke-opacity="0.3" stroke-width="1.5"/>`;
  }
  body += `<line x1="${X(-size)}" y1="${Y(0)}" x2="${X(size)}" y2="${Y(0)}" stroke="${TEXT}" stroke-width="3"/><line x1="${X(0)}" y1="${Y(-size)}" x2="${X(0)}" y2="${Y(size)}" stroke="${TEXT}" stroke-width="3"/>`;
  for (let i = -size; i <= size; i += 1) {
    if (i === 0) continue;
    body += `<text x="${X(i)}" y="${Y(0) + 21}" font-size="19" text-anchor="middle" fill="${TEXT}">${i}</text>`;
    body += `<text x="${X(0) - 7}" y="${Y(i) + 7}" font-size="19" text-anchor="end" fill="${TEXT}">${i}</text>`;
  }
  if (shape) body += `<polygon points="${shape.map(([x, y]) => `${X(x)},${Y(y)}`).join(' ')}" fill="${FILL}" fill-opacity="0.3" stroke="${LINE}" stroke-width="4" stroke-linejoin="round"/>`;
  points.forEach(({ x, y, label }) => {
    body += `<circle cx="${X(x)}" cy="${Y(y)}" r="7" fill="${FILL}" stroke="${TEXT}" stroke-width="2"/>`;
    body += `<text x="${X(x) + (x === size ? -10 : 10)}" y="${Y(y) + (y === size ? 24 : -10)}" font-size="25" font-weight="700" stroke="#fffdf5" stroke-width="6" paint-order="stroke" text-anchor="${x === size ? 'end' : 'start'}" fill="${TEXT}">${label}</text>`;
  });
  return svg(W, W, body);
}

// A pie chart. slices: [{ share, label, note }] where the shares add up to 1.
export function pieChart(slices) {
  const c = [150, 130]; const r = 122;
  let body = '';
  let from = 90;
  slices.forEach((sl, i) => {
    const deg = sl.share * 360;
    const to = from - deg;
    body += `<path d="M${at(c)} L${at(along(...c, r, from))} A${r},${r} 0 ${deg > 180 ? 1 : 0} 1 ${at(along(...c, r, to))} Z" fill="${i % 2 ? LINE : FILL}" fill-opacity="${[0.4, 0.2, 0.15, 0.4][i % 4]}" stroke="${LINE}" stroke-width="3" stroke-linejoin="round"/>`;
    const [tx, ty] = along(...c, r * (deg < 60 ? 0.72 : 0.6), from - deg / 2);
    body += `<text x="${tx.toFixed(1)}" y="${(ty + (sl.note ? -2 : 6)).toFixed(1)}" font-size="18" font-weight="600" text-anchor="middle" fill="${TEXT}">${sl.label}</text>`;
    if (sl.note) body += `<text x="${tx.toFixed(1)}" y="${(ty + 18).toFixed(1)}" font-size="17" text-anchor="middle" fill="${TEXT}">${sl.note}</text>`;
    from = to;
  });
  return svg(300, 260, body);
}

// Tens sticks (ten cubes each) and loose ones, for Year 2 place value.
export function tensAndOnes(tens, ones) {
  const s = 14;
  const top = 6;
  const cube = (x, y) => `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="${FILL}" stroke="${LINE}" stroke-width="1.5"/>`;
  const used = tens * 24 + (ones ? 16 + 54 : 0);
  const w = Math.max(360, used + 12);
  const left = (w - used) / 2;
  let body = '';
  for (let i = 0; i < tens; i += 1) for (let k = 0; k < 10; k += 1) body += cube(left + i * 24, top + k * s);
  // The ones stand in rows of up to three, from the bottom, well clear of the sticks.
  const x0 = left + tens * 24 + 16;
  for (let i = 0; i < ones; i += 1) body += cube(x0 + (i % 3) * 20, top + 9 * s - Math.floor(i / 3) * 20);
  return svg(w, top * 2 + 10 * s, body);
}

// A number line with a number at each end and an arrow above one place.
// ticks: how many equal steps are marked (0: only the ends).
export function numberLine(from, to, { ticks = 0, arrow }) {
  const x1 = 30;
  const x2 = 370;
  const y = 70;
  const at = (v) => x1 + ((v - from) / (to - from)) * (x2 - x1);
  let body = `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${LINE}" stroke-width="4" stroke-linecap="round"/>`;
  for (let i = 0; i <= (ticks || 1); i += 1) {
    const x = x1 + (i / (ticks || 1)) * (x2 - x1);
    const end = i === 0 || i === (ticks || 1);
    body += `<line x1="${x.toFixed(1)}" y1="${y - (end ? 14 : 9)}" x2="${x.toFixed(1)}" y2="${y + (end ? 14 : 9)}" stroke="${LINE}" stroke-width="${end ? 4 : 3}" stroke-linecap="round"/>`;
  }
  for (const v of [from, to]) body += `<text x="${at(v)}" y="${y + 40}" text-anchor="middle" font-size="22" font-weight="600" fill="${TEXT}">${v}</text>`;
  const a = at(arrow).toFixed(1);
  body += `<line x1="${a}" y1="8" x2="${a}" y2="36" stroke="${FILL}" stroke-width="7" stroke-linecap="round"/><path d="M${a},54 l-13,-20 h26 z" fill="${FILL}"/>`;
  return svg(400, 118, body);
}

// Equal groups of dots, each group in its own ring, up to three groups in a row (Year 2).
export function dotGroups(groups, each) {
  const cols = each === 10 ? 2 : 3;
  const perRow = each <= 5 ? each : 5;
  const bw = Math.max(64, perRow * 18 + 16);
  const bh = each > 5 ? 56 : 38;
  const across = Math.min(cols, groups);
  const w = across * (bw + 10) + 6;
  const rows = Math.ceil(groups / cols);
  let body = '';
  for (let k = 0; k < groups; k += 1) {
    const x = 6 + (k % cols) * (bw + 10);
    const y = 6 + Math.floor(k / cols) * (bh + 10);
    body += `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="19" fill="none" stroke="${LINE}" stroke-width="2.5"/>`;
    for (let i = 0; i < each; i += 1) {
      const cx = x + bw / 2 + ((i % perRow) - (perRow - 1) / 2) * 18;
      const cy = y + (each > 5 ? 19 + Math.floor(i / perRow) * 18 : bh / 2);
      body += `<circle cx="${cx}" cy="${cy}" r="6.5" fill="${FILL}" stroke="${LINE}" stroke-width="1.5"/>`;
    }
  }
  // Kept wide and low, so there is room for big number keys underneath.
  const wide = Math.max(380, w);
  return svg(wide, rows * (bh + 10) + 2, `<g transform="translate(${(wide - w) / 2},0)">${body}</g>`);
}

// A bar, circle or square in equal parts, with any chosen parts shaded (set: their numbers from 0).
export function fractionShape(shape, parts, set) {
  const fill = (i) => (set.includes(i) ? FILL : 'none');
  if (shape === 'circle') {
    const c = 80;
    const r = 70;
    let body = '';
    for (let i = 0; i < parts; i += 1) {
      const a = (k) => (k / parts) * 2 * Math.PI - Math.PI / 2;
      const at = (k) => `${(c + r * Math.cos(a(k))).toFixed(1)},${(c + r * Math.sin(a(k))).toFixed(1)}`;
      body += `<path d="M${c},${c} L${at(i)} A${r},${r} 0 0 1 ${at(i + 1)} Z" fill="${fill(i)}" stroke="${LINE}" stroke-width="3"/>`;
    }
    return svg(160, 160, body);
  }
  // A square in quarters is cut both ways; otherwise the parts are strips.
  const [w, h] = shape === 'square' ? [140, 140] : [300, 70];
  const cols = shape === 'square' ? (parts === 4 ? 2 : 1) : parts;
  const rows = parts / cols;
  let body = '';
  for (let i = 0; i < parts; i += 1) {
    body += `<rect x="${(4 + (i % cols) * (w / cols)).toFixed(1)}" y="${(4 + Math.floor(i / cols) * (h / rows)).toFixed(1)}" width="${(w / cols).toFixed(1)}" height="${(h / rows).toFixed(1)}" fill="${fill(i)}" stroke="${LINE}" stroke-width="3"/>`;
  }
  return svg(w + 8, h + 8, body);
}

// A bar in parts that are clearly NOT equal, with one shaded: it is not a half, third or quarter.
export function unequalParts(parts, shaded) {
  const sizes = { 2: [70, 230], 3: [50, 180, 70], 4: [40, 110, 35, 115] }[parts];
  let x = 4;
  let body = '';
  sizes.forEach((s, i) => {
    body += `<rect x="${x}" y="4" width="${s}" height="70" fill="${i === shaded ? FILL : 'none'}" stroke="${LINE}" stroke-width="3"/>`;
    x += s;
  });
  return svg(308, 78, body);
}

// A pencil lying along a ruler from 0 to its length in cm (up to 15).
export function ruler(length) {
  const x0 = 22;
  const s = 24;
  const end = x0 + length * s;
  let body = `<rect x="${x0}" y="12" width="${end - x0 - 16}" height="22" fill="${FILL}" stroke="${LINE}" stroke-width="2"/><path d="M${end - 16},12 L${end},23 L${end - 16},34 Z" fill="var(--card)" stroke="${LINE}" stroke-width="2" stroke-linejoin="round"/>`;
  body += `<rect x="6" y="42" width="${15 * s + 32}" height="52" rx="4" fill="none" stroke="${LINE}" stroke-width="2.5"/>`;
  for (let i = 0; i <= 15; i += 1) {
    body += `<line x1="${x0 + i * s}" y1="42" x2="${x0 + i * s}" y2="58" stroke="${LINE}" stroke-width="2.5"/>`;
    body += `<text x="${x0 + i * s}" y="78" text-anchor="middle" font-size="15" font-weight="600" fill="${TEXT}">${i}</text>`;
  }
  return svg(15 * s + 44, 100, body);
}

// A thermometer from 0 to 40, lying on its side so it fits above the number pad.
// by: how many degrees each mark is.
export function thermometer(value, by) {
  const x0 = 62;
  const s = 7.6;
  let body = `<rect x="${x0 - 22}" y="14" width="${40 * s + 40}" height="22" rx="11" fill="none" stroke="${LINE}" stroke-width="2.5"/>`;
  body += `<circle cx="28" cy="25" r="19" fill="#d92d3a" stroke="${LINE}" stroke-width="2.5"/><rect x="36" y="20" width="${(x0 + value * s - 36).toFixed(1)}" height="10" fill="#d92d3a"/>`;
  for (let v = 0; v <= 40; v += by) {
    const big = v % 10 === 0;
    const x = (x0 + v * s).toFixed(1);
    body += `<line x1="${x}" y1="40" x2="${x}" y2="${big ? 56 : 50}" stroke="${LINE}" stroke-width="${big ? 3 : 2}"/>`;
    if (big) body += `<text x="${x}" y="76" text-anchor="middle" font-size="18" font-weight="600" fill="${TEXT}">${v}</text>`;
  }
  return svg(392, 84, body);
}

// A measuring jug filled to a mark. by: each mark; label: how often a number is written.
export function jug(value, top, by, label) {
  const y0 = 122;
  const h = 104;
  const y = (v) => (y0 - (v / top) * h).toFixed(1);
  let body = `<rect x="70" y="${y(value)}" width="110" height="${(y0 - Number(y(value))).toFixed(1)}" fill="#5cb8ea"/>`;
  body += `<path d="M58,10 L70,20 V${y0} H180 V10" fill="none" stroke="${LINE}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="M180,34 h22 a10,10 0 0 1 10,10 v36 a10,10 0 0 1 -10,10 h-22" fill="none" stroke="${LINE}" stroke-width="4"/>`;
  for (let v = by; v <= top; v += by) {
    const big = v % label === 0;
    body += `<line x1="70" y1="${y(v)}" x2="${big ? 100 : 88}" y2="${y(v)}" stroke="${LINE}" stroke-width="${big ? 3 : 2}"/>`;
    if (big) body += `<text x="106" y="${(Number(y(v)) + 6).toFixed(1)}" font-size="17" font-weight="600" fill="${TEXT}">${v}</text>`;
  }
  return svg(380, 130, `<g transform="translate(55,0)">${body}</g>`); // wide and low, like the other pictures
}

// Coins (and £5 and £10 notes), drawn plainly with their value on. unit: 'p' or '£'.
const COIN = { // radius, colour, seven sides
  p1: [20, '#c9824f'], p2: [25, '#c9824f'], p5: [19, '#d3d7de'], p10: [25, '#d3d7de'], p20: [22, '#d3d7de', true], p50: [28, '#d3d7de', true],
  '£1': [23, '#e3bd57'], '£2': [28, '#e3bd57'],
};
export function coins(list, unit) {
  const dark = '#2b2a33';
  let x = 6;
  let body = '';
  for (const v of list) {
    const label = unit === 'p' ? `${v}p` : `£${v}`;
    const coin = COIN[unit === 'p' ? `p${v}` : label];
    if (!coin) {
      body += `<rect x="${x}" y="10" width="92" height="50" rx="4" fill="${v === 5 ? '#8fc7c2' : '#e0a568'}" stroke="${dark}" stroke-width="2"/><rect x="${x + 5}" y="15" width="82" height="40" rx="2" fill="none" stroke="${dark}" stroke-width="1"/><text x="${x + 46}" y="42" text-anchor="middle" font-size="22" font-weight="600" fill="${dark}">${label}</text>`;
      x += 100;
      continue;
    }
    const [r, colour, seven] = coin;
    const cx = x + r;
    if (seven) {
      const pts = [...Array(7).keys()].map((k) => { const a = (k / 7) * 2 * Math.PI - Math.PI / 2; return `${(cx + r * Math.cos(a)).toFixed(1)},${(35 + r * Math.sin(a)).toFixed(1)}`; }).join(' ');
      body += `<polygon points="${pts}" fill="${colour}" stroke="${dark}" stroke-width="2" stroke-linejoin="round"/>`;
    } else body += `<circle cx="${cx}" cy="35" r="${r}" fill="${colour}" stroke="${dark}" stroke-width="2"/>`;
    if (label === '£2') body += `<circle cx="${cx}" cy="35" r="20" fill="#d3d7de" stroke="${dark}" stroke-width="1"/>`;
    body += `<text x="${cx}" y="41" text-anchor="middle" font-size="${r < 21 ? 15 : 17}" font-weight="600" fill="${dark}">${label}</text>`;
    x += r * 2 + 8;
  }
  const w = Math.max(200, x - 2);
  return svg(w, 70, `<g transform="translate(${((w - (x - 2)) / 2).toFixed(1)},0)">${body}</g>`);
}

// ---------- Year 2 shapes and charts. All drawn wide and low, so the number keys stay big. ----------

const WIDE = 380;
const ring = (sides, r, cx, cy, turn = 0) => [...Array(sides).keys()].map((k) => {
  const a = (k / sides) * 2 * Math.PI - Math.PI / 2 + turn;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
});
const pts = (list) => list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
const shapeOf = (list, fill = FILL) => `<polygon points="${pts(list)}" fill="${fill}" fill-opacity="0.45" stroke="${LINE}" stroke-width="3.5" stroke-linejoin="round"/>`;

// A flat shape in the middle.
export function flatShape(kind) {
  const at = (list) => list.map(([x, y]) => [x + WIDE / 2, y + 65]);
  const own = {
    triangle: [[0, -52], [60, 48], [-60, 48]], triangle2: [[-60, -45], [60, 48], [-60, 48]], triangle3: [[30, -50], [75, 45], [-75, 30]],
    square: [[-50, -50], [50, -50], [50, 50], [-50, 50]], rectangle: [[-85, -38], [85, -38], [85, 38], [-85, 38]], rectangle2: [[-32, -55], [32, -55], [32, 55], [-32, 55]],
    house: [[0, -56], [55, -12], [55, 52], [-55, 52], [-55, -12]], lshape: [[-60, -52], [-10, -52], [-10, 5], [60, 5], [60, 52], [-60, 52]],
  };
  const c = WIDE / 2;
  if (kind === 'circle') return svg(WIDE, 130, `<circle cx="${c}" cy="65" r="55" fill="${FILL}" fill-opacity="0.45" stroke="${LINE}" stroke-width="3.5"/>`);
  const regular = { pentagon: [5, 0], hexagon: [6, 0], octagon: [8, Math.PI / 8] }[kind];
  return svg(WIDE, 130, shapeOf(regular ? ring(regular[0], 57, c, kind === 'pentagon' ? 70 : 65, regular[1]) : at(own[kind])));
}

// A 3D shape. Edges at the back are dashed.
export function solidShape(kind) {
  const c = WIDE / 2;
  const line = (list, dash) => `<polyline points="${pts(list)}" fill="none" stroke="${LINE}" stroke-width="${dash ? 2 : 3.5}" stroke-linejoin="round" stroke-linecap="round"${dash ? ' stroke-dasharray="6 5"' : ''}/>`;
  if (kind === 'sphere') return svg(WIDE, 130, `<circle cx="${c}" cy="65" r="55" fill="${FILL}" fill-opacity="0.45" stroke="${LINE}" stroke-width="3.5"/><path d="M${c - 55},65 a55,16 0 0 0 110,0" fill="none" stroke="${LINE}" stroke-width="2.5"/><path d="M${c - 55},65 a55,16 0 0 1 110,0" fill="none" stroke="${LINE}" stroke-width="2" stroke-dasharray="6 5"/>`);
  if (kind === 'cylinder') return svg(WIDE, 130, `<path d="M${c - 42},24 v82 a42,14 0 0 0 84,0 v-82" fill="${FILL}" fill-opacity="0.45" stroke="${LINE}" stroke-width="3.5"/><ellipse cx="${c}" cy="24" rx="42" ry="14" fill="${FILL}" fill-opacity="0.7" stroke="${LINE}" stroke-width="3.5"/><path d="M${c - 42},106 a42,14 0 0 1 84,0" fill="none" stroke="${LINE}" stroke-width="2" stroke-dasharray="6 5"/>`);
  if (kind === 'cone') return svg(WIDE, 130, `<path d="M${c - 50},104 L${c},8 L${c + 50},104 a50,15 0 0 1 -100,0" fill="${FILL}" fill-opacity="0.45" stroke="${LINE}" stroke-width="3.5" stroke-linejoin="round"/><path d="M${c - 50},104 a50,15 0 0 1 100,0" fill="none" stroke="${LINE}" stroke-width="2" stroke-dasharray="6 5"/>`);
  if (kind === 'pyramid') {
    const top = [c + 5, 8]; const a = [c - 65, 108]; const b = [c + 35, 118]; const d = [c + 72, 86]; const back = [c - 24, 78];
    return svg(WIDE, 130, shapeOf([a, top, b]) + shapeOf([b, top, d], LINE).replace('fill-opacity="0.45"', 'fill-opacity="0.2"') + line([a, back, d], true) + line([top, back], true));
  }
  if (kind === 'prism') {
    const f = [[c - 100, 112], [c - 60, 32], [c - 20, 112]]; const g = f.map(([x, y]) => [x + 110, y - 18]);
    return svg(WIDE, 130, shapeOf([f[1], g[1], g[2], f[2]], LINE).replace('fill-opacity="0.45"', 'fill-opacity="0.2"') + shapeOf(f) + line([f[0], g[0], g[2]], true) + line([g[0], g[1]], true));
  }
  // Cube and cuboid.
  const [w, h, dx, dy] = kind === 'cube' ? [78, 78, 32, 32] : [150, 58, 38, 38];
  const x = c - (w + dx) / 2; const y = 65 + (h + dy) / 2 - h;
  const p = (i, j, k) => [x + i * w + k * dx, y + j * h - k * dy];
  return svg(WIDE, 130, shapeOf([p(0, 0, 0), p(1, 0, 0), p(1, 1, 0), p(0, 1, 0)]) + shapeOf([p(0, 0, 0), p(0, 0, 1), p(1, 0, 1), p(1, 0, 0)]).replace('0.45', '0.25')
    + shapeOf([p(1, 0, 0), p(1, 0, 1), p(1, 1, 1), p(1, 1, 0)], LINE).replace('fill-opacity="0.45"', 'fill-opacity="0.2"')
    + line([p(0, 1, 0), p(0, 1, 1), p(1, 1, 1)], true) + line([p(0, 1, 1), p(0, 0, 1)], true));
}

// Right halves, from the top middle to the bottom middle, x from 0 to 60 and y from -55 to 55.
const HALVES = {
  heart: [[0, -30], [14, -50], [34, -55], [54, -44], [60, -22], [50, 4], [28, 32], [0, 55]], house: [[0, -55], [55, -10], [42, -10], [42, 52], [0, 52]],
  arrow: [[0, -55], [55, 0], [22, 0], [22, 52], [0, 52]], triangle: [[0, -52], [60, 48], [0, 48]],
  tree: [[0, -55], [36, -15], [22, -15], [52, 28], [10, 28], [10, 54], [0, 54]], kite: [[0, -55], [45, -18], [0, 55]],
  star: [[0, -55], [14, -18], [54, -16], [23, 8], [34, 48], [0, 25]], cup: [[0, -45], [55, -45], [45, 10], [12, 25], [12, 42], [36, 52], [0, 52]],
  crown: [[0, -45], [20, 0], [55, -40], [48, 48], [0, 48]], butterfly: [[0, -22], [30, -55], [60, -40], [48, -4], [56, 34], [30, 52], [0, 22]],
};
const LOPSIDED = {
  flag: [[-8, -55], [58, -32], [2, -10], [2, 55], [-8, 55]], boot: [[-30, -52], [8, -52], [8, 15], [55, 24], [55, 52], [-30, 52]], lshape: [[-45, -52], [-5, -52], [-5, 12], [45, 12], [45, 52], [-45, 52]],
  lightning: [[10, -55], [-35, 8], [-4, 8], [-14, 55], [36, -14], [6, -14], [28, -55]], ramp: [[-60, 45], [60, -45], [60, 45]], fish: [[-62, 0], [-25, -36], [22, -10], [55, -38], [55, 38], [22, 10], [-25, 36]],
};
// A shape with a dashed line down it. off: the line is clearly away from the middle.
export function foldShape(kind, off = false) {
  const c = WIDE / 2;
  const half = HALVES[kind];
  const list = half ? [...half, ...[...half].reverse().filter(([x]) => x > 0).map(([x, y]) => [-x, y])] : LOPSIDED[kind];
  const lx = c + (off ? 24 : 0);
  return svg(WIDE, 134, `${shapeOf(list.map(([x, y]) => [x + c, y + 67]))}<line x1="${lx}" y1="3" x2="${lx}" y2="131" stroke="${TEXT}" stroke-width="3" stroke-dasharray="8 6"/>`);
}

// A row of small shapes with a gap at the end, for patterns.
export function shapeRow(row) {
  const s = Math.min(46, (WIDE - 10) / (row.length + 1));
  const r = s * 0.38;
  const x0 = (WIDE - s * (row.length + 1)) / 2;
  let body = '';
  const draw = {
    circle: (x) => `<circle cx="${x.toFixed(1)}" cy="34" r="${r.toFixed(1)}" fill="${FILL}" stroke="${LINE}" stroke-width="2.5"/>`,
    square: (x) => shapeOf([[x - r, 34 - r], [x + r, 34 - r], [x + r, 34 + r], [x - r, 34 + r]], '#4aa3df'),
    triangle: (x) => shapeOf([[x, 34 - r * 1.1], [x + r * 1.15, 34 + r * 0.95], [x - r * 1.15, 34 + r * 0.95]], '#46b36b'),
    star: (x) => shapeOf(ring(10, r * 1.2, x, 35).map(([px, py], i) => (i % 2 ? [x + (px - x) * 0.45, 35 + (py - 35) * 0.45] : [px, py])), '#f0b429'),
    heart: (x) => { const k = r / 55; const h = HALVES.heart; return shapeOf([...h, ...[...h].reverse().filter(([a]) => a > 0).map(([a, b]) => [-a, b])].map(([a, b]) => [x + a * k, 34 + b * k]), '#d9508a'); },
  };
  row.forEach((kind, i) => { body += draw[kind](x0 + s * (i + 0.5)).replace('fill-opacity="0.45"', '').replace('stroke-width="3.5"', 'stroke-width="2.5"'); });
  const x = x0 + s * (row.length + 0.5);
  body += `<rect x="${(x - r).toFixed(1)}" y="${(34 - r).toFixed(1)}" width="${(r * 2).toFixed(1)}" height="${(r * 2).toFixed(1)}" rx="4" fill="none" stroke="${TEXT}" stroke-width="2" stroke-dasharray="5 4"/><text x="${x.toFixed(1)}" y="42" text-anchor="middle" font-size="22" font-weight="600" fill="${TEXT}">?</text>`;
  return svg(WIDE, 68, body);
}

// A big arrow on a dial. way: 0 up, 1 right, 2 down, 3 left.
export function turnArrow(way) {
  const c = WIDE / 2;
  return svg(WIDE, 130, `<circle cx="${c}" cy="65" r="60" fill="none" stroke="${LINE}" stroke-width="2.5"/><g transform="rotate(${way * 90} ${c} 65)"><path d="M${c},14 l26,32 h-15 v66 h-22 v-66 h-15 z" fill="${FILL}" stroke="${LINE}" stroke-width="3" stroke-linejoin="round"/></g>`);
}

const capital = (t) => t[0].toUpperCase() + t.slice(1);

// A chart with a row for each name. kind: 'tally', 'number' or 'picture' (each circle is `each` children).
export function dataRows(kind, names, list, each = 1) {
  const h = 30;
  const x1 = 100;
  const picture = kind === 'picture';
  const right = picture ? 262 : WIDE - 40;
  let body = '';
  names.forEach((name, i) => {
    const y = 3 + i * h;
    const mid = y + h / 2;
    body += `<rect x="3" y="${y}" width="${x1 - 3}" height="${h}" fill="${FILL}" fill-opacity="0.25" stroke="${LINE}" stroke-width="2"/><rect x="${x1}" y="${y}" width="${right - x1}" height="${h}" fill="none" stroke="${LINE}" stroke-width="2"/><text x="12" y="${mid + 7}" font-size="20" font-weight="600" fill="${TEXT}">${capital(name)}</text>`;
    if (kind === 'number') body += `<text x="${x1 + 22}" y="${mid + 8}" font-size="22" font-weight="600" fill="${TEXT}">${list[i]}</text>`;
    if (kind === 'tally') {
      for (let k = 0; k < list[i]; k += 1) {
        const bundle = Math.floor(k / 5);
        const x = x1 + 16 + bundle * 52;
        body += k % 5 === 4 ? `<line x1="${x - 7}" y1="${mid + 9}" x2="${x + 31}" y2="${mid - 9}" stroke="${TEXT}" stroke-width="3" stroke-linecap="round"/>`
          : `<line x1="${x + (k % 5) * 8}" y1="${mid - 10}" x2="${x + (k % 5) * 8}" y2="${mid + 10}" stroke="${TEXT}" stroke-width="3" stroke-linecap="round"/>`;
      }
    }
    if (picture) {
      const whole = Math.floor(list[i] / each);
      for (let k = 0; k < whole; k += 1) body += `<circle cx="${x1 + 17 + k * 26}" cy="${mid}" r="10" fill="${FILL}" stroke="${LINE}" stroke-width="2"/>`;
      if (list[i] % each) { const x = x1 + 17 + whole * 26; body += `<path d="M${x},${mid - 10} a10,10 0 0 0 0,20 z" fill="${FILL}" stroke="${LINE}" stroke-width="2"/>`; }
    }
  });
  if (picture) body += `<circle cx="284" cy="${3 + (names.length * h) / 2}" r="10" fill="${FILL}" stroke="${LINE}" stroke-width="2"/><text x="301" y="${10 + (names.length * h) / 2}" font-size="21" font-weight="600" fill="${TEXT}">is ${each}</text>`;
  return svg(WIDE, names.length * h + 6, body);
}

// A block graph: one block for each child, up to 6 high, with numbers up the side.
export function blockGraph(names, list) {
  const s = 17;
  const base = 6 * s + 8;
  const w = 84;
  const x0 = (WIDE - names.length * w) / 2 + 14;
  let body = '';
  for (let v = 0; v <= 6; v += 1) body += `<line x1="${x0 - 6}" y1="${base - v * s}" x2="${x0 + names.length * w}" y2="${base - v * s}" stroke="${LINE}" stroke-width="${v ? 1 : 3}" stroke-opacity="${v ? 0.3 : 1}"/><text x="${x0 - 12}" y="${base - v * s + 5}" text-anchor="end" font-size="16" font-weight="600" fill="${TEXT}">${v}</text>`;
  names.forEach((name, i) => {
    const x = x0 + i * w + 21;
    for (let k = 0; k < list[i]; k += 1) body += `<rect x="${x}" y="${base - (k + 1) * s}" width="42" height="${s}" fill="${FILL}" stroke="${LINE}" stroke-width="2"/>`;
    body += `<text x="${x + 21}" y="${base + 19}" text-anchor="middle" font-size="18" font-weight="600" fill="${TEXT}">${capital(name)}</text>`;
  });
  return svg(WIDE, base + 26, body);
}

// ---------- Year 3 pictures. Wide and low as well. ----------

// A strip along a ruler marked in millimetres, from 0 to its length (up to 100 mm).
export function mmRuler(mm) {
  const x0 = 20;
  const s = 3.4;
  let body = `<rect x="${x0}" y="10" width="${(mm * s).toFixed(1)}" height="22" fill="${FILL}" stroke="${LINE}" stroke-width="2"/><rect x="4" y="38" width="372" height="58" rx="4" fill="none" stroke="${LINE}" stroke-width="2.5"/>`;
  for (let i = 0; i <= 100; i += 1) {
    const x = (x0 + i * s).toFixed(1);
    const len = i % 10 === 0 ? 24 : i % 5 === 0 ? 17 : 10;
    body += `<line x1="${x}" y1="38" x2="${x}" y2="${38 + len}" stroke="${LINE}" stroke-width="${i % 10 === 0 ? 2.5 : 1.2}"/>`;
    if (i % 10 === 0) body += `<text x="${x}" y="82" text-anchor="middle" font-size="17" font-weight="600" fill="${TEXT}">${i / 10}</text>`;
  }
  return svg(WIDE, 100, body);
}

// Kitchen scales: a half circle dial from 0 to top. by: each mark; label: how often a number is written.
export function weighDial(value, top, by, label, unit) {
  const c = [WIDE / 2, 124];
  const ray = (v, r) => { const a = Math.PI * (1 - v / top); return [c[0] + r * Math.cos(a), c[1] - r * Math.sin(a)]; };
  let body = `<path d="M${c[0] - 112},${c[1]} a112,112 0 0 1 224,0 z" fill="var(--card)" stroke="${LINE}" stroke-width="3.5"/>`;
  for (let v = 0; v <= top; v += by) {
    const big = v % label === 0;
    const [x1, y1] = ray(v, 110); const [x2, y2] = ray(v, big ? 94 : 101);
    body += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${TEXT}" stroke-width="${big ? 3 : 1.8}"/>`;
    if (big) { const [x, y] = ray(v, 76); body += `<text x="${x.toFixed(1)}" y="${Math.min(y + 6, c[1] - 5).toFixed(1)}" text-anchor="middle" font-size="16" font-weight="600" fill="${TEXT}">${v}</text>`; }
  }
  const [nx, ny] = ray(value, 92);
  body += `<line x1="${c[0]}" y1="${c[1]}" x2="${nx.toFixed(1)}" y2="${ny.toFixed(1)}" stroke="#d92d3a" stroke-width="4" stroke-linecap="round"/><circle cx="${c[0]}" cy="${c[1]}" r="8" fill="${TEXT}"/><text x="${c[0] + 150}" y="${c[1] - 6}" text-anchor="middle" font-size="19" font-weight="600" fill="${TEXT}">${unit}</text>`;
  return svg(WIDE, 134, body);
}

// A shape with a length written beside each side. points go clockwise, in picture units around 0,0.
export function sidesShape(points, labels) {
  const c = [WIDE / 2, 72];
  const list = points.map(([x, y]) => [x + c[0], y + c[1]]);
  let body = shapeOf(list);
  list.forEach((p, i) => {
    if (!labels[i]) return;
    const q = list[(i + 1) % list.length];
    const [dx, dy] = [q[0] - p[0], q[1] - p[1]];
    const len = Math.hypot(dx, dy);
    // Outwards is to the left of the way round. Wide labels need more room beside upright sides.
    const [ox, oy] = [dy / len, -dx / len];
    const x = (p[0] + q[0]) / 2 + ox * (14 + Math.abs(ox) * 20);
    const y = (p[1] + q[1]) / 2 + oy * 14 + 6;
    body += `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" font-size="17" font-weight="600" fill="${TEXT}">${labels[i]}</text>`;
  });
  return svg(WIDE, 144, body);
}

// An angle with its inside shaded. deg is under 180; turn spins the whole picture.
export function plainAngle(deg, turn = 0) {
  const p = (d, r) => along(0, 0, r, d);
  const a = p(turn, 105); const b = p(turn + deg, 105);
  const xs = [0, a[0], b[0]]; const ys = [0, a[1], b[1]];
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  // Shrink to fit a low picture, then put it in the middle.
  const k = Math.min(1, 118 / (y1 - y0 || 1));
  const move = `translate(${(WIDE / 2 - ((x0 + x1) / 2) * k).toFixed(1)},${(66 - ((y0 + y1) / 2) * k).toFixed(1)}) scale(${k.toFixed(3)})`;
  const [s, e] = [p(turn, 42), p(turn + deg, 42)];
  return svg(WIDE, 132, `<g transform="${move}"><path d="M0,0 L${at(s)} A42,42 0 0 0 ${at(e)} Z" fill="${FILL}" fill-opacity="0.6"/><polyline points="${at(a)} 0,0 ${at(b)}" fill="none" stroke="${LINE}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>`);
}

// Straight lines: 'horizontal', 'vertical', 'diagonal', or a pair: 'parallel', 'perpendicular', 'neither'.
// turn spins a pair, so children do not only know them upright.
export function linesPicture(kind, turn = 0) {
  const c = [WIDE / 2, 65];
  const seg = (x1, y1, x2, y2) => `<line x1="${c[0] + x1}" y1="${c[1] + y1}" x2="${c[0] + x2}" y2="${c[1] + y2}" stroke="${LINE}" stroke-width="5" stroke-linecap="round"/>`;
  const body = {
    horizontal: seg(-80, 0, 80, 0), vertical: seg(0, -55, 0, 55), diagonal: seg(-50, 45, 50, -45),
    parallel: seg(-55, -20, 55, -20) + seg(-55, 20, 55, 20), perpendicular: seg(-55, 15, 55, 15) + seg(0, -50, 0, 50), neither: seg(-55, 22, 55, 22) + seg(-50, -30, 50, 8),
  }[kind];
  return svg(WIDE, 130, `<g transform="rotate(${turn} ${c[0]} ${c[1]})">${body}</g>`);
}

// A low bar chart, up to 6 scale lines high. step: what each line is worth.
export function lowBars(names, list, step) {
  const s = 18;
  const lines = Math.ceil(Math.max(...list) / step);
  const base = lines * s + 10;
  const w = 78;
  const x0 = (WIDE - names.length * w) / 2 + 16;
  let body = '';
  for (let v = 0; v <= lines; v += 1) body += `<line x1="${x0 - 6}" y1="${base - v * s}" x2="${x0 + names.length * w}" y2="${base - v * s}" stroke="${LINE}" stroke-width="${v ? 1 : 3}" stroke-opacity="${v ? 0.4 : 1}"/><text x="${x0 - 12}" y="${base - v * s + 5}" text-anchor="end" font-size="15" font-weight="600" fill="${TEXT}">${v * step}</text>`;
  names.forEach((name, i) => {
    const h = (list[i] / step) * s;
    const x = x0 + i * w + w / 2;
    body += `<rect x="${x - 20}" y="${(base - h).toFixed(1)}" width="40" height="${h.toFixed(1)}" fill="${FILL}" stroke="${LINE}" stroke-width="2"/><text x="${x}" y="${base + 19}" text-anchor="middle" font-size="17" font-weight="600" fill="${TEXT}">${capital(name)}</text>`;
  });
  return svg(WIDE, base + 26, body);
}

// A low table: a heading row, then rows that start with a name.
export function lowTable(rows) {
  const h = 34;
  const first = 96;
  const w = (WIDE - 6 - first) / (rows[0].length - 1);
  let body = '';
  rows.forEach((row, r) => row.forEach((cell, k) => {
    const x = 3 + (k ? first + (k - 1) * w : 0);
    const cw = k ? w : first;
    const head = r === 0 || k === 0;
    body += `<rect x="${x.toFixed(1)}" y="${3 + r * h}" width="${cw.toFixed(1)}" height="${h}" fill="${head ? FILL : 'none'}" fill-opacity="0.25" stroke="${LINE}" stroke-width="2"/><text x="${(x + cw / 2).toFixed(1)}" y="${3 + r * h + 24}" text-anchor="middle" font-size="18" font-weight="600" fill="${TEXT}">${cell}</text>`;
  }));
  return svg(WIDE, rows.length * h + 6, body);
}
