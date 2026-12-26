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
  const w = Math.max(240, used + 12);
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
