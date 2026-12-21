// The school map: a full screen picture of the room the child is in, with a button for every room so
// a child can go straight there (Scott, 21 Dec 2026). Tapping a door on the picture works too.
// Drawn from the room's grid, props and tagged spots, so it follows any change to a room.
import { TAG_COLOURS } from './engine.js';
import { el, openPopup } from '../ui.js';
import { PROPS, TILE } from './sprites.js';

// The same colours as the door signs, so a new kind of room is right on both.
const coloursFor = (spot) => TAG_COLOURS[spot.colour] || TAG_COLOURS.hall;

// at: the tile the character is standing on. rooms: [{ id, name, colour }] to offer, onGo(id): what a
// room button does (the map closes first). Returns a function that closes the map.
export function openMap(room, at, { rooms = [], onGo = null } = {}) {
  const canvas = el('canvas', { class: 'world-map-canvas', role: 'img' });
  const places = (room.spots || []).filter((s) => s.tag);
  canvas.setAttribute('aria-label', `Map of ${room.name}. Places: ${places.map((s) => s.tag).join(', ')}.`);
  let done = false;
  const close = () => {
    if (done) return;
    done = true;
    forget();
    window.removeEventListener('resize', draw);
    overlay.remove();
  };
  const forget = openPopup(close);
  const overlay = el('div', { class: 'overlay world-map', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Map' },
    el('div', { class: 'world-map-head' },
      el('h2', {}, room.name),
      el('button', { class: 'world-btn', onclick: close }, 'Close')),
    el('div', { class: 'world-map-body' }, canvas),
    onGo ? el('div', { class: 'world-map-go', role: 'group', 'aria-label': 'Go to a room' }, ...rooms.map((r) => {
      const [fill, ink] = coloursFor(r);
      const here = r.id === room.id;
      return el('button', { class: 'world-map-room', style: `background:${fill};color:${ink}`, disabled: here, onclick: () => go(r.id) }, here ? `${r.name} (here)` : r.name);
    })) : null,
    el('p', { class: 'world-map-key' }, el('span', { class: 'world-map-dot', 'aria-hidden': 'true' }), 'You are here'));

  function go(id) { close(); onGo(id); }
  if (onGo) {
    canvas.addEventListener('click', (e) => {
      const r = canvas.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * room.grid[0].length;
      const y = ((e.clientY - r.top) / r.height) * room.grid.length;
      // Within two tiles of a door or its name, which is drawn just below it.
      const door = places.filter((s) => s.go).map((s) => ({ s, d: Math.hypot(x - (s.x + s.w / 2), y - (s.y + s.h)) }))
        .sort((a, b) => a.d - b.d)[0];
      if (door && door.d < 2.5) go(door.s.go);
    });
  }

  function draw() { drawMap(canvas, room, at, canvas.parentElement.getBoundingClientRect()); }

  document.body.append(overlay);
  draw();
  window.addEventListener('resize', draw);
  return close;
}

// Draws the map of a room on a canvas that fits inside box ({ width, height }).
// small: the little copy in the school Menu (smaller names).
export function drawMap(canvas, room, at, box, { small = false } = {}) {
  const places = (room.spots || []).filter((s) => s.tag);
  const W = room.grid[0].length;
  const H = room.grid.length;
  const t = Math.min(box.width / W, box.height / H, small ? 24 : 36); // screen pixels per tile
  const dpr = window.devicePixelRatio || 1;
  canvas.style.width = `${W * t}px`;
  canvas.style.height = `${H * t}px`;
  canvas.width = Math.round(W * t * dpr);
  canvas.height = Math.round(H * t * dpr);
  const g = canvas.getContext('2d');
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const block = (x, y, w, h, colour) => { g.fillStyle = colour; g.fillRect(x * t, y * t, w * t + 0.5, h * t + 0.5); };

  room.grid.forEach((row, y) => [...row].forEach((c, x) => {
    if (c === '.' || c === 'D') block(x, y, 1, 1, '#f1e9d8');
    else if (c === 'W') block(x, y, 1, 1, '#9d93ad');
  }));
  // Furniture as simple blocks on the tiles it takes up; the pond in blue.
  for (const p of room.props || []) {
    const def = PROPS[p.name];
    if (!def) continue;
    const [bw, bh] = def.block;
    if (!bw || !bh || def.layer === 'wall') continue;
    const th = Math.ceil(def.h / TILE);
    block(p.x, p.y + th - bh, bw, bh, p.name === 'pond' ? '#6fc3e8' : '#cfc2a8');
  }

  // Names, kept inside the map.
  const size = small ? Math.max(8, Math.min(12, t * 1.2)) : Math.max(12, Math.min(18, t * 0.9));
  g.font = `700 ${size}px Lexend, system-ui, sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  for (const s of places) {
    const [fill, ink] = coloursFor(s);
    block(s.x, s.y, s.w, s.h, fill);
    const w = g.measureText(s.tag).width + 12;
    const h = size + 8;
    const x = Math.max(w / 2, Math.min(W * t - w / 2, (s.x + s.w / 2) * t));
    // Just below the spot, or above it near the bottom edge.
    let y = (s.y + s.h) * t + h / 2 + 2;
    if (y > H * t - h / 2) y = s.y * t - h / 2 - 2;
    g.fillStyle = fill;
    g.strokeStyle = '#1d1b2a';
    g.lineWidth = 2;
    g.beginPath();
    if (g.roundRect) g.roundRect(x - w / 2, y - h / 2, w, h, 6); else g.rect(x - w / 2, y - h / 2, w, h);
    g.fill();
    g.stroke();
    g.fillStyle = ink;
    g.fillText(s.tag, x, y + 1);
  }

  // You are here.
  g.beginPath();
  g.arc((at.x + 0.5) * t, (at.y + 0.5) * t, Math.max(6, t * 0.6), 0, Math.PI * 2);
  g.fillStyle = '#e0523f';
  g.fill();
  g.lineWidth = 3;
  g.strokeStyle = '#ffffff';
  g.stroke();
}
