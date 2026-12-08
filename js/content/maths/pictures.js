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
