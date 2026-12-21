// Pixel art for the fishing game, drawn in code (the pack has no calculator, float or swimming fish).
// Every picture is drawn on a tiny canvas one pixel at a time, then given a dark outline, so
// they match the pack's look. Draw them scaled up with image smoothing OFF.

const OUTLINE = '#2f3142';

export function canvasOf(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

// Small drawing helpers on a 1:1 pixel canvas.
export function pen(ctx) {
  const px = (x, y, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); };
  const rect = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  // A straight line of single pixels (Bresenham).
  const line = (x0, y0, x1, y1, c) => {
    let dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      px(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  };
  // A filled ellipse.
  const ellipse = (cx, cy, rx, ry, c) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / (rx + 0.35), dy = (y - cy) / (ry + 0.35);
        if (dx * dx + dy * dy <= 1) px(x, y, c);
      }
    }
  };
  return { px, rect, line, ellipse };
}

// Adds a one pixel dark outline around everything drawn (up, down, left and right).
export function outline(canvas) {
  const ctx = canvas.getContext('2d');
  const { width: w, height: h } = canvas;
  const data = ctx.getImageData(0, 0, w, h);
  const solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && data.data[(y * w + x) * 4 + 3] > 0;
  ctx.fillStyle = OUTLINE;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!solid(x, y) && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) ctx.fillRect(x, y, 1, 1);
    }
  }
}

// ---- Fish (side on, facing right, 20 x 14 with room for the outline) ----

// Each species: colours and shape. Fish are always thrown back, so these only appear
// swimming and for a moment when one is caught.
export const FISH = [
  { id: 'goldfish', name: 'Goldfish', body: '#ff9f1c', belly: '#ffd166', fin: '#ff6b00', rx: 6, ry: 4 },
  { id: 'roach', name: 'Roach', body: '#aeb8c6', belly: '#e6ebf2', fin: '#e5533d', back: '#6f7d93', rx: 7, ry: 3.4 },
  { id: 'perch', name: 'Perch', body: '#7ea04d', belly: '#e9edc9', fin: '#e5533d', stripe: '#386641', rx: 7, ry: 4 },
  { id: 'minnow', name: 'Minnow', body: '#6bb7e0', belly: '#d7effa', fin: '#9ad1ee', back: '#1d4e89', stripe: '#1d4e89', rx: 5, ry: 2.6 },
  { id: 'trout', name: 'Trout', body: '#d9a0a0', belly: '#f7dede', fin: '#c97b7b', spots: '#7b1e22', back: '#8a8f6e', rx: 7.5, ry: 3.6 },
  { id: 'carp', name: 'Carp', body: '#c58940', belly: '#e8c27c', fin: '#a3661f', rx: 8, ry: 5 },
  // Very rare and very hard to reel in (added 19 Dec 2026). Kept last so it never swims about in the background.
  { id: 'golden_koi', name: 'Golden koi', body: '#f4c430', belly: '#fff1a8', fin: '#ffb000', back: '#d99a00', shine: '#ffffff', rx: 7.5, ry: 4 },
];

function drawFish(f) {
  const c = canvasOf(22, 14);
  const ctx = c.getContext('2d');
  const { px, ellipse, line } = pen(ctx);
  const cx = 12, cy = 7;
  // Tail (on the left, the fish faces right).
  const tx = cx - f.rx - 1;
  for (let i = 0; i < 4; i++) line(tx + 2 - i, cy, tx - 1 - i, cy - 2 - i + (i > 2 ? 1 : 0), f.fin);
  for (let i = 0; i < 4; i++) line(tx + 2 - i, cy, tx - 1 - i, cy + 2 + i - (i > 2 ? 1 : 0), f.fin);
  ellipse(cx, cy, f.rx, f.ry, f.body);
  // Lighter belly and darker back.
  for (let x = Math.floor(cx - f.rx + 1); x <= Math.ceil(cx + f.rx - 2); x++) px(x, Math.round(cy + f.ry - 1), f.belly);
  if (f.back) for (let x = Math.floor(cx - f.rx + 2); x <= Math.ceil(cx + f.rx - 2); x++) px(x, Math.round(cy - f.ry + 1), f.back);
  // Top fin.
  line(cx - 2, Math.round(cy - f.ry), cx, Math.round(cy - f.ry) - 2, f.fin);
  px(cx + 1, Math.round(cy - f.ry) - 1, f.fin);
  // Markings.
  if (f.stripe) for (const dx of [-2, 1, 4]) for (let y = -f.ry + 1; y <= f.ry - 1; y++) px(cx + dx, Math.round(cy + y), f.stripe);
  if (f.spots) [[-3, -1], [-1, 1], [1, -2], [3, 0], [-5, 1], [2, 2]].forEach(([dx, dy]) => px(cx + dx, cy + dy, f.spots));
  // Sparkles on a shiny fish.
  if (f.shine) [[-2, -1], [-1, -2], [3, 1]].forEach(([dx, dy]) => px(cx + dx, cy + dy, f.shine));
  // Eye.
  px(cx + f.rx - 3, cy - 1, '#ffffff');
  px(cx + f.rx - 2, cy - 1, '#1b1b2f');
  outline(c);
  return c;
}

// ---- School supplies (16 x 16 with room for the outline: drawn in 1..14) ----

export const SUPPLY_DRAW = {
  calculator({ rect, px }) {
    rect(3, 1, 10, 14, '#c9ced6');
    rect(3, 1, 10, 1, '#e5e8ec');
    rect(4, 2, 8, 3, '#8fe3c8');
    rect(4, 4, 8, 1, '#4c9f86');
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      px(4 + i * 2, 7 + j * 2, i === 3 && j === 3 ? '#e4572e' : '#4a4e69');
      px(5 + i * 2, 7 + j * 2, i === 3 && j === 3 ? '#e4572e' : '#4a4e69');
    }
  },
  ruler({ rect, px }) {
    rect(0, 5, 16, 6, '#f2c14e');
    rect(0, 5, 16, 1, '#f8dc8a');
    for (let x = 1; x < 16; x += 2) { px(x, 6, '#8a5a00'); if (x % 4 === 1) px(x, 7, '#8a5a00'); }
    rect(0, 10, 16, 1, '#c99a2e');
  },
  pencil({ px }) {
    const along = (i, c, c2) => { px(2 + i, 13 - i, c); px(3 + i, 13 - i, c2 || c); };
    along(0, '#3d3d3d'); // graphite tip
    along(1, '#f1d3a0'); along(2, '#f1d3a0'); // wood
    for (let i = 3; i <= 8; i++) along(i, '#f2c14e', '#d9a21b');
    along(9, '#b8bcc4'); // metal band
    along(10, '#ef8fa3'); along(11, '#ef8fa3'); // eraser
  },
  rubber({ rect, px }) {
    rect(1, 5, 14, 8, '#ef8fa3');
    rect(1, 5, 14, 2, '#f7b6c4');
    rect(4, 5, 6, 8, '#3a86ff');
    rect(4, 5, 6, 2, '#6aa6ff');
    rect(1, 12, 14, 1, '#c9627a');
    px(6, 9, '#ffffff'); px(7, 9, '#ffffff');
  },
  sharpener({ rect, px }) {
    rect(2, 4, 12, 9, '#2ec4b6');
    rect(2, 4, 12, 2, '#6ee0d4');
    rect(9, 7, 4, 3, '#b8bcc4');
    px(10, 8, '#4a4e69'); px(11, 8, '#4a4e69');
    rect(4, 7, 3, 4, '#1c5d57');
    px(5, 8, '#0b2d2a');
  },
  scissors({ line, px }) {
    line(8, 8, 3, 1, '#d7dbe2'); line(9, 8, 4, 1, '#aeb4bf');
    line(8, 8, 13, 1, '#d7dbe2'); line(7, 8, 12, 1, '#aeb4bf');
    px(8, 8, '#4a4e69');
    for (const [cx, cy] of [[4, 11], [11, 11]]) {
      for (const [dx, dy] of [[-1, -2], [0, -2], [1, -2], [-2, -1], [2, -1], [-2, 0], [2, 0], [-2, 1], [2, 1], [-1, 2], [0, 2], [1, 2]]) px(cx + dx, cy + dy, '#e4572e');
    }
    line(8, 8, 5, 10, '#e4572e'); line(8, 8, 10, 10, '#e4572e');
  },
  glue_stick({ rect, px }) {
    rect(5, 1, 6, 5, '#ff9f1c');
    rect(5, 1, 6, 1, '#ffc15e');
    rect(4, 6, 8, 1, '#c97500');
    rect(5, 7, 6, 8, '#f4f1ea');
    rect(5, 9, 6, 4, '#3a86ff');
    rect(5, 9, 6, 1, '#6aa6ff');
    px(7, 11, '#ffffff'); px(8, 11, '#ffffff');
  },
  protractor({ px, line }) {
    const cx = 7.5, cy = 13;
    for (let y = 0; y <= 13; y++) for (let x = 0; x < 16; x++) {
      const d = Math.hypot(x - cx, y - cy);
      if (d <= 7.4 && d >= 3.2) px(x, y, '#bfe3f2');
      else if (d < 3.2 && y >= 12) px(x, y, '#bfe3f2');
    }
    for (let a = 0; a <= 180; a += 20) {
      const r = (a * Math.PI) / 180;
      px(cx + Math.cos(r) * 6.4, cy - Math.sin(r) * 6.4, '#1d4e89');
    }
    line(1, 13, 14, 13, '#1d4e89');
  },
  compass({ line, px, rect }) {
    line(8, 2, 3, 14, '#d7dbe2'); line(9, 2, 4, 14, '#aeb4bf');
    line(8, 2, 13, 14, '#d7dbe2'); line(7, 2, 12, 14, '#aeb4bf');
    rect(6, 0, 4, 3, '#e4572e');
    px(3, 15, '#4a4e69'); px(4, 15, '#4a4e69');
    px(12, 14, '#f2c14e'); px(12, 15, '#3d3d3d'); px(13, 14, '#f2c14e');
    line(6, 8, 10, 8, '#8d99ae');
  },
  pencil_case({ rect, px }) {
    rect(0, 4, 16, 9, '#8e5ee6');
    rect(0, 4, 16, 2, '#b38cf5');
    rect(0, 8, 16, 1, '#ffd166');
    for (let x = 1; x < 15; x += 2) px(x, 9, '#5d3aa8');
    rect(12, 7, 2, 3, '#ffd166');
    rect(0, 12, 16, 1, '#6a40b8');
  },
  highlighter({ rect, px }) {
    rect(5, 0, 6, 4, '#e6f03a');
    rect(5, 0, 6, 1, '#f6fb8a');
    rect(4, 4, 8, 1, '#4a4e69');
    rect(4, 5, 8, 8, '#f5f5f0');
    rect(4, 5, 2, 8, '#e6f03a');
    rect(6, 7, 5, 3, '#ffffff');
    rect(7, 8, 3, 1, '#9aa1ad');
    rect(6, 13, 4, 2, '#e6f03a');
    rect(7, 15, 2, 1, '#b7c000');
  },
  stapler({ rect, px }) {
    rect(1, 11, 14, 3, '#4a4e69');
    rect(1, 5, 14, 6, '#e4572e');
    rect(1, 5, 14, 2, '#ff8a6b');
    rect(12, 9, 3, 3, '#b8341a');
    px(1, 9, '#2f3142'); px(1, 10, '#2f3142');
    rect(3, 11, 8, 1, '#2f3142');
  },
};

export const SUPPLIES = [
  { id: 'calculator', name: 'calculator' },
  { id: 'ruler', name: 'ruler' },
  { id: 'pencil', name: 'pencil' },
  { id: 'rubber', name: 'rubber' },
  { id: 'sharpener', name: 'sharpener' },
  { id: 'scissors', name: 'pair of scissors' },
  { id: 'glue_stick', name: 'glue stick' },
  { id: 'protractor', name: 'protractor' },
  { id: 'compass', name: 'compass' },
  { id: 'pencil_case', name: 'pencil case' },
  { id: 'highlighter', name: 'highlighter pen' },
  { id: 'stapler', name: 'stapler' },
];

function drawSupply(id) {
  const c = canvasOf(18, 18);
  const inner = canvasOf(16, 16);
  SUPPLY_DRAW[id](pen(inner.getContext('2d')));
  c.getContext('2d').drawImage(inner, 1, 1);
  outline(c);
  return c;
}

const cache = new Map();

// A fish or supply picture as a small canvas. Draw it with imageSmoothingEnabled = false.
export function fishSprite(id) {
  const key = `fish:${id}`;
  if (!cache.has(key)) cache.set(key, drawFish(FISH.find((f) => f.id === id)));
  return cache.get(key);
}

export function supplySprite(id) {
  const key = `supply:${id}`;
  if (!cache.has(key)) cache.set(key, drawSupply(id));
  return cache.get(key);
}

// The same picture as a data URL, for use in an <img> (pop-ups). Scaled up with sharp pixels.
export function spriteUrl(canvas, scale = 8) {
  const big = canvasOf(canvas.width * scale, canvas.height * scale);
  const ctx = big.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(canvas, 0, 0, big.width, big.height);
  return big.toDataURL('image/png');
}
