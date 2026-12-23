// Learning surfaces: when a child uses a station in a world room, the app's screens are
// shown inside a frame (a blackboard for now; workbook and laptop later) with a blurred
// picture of the room behind it. The screens themselves are the normal ones (topic list,
// questions, end screen): css/surface.css only changes how they look inside the frame.
// The activity engine, saving, stars, limits and the Back button are not touched.
//
// setSurface(kind, backdrop) turns it on; clearSurface() turns it off. app.js clears it
// on the profile picker and Home, and the world clears it whenever it is shown, so a
// frame can never be left behind on another screen.

import { blend } from './statusbar.js';

const KINDS = ['blackboard', 'workbook', 'laptop', 'arcade', 'book'];
let backdropNode = null;

function app() {
  return document.getElementById('app');
}

// kind: 'blackboard', 'workbook', 'laptop', 'arcade' or 'book' (an open book, for Reading). backdrop: an image URL (a snapshot of the room canvas) or null.
// room: the room's subject ('english'), set as #app[data-room] so a subject can size its own
// writing (English questions are words, Maths ones are mostly numbers).
export function setSurface(kind, backdrop = null, room = null) {
  if (!KINDS.includes(kind)) return;
  clearSurface();
  if (backdrop) {
    backdropNode = document.createElement('img');
    backdropNode.className = 'surface-backdrop';
    backdropNode.alt = '';
    backdropNode.src = backdrop;
    document.body.prepend(backdropNode);
    // The room is shown darker behind the frame (surface.css), so the strip behind the clock is too.
    const world = document.querySelector('.world-canvas');
    document.body.dataset.top = blend((world && world.dataset.top) || '#26232f', 'rgba(0, 0, 0, 0.4)');
  }
  document.body.classList.add('has-surface');
  const a = app();
  a.dataset.surface = kind;
  if (room) a.dataset.room = room;
  // Zoom in from the room. The class is removed once the animation has run.
  a.classList.add('surface-enter');
  a.addEventListener('animationend', () => a.classList.remove('surface-enter'), { once: true });
}

// Change the look of the surface already showing (the English board opening Reading in the open
// book look, and back), keeping the room behind it. Does nothing if no surface is showing.
export function switchSurface(kind) {
  const a = app();
  if (!a || !a.dataset.surface || !KINDS.includes(kind)) return;
  a.dataset.surface = kind;
}

export function clearSurface() {
  const a = app();
  if (a) {
    delete a.dataset.surface;
    delete a.dataset.room;
    a.classList.remove('surface-enter');
  }
  document.body.classList.remove('has-surface');
  delete document.body.dataset.top;
  if (backdropNode) backdropNode.remove();
  backdropNode = null;
}

export function surfaceOn() {
  const a = app();
  return Boolean(a && a.dataset.surface);
}
