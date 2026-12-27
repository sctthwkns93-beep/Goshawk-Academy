// Workings: a sheet of squared paper for working a maths question out by hand, such as the column
// method (asked for by Everly, 27 Dec 2026). A small button at the bottom left opens it in place of
// the number pad or choices, a finger is the pen, and the X goes back to the answer. The question
// stays in view. The writing is kept while the question is on the screen, and is never saved.
//
//   const work = createWorkings(body);  body: the .activity-body holding the question and answers
//   work.close()    back to the answers (does nothing if closed)
//   work.isOpen()
import { el } from '../ui.js';
import { icon } from '../icons.js';

const INK = '#24407a';

export function createWorkings(body) {
  const strokes = []; // each a list of points, in the sheet's own units
  let drawing = null; // { id, points }
  let scale = 1; // smaller than 1 only when the sheet has shrunk (a turned iPad), so nothing is cut off

  const canvas = el('canvas', { class: 'work-canvas', 'aria-label': 'Paper for your workings. Draw with your finger.' });
  const undo = el('button', { class: 'work-tool', onclick: () => { strokes.pop(); draw(); } }, 'Undo');
  const clear = el('button', { class: 'work-tool', onclick: () => { strokes.length = 0; draw(); } }, 'Clear');
  const sheet = el('section', { class: 'work-sheet', 'aria-label': 'Workings' },
    el('div', { class: 'work-bar' }, undo, clear,
      el('button', { class: 'work-close', 'aria-label': 'Close the paper', onclick: close }, icon('close'))),
    canvas);
  const button = el('button', { class: 'work-open', 'aria-label': 'Workings: paper to write on', onclick: open }, icon('workings'), el('span', {}, 'Workings'));
  body.append(sheet, button);

  const isOpen = () => body.classList.contains('is-working');
  function open() {
    body.classList.add('is-working');
    draw();
  }
  function close() {
    drawing = null;
    body.classList.remove('is-working');
  }

  function draw() {
    undo.disabled = !strokes.length;
    clear.disabled = !strokes.length;
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const points = strokes.flat();
    scale = Math.min(1, w / (Math.max(0, ...points.map((p) => p.x)) + 4), h / (Math.max(0, ...points.map((p) => p.y)) + 4));
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
    ctx.clearRect(0, 0, w / scale, h / scale);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 5;
    ctx.strokeStyle = INK;
    for (const s of strokes) {
      ctx.beginPath();
      ctx.moveTo(s[0].x, s[0].y);
      // Curves through the middles of the points, so the writing is smooth.
      for (let i = 1; i < s.length - 1; i++) ctx.quadraticCurveTo(s[i].x, s[i].y, (s[i].x + s[i + 1].x) / 2, (s[i].y + s[i + 1].y) / 2);
      const end = s[s.length - 1];
      ctx.lineTo(end.x, end.y); // one tap makes a dot
      ctx.stroke();
    }
  }

  const at = (e) => {
    const r = canvas.getBoundingClientRect();
    const inside = (v, most) => Math.max(0, Math.min(most, v)) / scale;
    return { x: inside(e.clientX - r.left, r.width), y: inside(e.clientY - r.top, r.height) };
  };
  // One finger draws at a time, so a resting hand does not scribble.
  canvas.addEventListener('pointerdown', (e) => {
    if (drawing || (e.pointerType === 'mouse' && e.button !== 0)) return;
    e.preventDefault();
    drawing = { id: e.pointerId, points: [at(e)] };
    strokes.push(drawing.points);
    try { canvas.setPointerCapture(e.pointerId); } catch { /* the finger has already gone */ }
    draw();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drawing || e.pointerId !== drawing.id) return;
    const all = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
    for (const p of all.length ? all : [e]) drawing.points.push(at(p));
    draw();
  });
  const lift = (e) => { if (drawing && e.pointerId === drawing.id) drawing = null; };
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(type, lift);
  // Stops the iPad treating the writing as a scroll, a selection or a swipe back.
  for (const type of ['touchstart', 'touchmove']) canvas.addEventListener(type, (e) => e.preventDefault(), { passive: false });
  if (window.ResizeObserver) new ResizeObserver(() => { if (isOpen()) { drawing = null; draw(); } }).observe(canvas);

  return { close, isOpen };
}
