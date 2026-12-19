// Draws a child's pixel character outside the school (launch screen, end screens, time's up,
// Flight to the Nest). Facing the front, with the gentle idle animation from the school
// (a still picture when the device asks for reduced motion).
// Replaced the old goshawk avatar on 19 Dec 2026 (Part F2).
import { el } from './ui.js';
import { characterOf, characterSheets } from './world/character.js';

const FRAME_MS = 220; // same pace as the idle in the school (js/world/engine.js)
const DOWN = 18; // idle row: 6 frames each facing right, up, left, down
const FRAMES = 6;

const stages = new Set();
let timer = null;

function still() {
  return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// One timer moves every character on the page; it stops when none are left.
function tick() {
  const frame = Math.floor(performance.now() / FRAME_MS) % FRAMES;
  for (const s of stages) {
    if (!s.canvas.isConnected) { stages.delete(s); continue; }
    draw(s, frame);
  }
  if (!stages.size) { clearInterval(timer); timer = null; }
}

function draw(s, frame) {
  const g = s.canvas.getContext('2d');
  g.clearRect(0, 0, 16, 32);
  g.drawImage(s.idle, (DOWN + frame) * 16, 0, 16, 32, 0, 0, 16, 32);
}

// avatar: the child's saved avatar (avatar.character is their look; the starter look if none yet).
export function renderCharacter(avatar = {}, { className = '' } = {}) {
  const canvas = el('canvas', { class: 'char-canvas', width: 16, height: 32 });
  const stage = el('span', { class: `char-stage ${className}`.trim(), role: 'img', 'aria-label': 'Your character' }, canvas);
  characterSheets(characterOf({ avatar })).then(({ idle }) => {
    const s = { canvas, idle };
    draw(s, 0);
    if (still()) return;
    stages.add(s);
    if (!timer) timer = setInterval(tick, FRAME_MS);
  }).catch(() => {});
  return stage;
}
