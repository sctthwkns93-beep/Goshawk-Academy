// The school map (Scott, 22 Dec 2026; design in the project doc app/map-design.md): the whole school
// on one screen, every room a small picture of the real room drawn by the game itself, joined by
// corridors. Tap a room (or its name) to go straight there. The child's own character shows where
// they are standing. Markers (next lesson, daily tasks, lessons done, arcade games) sit on the names.
import { createWorld, TAG_COLOURS } from './engine.js';
import { el, openPopup } from '../ui.js';
import { TILE } from './sprites.js';

// Where each room sits, in tiles, with the hall's top left corner at 0, 0. Wide screens and upright
// screens (phones, an upright iPad) have their own layout so the rooms stay big enough to tap.
// label: tiles down from the room's top for its name (otherwise just past the middle).
// A NEW ROOM needs a place in both layouts and corridors joining it to the hall.
const LAYOUTS = {
  wide: {
    rooms: { atrium: [0, 0], verbshire: [5, -17], trophy: [-25, -26], bathroom: [33, -16], sumerset: [-25, 6], fossil_falls: [45, 6] },
    corridors: [[-12, -2, 2, 2], [-12, 0, 29, 2], [16, 0, 2, 4], [20, -2, 2, 2], [45, -2, 2, 2], [25, 0, 22, 2], [25, 0, 2, 4], [-3, 13, 4, 2], [41, 13, 4, 2]],
  },
  tall: {
    rooms: { atrium: [0, 0], verbshire: [6, -44], trophy: [-9, -26], bathroom: [24, -16], sumerset: [-7, 29], fossil_falls: [24, 29] },
    corridors: [[20, -29, 2, 29], [4, -2, 2, 2], [4, 0, 14, 2], [16, 0, 2, 4], [36, -2, 2, 2], [25, 0, 13, 2], [25, 0, 2, 4], [3, 15, 2, 14], [38, 15, 2, 14]],
  },
};
const LABEL_AT = { atrium: 10.5 };

const CORRIDOR = '#b9a98c';
const CORRIDOR_EDGE = '#ece9f3';

// The picture of a room: drawn once by the game engine, with nobody walking about.
export function roomPicture(images, room) {
  const canvas = document.createElement('canvas');
  const still = {
    ...room,
    daylight: false,
    outlines: null,
    // Door signs are replaced by the map's own name plaques, and nothing glows.
    spots: (room.spots || []).map((s) => ({ ...s, sign: null, tag: null, glow: false })),
  };
  createWorld(canvas, images, still, { tour: true, picture: true });
  return canvas;
}

// rooms: [{ id, name, colour, picture, w, h, marks }] (picture from roomPicture, w and h in tiles,
// marks: list of marker elements for its name plaque). here: { room, x, y } where the child stands.
// look: an element showing the child's character. onGo(id): go to a room (the map closes first).
// key: [[marker element, words]] explaining the markers in use. Returns a function that closes the map.
export function openMap({ rooms, here, look, onGo, key = [] }) {
  let done = false;
  const close = () => {
    if (done) return;
    done = true;
    forget();
    window.removeEventListener('resize', draw);
    overlay.remove();
  };
  const forget = openPopup(close);
  const canvas = el('canvas', { class: 'school-map-canvas', 'aria-hidden': 'true' });
  const layer = el('div', { class: 'school-map-layer' });
  const body = el('div', { class: 'school-map-body' }, canvas, layer);
  const keyRow = el('div', { class: 'school-map-key' }, ...key.map(([mark, words]) => el('div', {}, mark, el('span', {}, words))));
  const overlay = el('div', { class: 'overlay school-map', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'School map' },
    el('div', { class: 'school-map-head' },
      el('h2', {}, 'School map'),
      el('button', { class: 'world-btn', onclick: close }, 'Close')),
    body,
    key.length ? keyRow : null);

  function go(id) {
    close();
    if (id !== here.room) onGo(id);
  }

  // Tapping a room picture: where each one was drawn, in screen pixels.
  let placed = [];
  layer.addEventListener('click', (e) => {
    if (e.target !== layer) return;
    const r = layer.getBoundingClientRect();
    const hit = placed.find((p) => e.clientX >= r.left + p.left && e.clientX <= r.left + p.left + p.width
      && e.clientY >= r.top + p.top && e.clientY <= r.top + p.top + p.height);
    if (hit) go(hit.id);
  });

  function draw() {
    const box = body.getBoundingClientRect();
    const layout = box.height > box.width * 1.05 ? LAYOUTS.tall : LAYOUTS.wide;
    const shown = rooms.filter((r) => layout.rooms[r.id]);
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    for (const r of shown) {
      const [x, y] = layout.rooms[r.id];
      x0 = Math.min(x0, x); y0 = Math.min(y0, y);
      x1 = Math.max(x1, x + r.w); y1 = Math.max(y1, y + r.h);
    }
    const t = Math.min(box.width / (x1 - x0), box.height / (y1 - y0)); // screen pixels per tile
    const ox = (box.width - (x1 - x0) * t) / 2 - x0 * t;
    const oy = (box.height - (y1 - y0) * t) / 2 - y0 * t;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(box.width * dpr);
    canvas.height = Math.round(box.height * dpr);
    canvas.style.width = `${box.width}px`;
    canvas.style.height = `${box.height}px`;
    const g = canvas.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Corridors: a pale edge, then the floor.
    for (const [k, colour] of [[0.35, CORRIDOR_EDGE], [0, CORRIDOR]]) {
      g.fillStyle = colour;
      for (const [x, y, w, h] of layout.corridors) g.fillRect(ox + (x - k) * t, oy + (y - k) * t, (w + 2 * k) * t, (h + 2 * k) * t);
    }
    // Rooms: shrunk smoothly when smaller than the art, kept crisp when bigger.
    g.imageSmoothingEnabled = t < TILE * 2;
    g.imageSmoothingQuality = 'high';
    placed = [];
    layer.replaceChildren();
    const small = t < 9;
    overlay.classList.toggle('school-map-small', small);
    for (const r of shown) {
      const [x, y] = layout.rooms[r.id];
      const left = ox + x * t;
      const top = oy + y * t;
      g.drawImage(r.picture, left, top, r.w * t, r.h * t);
      placed.push({ id: r.id, left, top, width: r.w * t, height: r.h * t });
      const [fill, ink] = TAG_COLOURS[r.colour] || TAG_COLOURS.hall;
      const isHere = r.id === here.room;
      const ly = LABEL_AT[r.id] ?? r.h * 0.55;
      const name = el('button', {
        class: 'school-map-name', style: `left:${left + (r.w * t) / 2}px;top:${top + ly * t}px;background:${fill};color:${ink}`,
        'aria-label': isHere ? `${r.name}, you are here` : `Go to ${r.name}`, onclick: () => go(r.id),
      }, el('span', {}, r.name), ...(r.marks || []).map((m) => m.cloneNode(true)));
      layer.append(name);
      if (isHere && look) {
        const you = el('div', { class: 'school-map-you', style: `left:${left + (here.x + 0.5) * t}px;top:${top + (here.y + 1) * t}px`, 'aria-hidden': 'true' },
          el('b', {}, 'You'), look);
        layer.append(you);
        // If the name and "You" overlap, lift the name clear above the character.
        const a = name.getBoundingClientRect();
        const b = you.getBoundingClientRect();
        if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) {
          name.style.top = `${parseFloat(name.style.top) - (a.bottom - b.top) - 4}px`;
        }
      }
    }
  }

  document.body.append(overlay);
  draw();
  window.addEventListener('resize', draw);
  return close;
}
