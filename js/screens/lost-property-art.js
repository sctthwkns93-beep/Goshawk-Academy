// The pictures for Lost Property (js/screens/lost-property.js), all drawn in code, in units. Things
// that can be stood on are bright with a light top edge; the wall behind is pale, so children can
// tell the two apart. x goes right and y goes DOWN here, with the floor at y 0.
import { PROPS } from '../world/sprites.js';

const INK = '#2b2230';
const BOOKS = ['#e0523f', '#3f7fe0', '#ffc94d', '#4cb86b', '#9a63d4', '#f08a3a'];

// look: 'corridor', 'library' or 'roof' (LEVELS in js/content/lost-property.js).
export function makeArt(g, images, flagColour, look = 'corridor') {
  const box = (colour, x, y, w, h) => { g.fillStyle = colour; g.fillRect(x, y, w, h); };
  const lined = (colour, x, y, w, h) => { box(INK, x, y, w, h); box(colour, x + 1, y + 1, w - 2, h - 2); };

  // ---- The corridor wall. from and to: the part in view; high: how far up it goes ----
  function wall(from, to, high, deep, t) {
    const w = to - from;
    if (look === 'library') { libraryWall(from, to, high); return; }
    if (look === 'roof') { sky(from, to, high, deep, t); return; }
    box('#f6efdf', from, -high, w, high);
    box('#e8dcc2', from, -36, w, 36);
    box('#cdb68d', from, -38, w, 2);
    for (let x = Math.floor(from / 16) * 16; x < to; x += 16) box('#dccfb0', x, -34, 1, 30);
    box('#b59a6c', from, -5, w, 5);
    for (let i = Math.floor(from / 120) - 1; i * 120 < to; i++) {
      const x = i * 120 + 20;
      if (i % 3 === 0) door(x);
      else if (Math.abs(i % 3) === 1) windowPane(x);
      else notices(x);
    }
  }
  function door(x) {
    box('#d3b48c', x, -62, 34, 62); box('#dfc5a2', x + 2, -60, 30, 60);
    box('#cfe6ee', x + 6, -53, 9, 16); box('#cfe6ee', x + 19, -53, 9, 16);
    box('#d3b48c', x + 16, -60, 2, 60); box('#c4a070', x + 13, -29, 2, 4); box('#c4a070', x + 19, -29, 2, 4);
  }
  function windowPane(x) {
    box('#d9bf97', x, -98, 52, 40); box('#c5e6f5', x + 3, -95, 46, 34);
    box('#ffffff', x + 9, -88, 12, 3); box('#ffffff', x + 12, -90, 6, 2); box('#ffffff', x + 32, -82, 10, 3);
    box('#b5d9b0', x + 3, -68, 46, 7); box('#a3cda0', x + 12, -71, 10, 4);
    box('#d9bf97', x + 25, -95, 2, 34); box('#d9bf97', x - 2, -58, 56, 3);
  }
  function notices(x) {
    box('#d9bf97', x, -94, 54, 32); box('#e3cba3', x + 2, -92, 50, 28);
    [['#fdfaf2', 6, -89, 10, 13], ['#f8eab4', 20, -90, 9, 9], ['#d8ebf5', 33, -88, 13, 9], ['#f8dbe4', 21, -77, 12, 9]].forEach(([c, dx, y, w, h]) => box(c, x + dx, y, w, h));
  }

  // The library: pale green walls, tall windows and faint bookshelves.
  function libraryWall(from, to, high) {
    const w = to - from;
    box('#e6f0e4', from, -high, w, high);
    for (let x = Math.floor(from / 20) * 20; x < to; x += 20) box('#dbe8d9', x, -high, 8, high);
    box('#d9c9a8', from, -5, w, 5);
    for (let i = Math.floor(from / 130) - 1; i * 130 < to; i++) {
      const x = i * 130 + 16;
      if (i % 2 === 0) {
        box('#d6c6a6', x, -70, 64, 70);
        for (let s = 0; s < 4; s++) {
          box('#c3b18d', x + 3, -67 + s * 16, 58, 14);
          for (let k = 0; k < 9; k++) box(['#d8b9b0', '#b9cbd9', '#cfd6b4', '#d9cdb0'][(k + s + Math.abs(i)) % 4], x + 5 + k * 6, -64 + s * 16 + (k % 3), 5, 11 - (k % 3));
        }
      } else {
        box('#d9c9a8', x, -112, 40, 74); box('#d9c9a8', x + 6, -118, 28, 6);
        box('#cfeaf5', x + 3, -109, 34, 68); box('#cfeaf5', x + 9, -115, 22, 6);
        box('#ffffff', x + 8, -96, 12, 3); box('#ffffff', x + 11, -98, 6, 2);
        box('#c3dfb9', x + 3, -52, 34, 11);
        box('#d9c9a8', x + 19, -115, 2, 74); box('#d9c9a8', x + 3, -78, 34, 2); box('#cbb78f', x - 3, -39, 46, 3);
      }
    }
  }
  // The rooftops: sky, drifting clouds and far away houses that move slower than the roofs.
  function sky(from, to, high, deep, t) {
    const w = to - from;
    const bands = ['#a9dcf5', '#b7e3f7', '#c6eaf8', '#d6f0f9', '#e6f6f8'];
    box(bands[0], from, -high, w, high);
    bands.forEach((c, i) => box(c, from, -130 + i * 34, w, 35));
    box(bands[4], from, 0, w, deep);
    const drift = (apart, slow, moved, make) => {
      const shift = from * slow + moved;
      for (let i = Math.floor((from - shift) / apart) - 1; i * apart + shift < to; i++) make(i * apart + shift, Math.abs(i));
    };
    drift(150, 0.8, t * 3, (x, i) => {
      const y = -118 + (i % 3) * 22;
      box('#ffffff', x, y, 40, 7); box('#ffffff', x + 7, y - 5, 22, 6); box('#eef8fc', x + 3, y + 6, 34, 2);
    });
    drift(58, 0.65, 0, (x, i) => {
      const h = 26 + (i * 13) % 24;
      box('#c3d3df', x, -h, 44, h + deep);
      for (let k = 0; k < 11; k++) box('#b2c4d2', x + k * 2, -h - k, 44 - k * 4, 1);
      box('#dbe6ee', x + 8, -h + 8, 7, 8); box('#dbe6ee', x + 28, -h + 8, 7, 8);
    });
    // Treetops far below, to be seen between the buildings.
    drift(34, 0.3, 0, (x, i) => { const y = 24 + (i % 3) * 3; box('#8cc78f', x, y, 30, deep); box('#8cc78f', x + 5, y - 4, 20, 5); box('#a3d6a4', x + 8, y - 2, 8, 2); });
  }

  // ---- The ground, and the pits between: wet paint, ink, or the drop between two roofs ----
  function ground(floor, from, to, deep) {
    if (look === 'roof') { roofs(floor, from, to, deep); return; }
    box('#6b5a3e', from, 0, to - from, 7); // the back of the pits, above the paint
    box(look === 'library' ? '#3a2a78' : '#1f6f8f', from, 6, to - from, deep);
    for (const [a, b] of floor) {
      const x = Math.max(a, from), w = Math.min(b, to) - x;
      if (w <= 0) continue;
      box('#a98d63', x, 0, w, deep + 6);
      box('#fffaf0', x, 0, w, 2);
      box('#e9e0cd', x, 2, w, 7);
      box('#8d7048', x, 9, w, 1);
      for (let t = Math.floor(x / 24) * 24; t < x + w; t += 24) if (t > x) box('#cfc2a6', t, 2, 1, 7);
      for (let t = Math.floor(x / 48) * 48, k = 0; t < x + w; t += 48, k++) if (t >= x && t + 14 < x + w) box('#9b8058', t + (k % 2) * 8, 18, 14, 2);
    }
  }
  function roofs(floor, from, to, deep) {
    for (const [a, b] of floor) {
      if (b < from || a > to) continue;
      box('#b5654a', a, 0, b - a, deep + 6);
      for (let y = 14; y < deep + 6; y += 6) box('#a4573e', a, y, b - a, 1);
      for (let x = a + 14; x + 14 < b; x += 34) { lined('#bfe4f7', x, 20, 14, 18); box('#ffffff', x + 3, 23, 3, 5); }
      box(INK, a - 3, 0, b - a + 6, 10);
      box('#8b93a3', a - 2, 1, b - a + 4, 8); box('#d5dbe6', a - 2, 0, b - a + 4, 2);
      for (let x = a + 20; x < b; x += 24) box('#737b8b', x, 3, 1, 6);
      // Yellow and black edges, so the drop is easy to see.
      for (const x of [a - 3, b - 6]) for (let k = 0; k < 3; k++) box(k % 2 ? INK : '#ffd34d', x + k * 3, 0, 3, 3);
    }
  }
  function paint(floor, t, from, to) {
    if (look === 'roof') return;
    const [body, light] = look === 'library' ? ['#5b45b8', '#9c86f0'] : ['#3fb6d9', '#7fdcf2'];
    for (let i = 0; i + 1 < floor.length; i++) {
      const a = floor[i][1], b = floor[i + 1][0];
      if (b < from || a > to) continue;
      box(body, a, 6, b - a, 6);
      for (let x = a; x < b; x += 6) {
        const up = Math.round(Math.sin(t * 2.4 + x * 0.35) * 1.4);
        box(light, x, 5 + up, Math.min(6, b - x), 2);
      }
      box(INK, a - 1, 0, 1, 14); box(INK, b, 0, 1, 14);
      // Yellow and black edges, so the drop is easy to see.
      for (const x of [a - 9, b]) for (let k = 0; k < 3; k++) box(k % 2 ? INK : '#ffd34d', x + k * 3, 0, 3, 3);
    }
  }

  // ---- Things to stand on. x, y: the top left corner; the floor is at 0 ----
  function top(kind, x, y, w) {
    if (!['shelf', 'trolley', 'cart', 'plank', 'lift', 'crates', 'pile'].includes(kind)) box('rgba(0,0,0,0.13)', x - 1, -1, w + 3, 2);
    if (kind === 'bench') {
      lined('#c67a3c', x + 4, y + 3, 4, -y - 3); lined('#c67a3c', x + w - 8, y + 3, 4, -y - 3);
      lined('#e89a52', x, y, w, 5); box('#ffd09a', x + 1, y + 1, w - 2, 1);
    } else if (kind === 'desk' || kind === 'table') {
      lined('#8fa3b8', x + 3, y + 4, 3, -y - 4); lined('#8fa3b8', x + w - 6, y + 4, 3, -y - 4);
      lined('#b9713a', x + 6, y + 4, w - 12, 8);
      lined('#e8a660', x, y, w, 5); box('#ffd9a4', x + 1, y + 1, w - 2, 1);
    } else if (kind === 'lockers') {
      const n = Math.round(w / 14);
      for (let k = 0; k < n; k++) {
        const c = k % 2 ? '#4f8fe0' : '#3f7bd0', lx = x + k * 14;
        lined(c, lx, y, 14, -y);
        for (let v = 0; v < 3; v++) box('#234f91', lx + 4, y + 7 + v * 3, 6, 1);
        box('#ffd34d', lx + 10, y + 20, 1, 4);
      }
      box(INK, x - 1, y, w + 2, 4); box('#a9d0ff', x, y + 1, w, 2);
    } else if (kind === 'crates') {
      box(INK, x + 3, y + 6, 4, 20 - y); box(INK, x + w - 7, y + 6, 4, 20 - y);
      box('#b9713a', x + 4, y + 6, 2, 19 - y); box('#b9713a', x + w - 6, y + 6, 2, 19 - y);
      lined('#e8a660', x, y, w, 7); box('#ffd9a4', x + 1, y + 1, w - 2, 1);
      box('#c98443', x + 9, y + 2, 1, 4); box('#c98443', x + w - 10, y + 2, 1, 4);
    } else if (kind === 'trolley' || kind === 'cart') {
      for (const wx of [x + 5, x + w - 9]) { box(INK, wx, y + 7, 5, 5); box('#9aa3b2', wx + 1, y + 8, 3, 3); }
      lined('#e0523f', x, y, w, 8); box('#ff9a87', x + 1, y + 1, w - 2, 1);
      box('#fff6e3', x + w / 2 - 4, y + 3, 8, 2);
    } else if (kind === 'bookcase') {
      lined('#a8642f', x, y, w, -y); box(INK, x - 2, y, w + 4, 5); box('#ffd09a', x - 1, y + 1, w + 2, 2); box('#e89a52', x - 1, y + 3, w + 2, 1);
      for (let sy = y + 7, s = 0; sy < -8; sy += 15, s++) {
        const h = Math.min(13, -3 - sy);
        box('#5e3516', x + 3, sy, w - 6, h);
        for (let k = 0; k * 5 + 5 < w - 6; k++) { const short = (k * 7 + s * 3) % 4; box(BOOKS[(k * 3 + s) % BOOKS.length], x + 4 + k * 5, sy + 1 + short, 4, h - 1 - short); }
      }
    } else if (kind === 'books' || kind === 'pile') {
      const down = kind === 'pile' ? 24 : 0; // a pile stands in the ink
      for (let by = y, k = 0; by < down; by += 5, k++) {
        const dx = [0, 2, 1, 3][k % 4];
        lined(BOOKS[(k * 2) % BOOKS.length], x + (k ? dx : 0), by, w - (k ? 3 : 0), 6); box('#fff6e3', x + w - 6, by + 2, 3, 2);
      }
      box('rgba(255,255,255,0.55)', x + 1, y + 1, w - 2, 1);
    } else if (kind === 'chimney') {
      lined('#cf6b4c', x + 2, y + 5, w - 4, -y - 5);
      for (let by = y + 11, k = 0; by < -2; by += 6, k++) { box('#a94f35', x + 3, by, w - 6, 1); box('#a94f35', x + 8 + (k % 2) * 8, by - 5, 1, 5); }
      lined('#e8a08a', x, y, w, 6); box('#ffd3c4', x + 1, y + 1, w - 2, 1);
    } else if (kind === 'vent') {
      lined('#a7b2c2', x + 2, y + 4, w - 4, -y - 4);
      for (let vy = y + 7; vy < -3; vy += 3) box('#6c7788', x + 6, vy, w - 12, 1);
      lined('#d3dbe7', x, y, w, 5); box('#ffffff', x + 1, y + 1, w - 2, 1);
    } else if (kind === 'tank') {
      lined('#7a5230', x + 5, -14, 4, 14); lined('#7a5230', x + w - 9, -14, 4, 14); lined('#7a5230', x + w / 2 - 2, -14, 4, 14);
      lined('#3aa79b', x + 1, y + 4, w - 2, -y - 16);
      box('#2b8379', x + 2, y + 14, w - 4, 1); box('#2b8379', x + 2, -20, w - 4, 1); box('#79d3c9', x + 6, y + 6, 3, -y - 24);
      lined('#63c9bd', x, y, w, 5); box('#c4f2ec', x + 1, y + 1, w - 2, 1);
    } else if (kind === 'plank') {
      // Scaffolding boards, hung on ropes.
      for (const rx of [x + 4, x + w - 5]) { box('#8d7048', rx, y - 26, 1, 26); box(INK, rx - 1, y - 2, 3, 3); }
      lined('#e8b25c', x, y, w, 6); box('#ffe0a3', x + 1, y + 1, w - 2, 1); box('#b9823a', x + w / 2, y + 2, 1, 3);
    } else if (kind === 'lift') {
      // The window cleaner's lift.
      for (const rx of [x + 2, x + w - 3]) box('#5b6474', rx, y - 260, 1, 260);
      lined('#ffb13d', x, y, w, 9); box('#ffe0a3', x + 1, y + 1, w - 2, 1);
      for (let k = 0; k < 4; k++) box(INK, x + 4 + k * 8, y + 4, 4, 4);
    } else {
      // A wall shelf, with brackets and a few books at the back.
      lined('#8f5d34', x + 5, y + 4, 3, 7); lined('#8f5d34', x + w - 8, y + 4, 3, 7);
      lined('#c67a3c', x, y, w, 5); box('#ffd09a', x + 1, y + 1, w - 2, 1);
    }
  }

  // ---- Lost items. x, y: the middle ----
  const PACK = { lunchbox: 'lost_lunchbox', bottle: 'lost_bottle', book: 'lost_book', ball: 'lost_ball', pencils: 'lost_pencils' };
  function item(kind, x, y) {
    if (PACK[kind]) {
      const p = PROPS[PACK[kind]];
      g.drawImage(images[p.sheet], p.sx, p.sy, p.w, p.h, Math.round(x - p.w / 2), Math.round(y - p.h / 2), p.w, p.h);
    } else if (kind === 'cap') {
      const X = x - 7, Y = y - 4;
      box(INK, X + 2, Y, 8, 1); box(INK, X + 1, Y + 1, 10, 5); box(INK, X + 1, Y + 5, 13, 3);
      box('#4cb86b', X + 2, Y + 1, 8, 5); box('#8fe0a4', X + 3, Y + 1, 3, 1); box('#2f8a4a', X + 2, Y + 6, 11, 1);
    } else if (kind === 'scarf') {
      const X = x - 8, Y = y - 5;
      box(INK, X, Y, 16, 5); box(INK, X + 1, Y + 4, 6, 8); box(INK, X + 9, Y + 4, 6, 6);
      for (let k = 0; k < 7; k++) box(k % 2 ? '#ffffff' : '#e0523f', X + 1 + k * 2, Y + 1, 2, 3);
      for (let k = 0; k < 3; k++) { box(k % 2 ? '#ffffff' : '#e0523f', X + 2, Y + 4 + k * 2, 4, 2); if (k < 2) box(k % 2 ? '#e0523f' : '#ffffff', X + 10, Y + 4 + k * 2, 4, 2); }
      box('#ffd34d', X + 2, Y + 10, 4, 1); box('#ffd34d', X + 10, Y + 8, 4, 1);
    } else if (kind === 'glasses') {
      const X = x - 8, Y = y - 3;
      for (const dx of [0, 9]) { box(INK, X + dx, Y, 7, 7); box('#bfe9ff', X + dx + 2, Y + 2, 3, 3); box('#ffffff', X + dx + 2, Y + 2, 1, 1); }
      box(INK, X + 7, Y + 2, 2, 1); box('#e0523f', X + 1, Y, 5, 1); box('#e0523f', X + 10, Y, 5, 1);
    } else if (kind === 'teddy') {
      const X = x - 6, Y = y - 8;
      box(INK, X, Y, 4, 4); box(INK, X + 8, Y, 4, 4); box(INK, X + 1, Y + 1, 10, 8); box(INK, X, Y + 8, 12, 8);
      box('#c98443', X + 1, Y + 1, 2, 2); box('#c98443', X + 9, Y + 1, 2, 2); box('#c98443', X + 2, Y + 2, 8, 6); box('#c98443', X + 1, Y + 9, 10, 6);
      box('#f0c48a', X + 4, Y + 5, 4, 3); box(INK, X + 3, Y + 4, 1, 1); box(INK, X + 8, Y + 4, 1, 1); box(INK, X + 5, Y + 5, 2, 1);
      box('#f0c48a', X + 4, Y + 10, 4, 4); box('#e0523f', X + 4, Y + 8, 4, 1);
    } else if (kind === 'kite') {
      const Y = y - 9;
      for (let r = 0; r < 14; r++) { const h = r < 6 ? r + 1 : Math.max(1, 7 - (r - 5) * 0.8); box(INK, Math.round(x - h - 1), Y + r, Math.round(h) * 2 + 2, 1); }
      for (let r = 1; r < 13; r++) { const h = Math.round(r < 6 ? r : Math.max(0, 6 - (r - 5) * 0.8)); box(r < 6 ? '#ffc94d' : '#4cb86b', x - h, Y + r, h, 1); box(r < 6 ? '#e0523f' : '#3f7fe0', x, Y + r, h, 1); }
      box(INK, x, Y + 14, 1, 5); box('#e0523f', x - 2, Y + 16, 2, 2); box('#e0523f', x + 1, Y + 16, 2, 2);
    } else if (kind === 'frisbee') {
      const X = x - 8, Y = y - 3;
      box(INK, X + 2, Y, 12, 7); box(INK, X, Y + 2, 16, 4);
      box('#ff7ab0', X + 2, Y + 1, 12, 4); box('#ff7ab0', X + 1, Y + 3, 14, 2); box('#ffc4dc', X + 4, Y + 1, 8, 1); box('#ffffff', X + 6, Y + 3, 4, 1);
    } else if (kind === 'umbrella') {
      const X = x - 7, Y = y - 7;
      [[6, 0, 2], [3, 1, 8], [1, 2, 12], [0, 3, 14], [0, 4, 14], [0, 5, 14]].forEach(([dx, dy, w]) => box(INK, X + dx, Y + dy, w, 2));
      [[4, 2, 6], [2, 3, 10], [1, 4, 12], [1, 5, 12]].forEach(([dx, dy, w]) => box('#9a63d4', X + dx, Y + dy, w, 1));
      box('#c79af0', X + 5, Y + 2, 3, 4);
      box(INK, X + 6, Y + 7, 2, 6); box('#ffd34d', X + 6, Y + 11, 1, 2); box(INK, X + 4, Y + 12, 3, 2);
    } else {
      const X = x - 7, Y = y - 6;
      box(INK, X + 2, Y, 10, 13); box(INK, X, Y + 1, 14, 6);
      box('#e0523f', X + 3, Y + 1, 8, 11); box('#e0523f', X + 1, Y + 2, 12, 4);
      box('#fff6e3', X + 5, Y + 1, 4, 1); box('#fff6e3', X + 3, Y + 6, 8, 2); box('#b83a2a', X + 3, Y + 11, 8, 1);
    }
  }
  // A soft glow, so items stand out.
  function glow(x, y, t) {
    g.fillStyle = `rgba(255, 224, 110, ${0.34 + Math.sin(t * 3) * 0.1})`;
    g.beginPath(); g.arc(x, y, 12, 0, Math.PI * 2); g.fill();
  }

  // ---- Checkpoint: a flag that goes up in the child's colour ----
  function flag(x, up) {
    box('rgba(0,0,0,0.13)', x - 4, -1, 9, 2);
    lined('#cfd6e2', x - 1, -40, 3, 40); box('#ffd34d', x - 1, -42, 3, 3);
    const y = up ? -38 : -14, c = up ? flagColour : '#a9adb8';
    box(INK, x + 2, y - 1, 17, 12); box(c, x + 2, y, 16, 10); box('rgba(255,255,255,0.35)', x + 2, y, 16, 2);
  }

  function robot(x, t, way) {
    box('rgba(0,0,0,0.16)', x - 9, -1, 18, 2);
    box(INK, x - 9, -7, 18, 6); box(INK, x - 7, -10, 14, 4);
    box('#dfe5ee', x - 8, -6, 16, 3); box('#ffffff', x - 6, -9, 12, 3); box('#8d97a8', x - 8, -3, 16, 1);
    box('#ff5a6e', x + (way > 0 ? 3 : -5), -8, 2, 2);
    box('#c9a45a', x + (way > 0 ? 8 : -11), -2, 3, 1 + (Math.floor(t * 12) % 2));
    if (Math.floor(t * 3) % 2) box('#ff5a6e', x - 1, -12, 2, 2); else box('#7a2a36', x - 1, -12, 2, 2);
  }
  function bouncer(x, y) {
    box(`rgba(0,0,0,${0.2 + y * 0.002})`, x - 5, -1, 10, 2);
    const X = x - 6, Y = -y - 12;
    const half = [3, 5, 6, 6, 6, 6, 6, 6, 6, 6, 5, 3];
    half.forEach((h, r) => box(INK, X + 6 - h, Y + r, h * 2, 1));
    half.forEach((h, r) => { if (r > 0 && r < 11) box(r < 6 ? '#ff8a3c' : '#e8691b', X + 7 - h, Y + r, h * 2 - 2, 1); });
    box(INK, X + 5, Y + 1, 1, 10); box(INK, X + 1, Y + 5, 10, 1); box('#ffc08f', X + 3, Y + 2, 2, 1);
  }

  function plane(x, y, way) {
    // A paper plane, nose first.
    const p = (c, dx, dy, w, h) => box(c, way > 0 ? x + dx : x - dx - w, -y - 6 + dy, w, h);
    p(INK, -9, -4, 5, 9); p(INK, -5, -3, 6, 7); p(INK, 0, -2, 6, 5); p(INK, 5, -1, 5, 3); p(INK, -6, 3, 6, 4);
    p('#ffffff', -8, -3, 4, 5); p('#ffffff', -4, -2, 5, 4); p('#ffffff', 1, -1, 5, 2); p('#ffffff', 6, 0, 3, 1);
    p('#b9cbe0', -8, 2, 12, 1); p('#d6e2f0', -5, 3, 4, 3);
  }
  function pigeon(x, y, t, way) {
    const p = (c, dx, dy, w, h) => box(c, way > 0 ? x + dx : x - dx - w, -y - 6 + dy, w, h);
    p(INK, -9, -2, 6, 5); p(INK, -5, -3, 10, 8); p(INK, 2, -6, 7, 7); p('#ff9a3c', 9, -3, 3, 2);
    p('#8a96ab', -8, -1, 5, 3); p('#8a96ab', -4, -2, 8, 6); p('#5d9b8d', 3, -5, 5, 5); p('#ffffff', 6, -4, 1, 1); p('#c3ccdb', -2, 2, 5, 2);
    if (Math.floor(t * 7) % 2) { p(INK, -4, -10, 7, 8); p('#aab5c8', -3, -9, 5, 7); } else { p(INK, -4, 0, 7, 8); p('#aab5c8', -3, 1, 5, 6); }
  }

  // The office door: shut with a red light, or open with a warm glow. x: the middle.
  function office(x, open, t) {
    const X = x - 20;
    if (look === 'roof') {
      // The top of the stairs: a little brick hut on the roof.
      lined('#cf8a63', X - 12, -92, 74, 92); lined('#8b93a3', X - 16, -97, 82, 8);
      for (let y = -84; y < -2; y += 7) box('#b97550', X - 11, y, 72, 1);
    }
    if (open) { g.fillStyle = `rgba(255, 221, 120, ${0.3 + Math.sin(t * 4) * 0.12})`; g.fillRect(X - 6, -78, 52, 78); }
    lined('#8f5d34', X, -66, 40, 66);
    if (open) {
      box('#ffe9a8', X + 4, -62, 32, 62); box('#fff6d8', X + 8, -58, 24, 58);
      lined('#c67a3c', X + 10, -16, 22, 16); box('#e8a660', X + 9, -18, 24, 3);
      lined('#b9713a', X + 1, -62, 6, 62);
    } else {
      box('#c98443', X + 4, -62, 32, 62); box('#b06f34', X + 9, -28, 22, 22);
      lined('#bfe4f7', X + 9, -56, 22, 20); box('#ffd34d', X + 30, -30, 3, 4);
    }
    lined('#17315e', X - 2, -82, 44, 14);
    g.fillStyle = '#ffffff'; g.font = '700 9px Lexend, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('OFFICE', x, -74.5);
    box(INK, X + 43, -62, 6, 6); box(open ? '#4cd07a' : '#ff5a6e', X + 44, -61, 4, 4);
  }

  return { box, wall, ground, paint, top, item, glow, flag, robot, bouncer, plane, pigeon, office };
}
