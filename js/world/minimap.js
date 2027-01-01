// The school map (Scott, 22 Dec 2026; design in the project doc app/map-design.md): the whole school
// on one screen, every room a small picture of the real room drawn by the game itself, joined by
// corridors. Tap a room (or its name) to go straight there. The child's own character shows where
// they are standing. Markers (next lesson, daily tasks, lessons done, arcade games) sit on the names.
import { createWorld, TAG_COLOURS } from './engine.js';
import { el, openPopup } from '../ui.js';
import { TILE } from './sprites.js';
import { drawMapStairs } from './landing-art.js';

// Where each room sits, in tiles, with the hall's top left corner at 0, 0. Wide screens and upright
// screens (phones, an upright iPad) have their own layout so the rooms stay big enough to tap.
// label: tiles down from the room's top for its name (otherwise just past the middle).
// A NEW ROOM needs a place in both layouts and corridors joining it to the hall.
const LAYOUTS = {
  wide: {
    rooms: { atrium: [0, 0], verbshire: [5, -17], trophy: [-25, -26], bathroom: [33, -22], sumerset: [-25, 6], fossil_falls: [45, 6] },
    corridors: [[-12, -2, 2, 2], [-12, 0, 29, 2], [16, 0, 2, 4], [20, -2, 2, 2], [45, -2, 2, 2], [25, 0, 22, 2], [25, 0, 2, 4], [-3, 13, 4, 2], [41, 13, 4, 2]],
  },
  tall: {
    rooms: { atrium: [0, 0], verbshire: [6, -44], trophy: [-9, -26], bathroom: [24, -22], sumerset: [-7, 29], fossil_falls: [24, 29] },
    corridors: [[20, -29, 2, 29], [4, -2, 2, 2], [4, 0, 14, 2], [16, 0, 2, 4], [36, -2, 2, 2], [25, 0, 13, 2], [25, 0, 2, 4], [3, 15, 2, 14], [38, 15, 2, 14]],
  },
};
// The same with the second floor (js/data/second-floor.js): the landing is above the hall, with Maths, English
// and Science round it. stairs: the top left of each staircase joining the two floors (the second is mirrored).
const UPSTAIRS_LAYOUTS = {
  wide: {
    rooms: { atrium: [0, 0], landing: [6, -15], sumerset: [10, -33], verbshire: [-21, -22], fossil_falls: [38, -23], trophy: [-30, -4], bathroom: [44, -2] },
    corridors: [[20, -18, 2, 4], [3, -13, 6, 2], [33, -13, 6, 2], [-3, 6, 11, 2], [34, 6, 12, 2]],
    stairs: [[12, -5], [26, -5]],
  },
  tall: {
    rooms: { atrium: [0, 0], landing: [6, -15], sumerset: [10, -53], verbshire: [-8, -33], fossil_falls: [24, -35], trophy: [-12, 30], bathroom: [19, 30] },
    corridors: [[20, -38, 2, 24], [7, -19, 2, 7], [33, -19, 2, 7], [2, 17, 7, 2], [2, 17, 2, 15], [33, 17, 7, 2], [38, 17, 2, 15]],
    stairs: [[12, -5], [26, -5]],
  },
};
const LABEL_AT = { atrium: 10.5 };

// The markers on a room's name, in the order they show, with the words for the key. 'next' is the
// big arrow above the name; the others sit beside it.
const svg = (inner) => `<svg viewBox="0 0 24 24" aria-hidden="true">${inner}</svg>`;
const MARKS = {
  next: ['Next lesson', svg('<path d="M8 2h8v10h6L12 23 2 12h6z" fill="#ffd65a" stroke="#1d1b2a" stroke-width="2" stroke-linejoin="round"/>')],
  todo: ['Daily task', svg('<circle cx="12" cy="12" r="10.5" fill="#e0523f" stroke="#fff" stroke-width="2"/><path d="M12 5.5v8" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/><circle cx="12" cy="18" r="1.9" fill="#fff"/>')],
  done: ['Lessons done today', svg('<circle cx="12" cy="12" r="10.5" fill="#2f9e58" stroke="#fff" stroke-width="2"/><path d="M7 12.5l3.5 3.5L17 9" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>')],
  arcade: ['Arcade game', svg('<rect x="3" y="15" width="18" height="7" rx="2" fill="#7a4fd0" stroke="#1d1b2a" stroke-width="2"/><path d="M12 15V9" stroke="#8f8a9c" stroke-width="3"/><circle cx="12" cy="6" r="4.5" fill="#ff5a5a" stroke="#1d1b2a" stroke-width="2"/>')],
};
const mark = (id) => el('i', { class: `map-mark map-mark-${id}`, html: MARKS[id][1] });

const CORRIDOR = '#b9a98c';
const CORRIDOR_EDGE = '#ece9f3';

// The picture of a room: drawn once by the game engine, with nobody walking about.
export function roomPicture(images, room) {
  const canvas = document.createElement('canvas');
  const still = {
    ...room,
    daylight: false,
    // Door signs are replaced by the map's own name plaques, and nothing glows.
    spots: (room.spots || []).map((s) => ({ ...s, sign: null, tag: null, glow: false })),
  };
  createWorld(canvas, images, still, { tour: true, picture: true });
  return canvas;
}

// rooms: [{ id, name, colour, picture, w, h, head }] (picture from roomPicture, w and h in tiles, head: rows of
// headroom above the room, see engine.js). upstairs: with the second floor's layout.
// here: { room, x, y } where the child stands. look: an element showing the child's character.
// onGo(id): go to a room (the map closes first). marks: { roomId: ['next', 'todo', ...] }.
// Returns { close, setMarks(marks), setPicture(id, picture) }, for what arrives after the map is showing.
export function openMap({ rooms, here, look, onGo, marks = {}, upstairs = false }) {
  let shownMarks = marks;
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
  const keyRow = el('div', { class: 'school-map-key' });
  // The key lists only the markers that are on the map just now.
  function showKey() {
    const used = new Set(Object.values(shownMarks).flat());
    keyRow.replaceChildren(...Object.keys(MARKS).filter((id) => used.has(id)).map((id) => el('div', {}, mark(id), el('span', {}, MARKS[id][0]))));
  }
  const overlay = el('div', { class: 'overlay school-map', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'School map' },
    el('div', { class: 'school-map-head' },
      el('h2', {}, 'School map'),
      el('button', { class: 'world-btn', onclick: close }, 'Close')),
    body,
    keyRow);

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
    const layout = (upstairs ? UPSTAIRS_LAYOUTS : LAYOUTS)[box.height > box.width * 1.05 ? 'tall' : 'wide'];
    const shown = rooms.filter((r) => layout.rooms[r.id]);
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    for (const r of shown) {
      const [x, y] = layout.rooms[r.id];
      x0 = Math.min(x0, x); y0 = Math.min(y0, y - (r.head || 0));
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
      const up = (r.head || 0) * t; // the picture starts this much higher
      g.drawImage(r.picture, left, top - up, r.w * t, r.h * t + up);
      placed.push({ id: r.id, left, top: top - up, width: r.w * t, height: r.h * t + up });
      const [fill, ink] = TAG_COLOURS[r.colour] || TAG_COLOURS.hall;
      const isHere = r.id === here.room;
      const ly = LABEL_AT[r.id] ?? r.h * 0.55;
      const mine = Object.keys(MARKS).filter((id) => (shownMarks[r.id] || []).includes(id));
      const words = mine.map((id) => MARKS[id][0].toLowerCase()).join(', ');
      const name = el('button', {
        class: 'school-map-name', style: `left:${left + (r.w * t) / 2}px;top:${top + ly * t}px;background:${fill};color:${ink}`,
        'aria-label': `${isHere ? `${r.name}, you are here` : `Go to ${r.name}`}${words ? `: ${words}` : ''}`, onclick: () => go(r.id),
      }, el('span', {}, r.name), ...mine.map(mark));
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
    // The staircases between the floors, over both pictures so that they join up.
    (layout.stairs || []).forEach(([x, y], i) => {
      const k = t / TILE;
      g.save();
      g.translate(ox + (x + (i ? 4 : 0)) * t, oy + y * t);
      g.scale(i ? -k : k, k);
      g.translate(-6, 0); // the handrail stands outside the steps
      drawMapStairs(g);
      g.restore();
    });
  }

  document.body.append(overlay);
  showKey();
  draw();
  window.addEventListener('resize', draw);
  function setMarks(next) {
    if (done) return;
    shownMarks = next;
    showKey();
    draw();
  }
  function setPicture(id, picture) {
    const room = rooms.find((r) => r.id === id);
    if (done || !room) return;
    room.picture = picture;
    draw();
  }
  return { close, setMarks, setPicture };
}
