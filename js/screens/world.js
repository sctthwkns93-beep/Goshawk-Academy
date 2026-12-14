// The school world: the child walks around Goshawk Academy.
// Part 1a: the atrium only, tap to walk. Rooms and the Interact button come in Part 1b.
import { el, show, backTo, message } from '../ui.js';
import { applyTheme } from '../themes.js';
import { loadImages } from '../world/sprites.js';
import { createWorld } from '../world/engine.js';
import { ATRIUM } from '../world/maps/atrium.js';

let current = null;

export async function showWorld(child, { onBack }) {
  applyTheme(child.theme);
  const leave = () => { if (current) current.stop(); current = null; onBack(); };

  const canvas = el('canvas', { class: 'world-canvas', 'aria-label': 'The school. Tap the floor to walk there.' });
  const title = el('p', { class: 'world-title' }, ATRIUM.name);

  const hud = el('div', { class: 'world-hud' },
    el('button', { class: 'world-btn', 'aria-label': 'Back to Home', onclick: leave }, '‹ Home'),
    title);
  show(backTo(el('div', { class: 'world' }, canvas, hud), leave));

  try {
    const images = await loadImages();
    if (!canvas.isConnected) return;
    if (current) current.stop();
    current = createWorld(canvas, images, ATRIUM);
    if (window.__worldTest) window.__world = current;
  } catch {
    hud.append(message('Could not load the school pictures. Check the internet connection.'));
  }
}
