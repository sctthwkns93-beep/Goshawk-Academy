// The fly-through played after Play: through the crest, past the clouds to the school, down to the
// doors, which slide open, and into the foyer. Plays every time; a tap, a key or Back skips it.
// The first-time intro tour (js/screens/tour.js) uses the same fly-through with its own timing and
// a camera sweep across the front (flyThrough below, settings in js/data/tour.js).
// Pictures come from img/intro/ (tools/draw-school.py) and img/brand/crest.png.
import { el, openPopup } from '../ui.js';
import { playWhoosh, playDoors, loadWelcome, playWelcome, pauseSounds, resumeSounds } from '../engine/sounds.js';
import { dayState, worldHour } from '../world/daylight.js';
import { askSkip } from './skip-ask.js';
import { outsideLife } from '../world/outside-life.js';

const SIZE = 480;                                  // the school picture is square
const DOOR = { x: 214, y: 246, w: 26, h: 54 };     // left door leaf; the right one mirrors it at x 240
const PONDS = [[58, 330], [350, 330]];             // top left of each fountain frame
const FOUNTAIN = { w: 72, h: 64, frames: 8, ms: 90 };
const VIEW = { x: 240, y: 265 };                   // what the wide shot looks at
const HOME = { x: 240, y: 250, zoom: 1 };          // the launch screen's view if no crest is found
const BADGE = { x: 240, y: 185, w: 64 };           // the crest on the building (centre, width), see tools/draw-school.py
const LAUNCH = { showH: 360, showW: 340, minScale: 1.5, lookY: 220 }; // the launch view: picture pixels of height (and width) to show, and the height it centres on
const SIGN_GAP = 26;                               // picture pixels from the crest's foot to just under the sign
let launchLook = null;                             // the launch background's view, so Play starts from it
const CLOUD = { x: 284, y: 16, w: 136, h: 52 };    // one cloud in clouds.png, reused close to the camera
const LIGHT = '#fff3d0';                           // the warm light in the doorway

// When each part happens, in seconds. Change these to speed parts up or slow them down.
const TIME = {
  cover: [0, 0.35],        // the launch screen gives way to sky
  crest: [0.15, 1.5],      // the crest rushes past
  hole: [0.45, 1.25],      // it opens in the middle
  clouds: [0.8, 2.4],      // near clouds part
  tilt: [1.0, 2.5],        // the view drops from the sky to the school
  school: 1.9,             // the real school starts loading behind, during the calm wide shot
  swoop: [3.1, 4.7],       // down the path to the doors
  doors: [3.3, 4.0],       // the doors slide apart
  glow: [4.0, 4.5],        // into the light
};
const FADE_MS = 450;

const FILES = {
  crest: 'img/brand/crest.png', sky: 'img/intro/sky.png', clouds: 'img/intro/clouds.png',
  school: 'img/intro/school.png', door: 'img/intro/door.png', fountain: 'img/intro/fountain.png',
};
// The evening pictures are laid over the day ones, more strongly as it gets dark outside.
for (const key of ['sky', 'clouds', 'school', 'door', 'fountain']) FILES[`${key}_night`] = `img/intro/${key}_night.png`;
let loading = null;

// Fetch the pictures early (the launch screen calls this), so Play starts at once.
export function loadIntro() {
  loadWelcome();
  loading = loading || Promise.all(Object.entries(FILES).map(([key, src]) => new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve([key, img]);
    img.onerror = () => reject(new Error('Could not load ' + src));
    img.src = src;
  }))).then(Object.fromEntries).catch((e) => { loading = null; throw e; });
  return loading;
}

const clamp = (v) => Math.min(1, Math.max(0, v));
const part = (t, [a, b]) => clamp((t - a) / (b - a));
const smooth = (v) => v * v * (3 - 2 * v);
const mix = (a, b, v) => a + (b - a) * v;

// Where the camera is at s seconds along a path of { at, x, y, zoom } points, easing between them.
function along(path, s) {
  if (s <= path[0].at) return path[0];
  for (let i = 1; i < path.length; i += 1) {
    const a = path[i - 1];
    const b = path[i];
    if (s <= b.at) {
      const v = smooth((s - a.at) / (b.at - a.at));
      return { x: mix(a.x, b.x, v), y: mix(a.y, b.y, v), zoom: a.zoom * (b.zoom / a.zoom) ** v };
    }
  }
  return path[path.length - 1];
}

const SOUNDS = {
  whoosh: () => playWhoosh(),
  whoosh_soft: () => playWhoosh({ length: 1.4, volume: 0.06 }),
  doors: () => playDoors(),
};

function picture(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  return [c, g];
}

// openSchool() shows the school and resolves once it is ready. crestBox is where the crest sits on
// the launch screen, so the animation picks up from exactly there.
// The school picture with its life (walking children, birds, stars, fountains), drawn into a 480 x
// 480 canvas. open is how far the doors have slid apart (0 to 1). Shared by the launch screen
// background and the fly-through.
function outsideScene(art, dark) {
  const [scene, sg] = picture(SIZE, SIZE);
  const life = outsideLife();
  function paint(on, key, ...place) {
    const base = on.globalAlpha;
    if (dark < 1) on.drawImage(art[key], ...place);
    if (dark > 0) {
      on.globalAlpha = base * dark;
      on.drawImage(art[`${key}_night`], ...place);
      on.globalAlpha = base;
    }
  }
  function draw(open = 0) {
    sg.clearRect(0, 0, SIZE, SIZE);
    paint(sg, 'sky', 0, 0);
    life.sky(sg, dark);
    const drift = Math.round(life.drift());
    paint(sg, 'clouds', drift, 0); paint(sg, 'clouds', drift - SIZE, 0);
    life.air(sg, dark);
    paint(sg, 'school', 0, 0);
    const f = Math.floor(performance.now() / FOUNTAIN.ms) % FOUNTAIN.frames;
    for (const [x, y] of PONDS) paint(sg, 'fountain', f * FOUNTAIN.w, 0, FOUNTAIN.w, FOUNTAIN.h, x, y, FOUNTAIN.w, FOUNTAIN.h);
    // The leaves slide behind the glass either side, so only what is left in the doorway is drawn.
    const left = DOOR.w - Math.round(open * (DOOR.w - 2));
    paint(sg, 'door', DOOR.w - left, 0, left, DOOR.h, DOOR.x, DOOR.y, left, DOOR.h);
    sg.save();
    sg.translate(DOOR.x + DOOR.w * 2, DOOR.y); sg.scale(-1, 1);
    paint(sg, 'door', DOOR.w - left, 0, left, DOOR.h, 0, 0, left, DOOR.h);
    sg.restore();
    life.ground(sg, dark);
  }
  return { scene, draw, paint };
}

// Puts the picture on screen looking at look ({ x, y, zoom }), never past its edges. When the screen
// is wider (or taller) than the whole picture at this size, the picture stays centred on the view and
// the spare space is filled with a soft, blurred copy of it.
const [haze, hz] = picture(60, 60);
// free: look exactly where asked even if that shows past an edge (the haze fills it).
function place(g, w, h, scene, look, scale = Math.max(w, h) / SIZE * look.zoom, free = false) {
  const halfW = w / 2 / scale;
  const halfH = h / 2 / scale;
  const wide = halfW * 2 > SIZE;
  const tall = halfH * 2 > SIZE;
  const x = wide || free ? look.x : Math.min(SIZE - halfW, Math.max(halfW, look.x));
  const y = tall || free ? look.y : Math.min(SIZE - halfH, Math.max(halfH, look.y));
  if (wide || tall || x - halfW < 0 || x + halfW > SIZE || y - halfH < 0 || y + halfH > SIZE) {
    hz.imageSmoothingEnabled = true;
    hz.drawImage(scene, 0, 0, 60, 60);
    const cover = Math.max(w, h) * 1.15;
    g.imageSmoothingEnabled = true;
    g.drawImage(haze, (w - cover) / 2, (h - cover) / 2, cover, cover);
    g.imageSmoothingEnabled = false;
    g.fillStyle = 'rgba(11, 61, 92, 0.25)'; g.fillRect(0, 0, w, h);
  }
  g.drawImage(scene, w / 2 - x * scale, h / 2 - y * scale, SIZE * scale, SIZE * scale);
}

// The average colour of one row of the sky, as rgb().
let skyTop = '';
function skyColour(art, dark, row) {
  const [, s] = picture(SIZE, 1);
  s.drawImage(art.sky, 0, -row);
  s.globalAlpha = dark;
  s.drawImage(art.sky_night, 0, -row);
  const px = s.getImageData(0, 0, SIZE, 1).data;
  const sum = [0, 0, 0];
  for (let i = 0; i < px.length; i += 4) for (let c = 0; c < 3; c += 1) sum[c] += px[i + c];
  skyTop = `rgb(${sum.map((v) => Math.round(v / SIZE)).join(', ')})`;
  return skyTop;
}

// The launch screen's live background: the school with its life, gently moving. Play then flies on
// from exactly this view (flyThrough with live: true). Stops by itself once the canvas leaves the
// page; pauses while the fly-through covers it. A still picture if the device asks for less motion.
export async function startBackdrop(canvas) {
  let art;
  try { art = await loadIntro(); } catch { return; }
  if (!canvas.isConnected) return;
  const g = canvas.getContext('2d');
  const dark = dayState(worldHour()).dark;
  const outside = outsideScene(art, dark);
  let w = 0;
  let h = 0;
  const fit = () => {
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio);
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    g.imageSmoothingEnabled = false;
  };
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // The launch crest is sized to the building's crest at this zoom, and the view is placed so the
  // building's crest sits exactly under it, whatever the screen.
  const crest = document.querySelector('.launch-crest');
  const title = document.querySelector('.launch-title');
  const launch = canvas.parentElement;
  let shift = 0;
  const look = () => {
    const cover = Math.max(w, h) / SIZE;
    if (!crest || !crest.isConnected) return { ...HOME, scale: cover * HOME.zoom };
    // Never zoomed out past the screen's width, so there is no blurred strip at the sides.
    const scale = Math.max(Math.min(h / LAUNCH.showH, w / LAUNCH.showW), h / SIZE, w / SIZE, LAUNCH.minScale);
    const want = `${Math.round(BADGE.w * scale)}px`;
    if (crest.style.width !== want) crest.style.width = want;
    const gap = `${Math.round(SIGN_GAP * scale)}px`;
    if (title && title.style.height !== gap) title.style.height = gap;
    // Move the crest (and everything under it) up or down so it lands on the building's crest
    // when the view is centred on LAUNCH.lookY.
    // Centre on LAUNCH.lookY, unless that would show past the top or bottom of the picture.
    const halfH = h / 2 / scale;
    const y = halfH * 2 > SIZE ? LAUNCH.lookY : Math.min(SIZE - halfH, Math.max(halfH, LAUNCH.lookY));
    const r = crest.getBoundingClientRect();
    const target = h / 2 + (BADGE.y - y) * scale;
    const next = Math.round(target - (r.top + r.height / 2 - shift));
    if (next !== shift) { shift = next; launch.style.setProperty('--sky-shift', `${shift}px`); }
    return { x: BADGE.x + (w / 2 - (r.left + r.width / 2)) / scale, y, zoom: scale / cover, scale };
  };
  let named = -1;
  // Tells the strip behind the clock (js/statusbar.js) the colour of the sky at the top of the screen.
  const nameTop = () => {
    const row = Math.min(SIZE - 1, Math.max(0, Math.round(launchLook.y - h / 2 / launchLook.scale)));
    if (row === named) return;
    named = row;
    launch.dataset.top = skyColour(art, dark, row);
  };
  const draw = () => {
    outside.draw(0);
    launchLook = look();
    nameTop();
    g.fillStyle = '#0b3d5c'; g.fillRect(0, 0, w, h);
    place(g, w, h, outside.scene, launchLook, launchLook.scale, true);
  };
  fit();
  canvas.classList.add('ready');
  if (canvas.parentElement) canvas.parentElement.classList.add('sky-live');
  if (still) {
    // Give the children a moment to load, then hold one picture.
    draw();
    setTimeout(draw, 1500);
    const again = () => { if (!canvas.isConnected) { window.removeEventListener('resize', again); return; } fit(); draw(); };
    window.addEventListener('resize', again);
    return;
  }
  window.addEventListener('resize', fit);
  let odd = false;
  const frame = () => {
    if (!canvas.isConnected) { window.removeEventListener('resize', fit); return; }
    odd = !odd;
    // 30 frames a second is plenty for pixel art and kinder to batteries; nothing is drawn while
    // the fly-through is on top.
    if (odd && !document.querySelector('.intro')) draw();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

// live: the launch screen's moving background is showing, so the flight starts from that view.
export function playIntro({ openSchool, crestBox = null, live = false }) {
  return flyThrough({ openSchool, crestBox, live });
}

// The fly-through itself. Options used by the intro tour:
//   time: when each part happens (same keys as TIME above).
//   path: a camera sweep across the front after the view drops from the sky (see js/data/tour.js).
//   sounds: [{ at, sound }] with sound one of whoosh, whoosh_soft, doors.
//   skippable: false means taps, keys and Back do nothing (first viewing of the tour).
//   extras: elements laid over the picture (the tour's captions); onTime(t) is called every frame.
export async function flyThrough({ openSchool, crestBox = null, time = TIME, path = null, sounds: soundList = null, skippable = true, extras = [], onTime = null, live = false, confirmSkip = false }) {
  let art;
  // A slow connection never holds the child up: after a moment, go straight in.
  try { art = await Promise.race([loadIntro(), new Promise((_, no) => { setTimeout(no, 2500); })]); } catch { openSchool(); return; }

  const canvas = el('canvas', { class: 'intro-canvas', 'aria-hidden': 'true' });
  const hint = el('p', { class: 'intro-hint' }, 'Tap to skip');
  const box = skippable
    ? el('div', { class: 'intro', role: 'button', tabindex: '0', 'aria-label': 'Skip the opening' }, canvas, hint, ...extras)
    : el('div', { class: 'intro', tabindex: '-1' }, canvas, ...extras);
  if (live) box.classList.add('live');
  if (skyTop) box.dataset.top = skyTop; // the strip behind the clock stays sky coloured
  document.body.append(box);
  box.focus({ preventScroll: true });

  const g = canvas.getContext('2d');
  const [shield, hg] = picture(art.crest.width, art.crest.height);   // the crest with a growing hole
  const [shape, pg] = picture(art.crest.width, art.crest.height);    // the hole: the shield's own outline
  pg.drawImage(art.crest, 0, 0);

  let w = 0;
  let h = 0;
  function fit() {
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio);
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    g.imageSmoothingEnabled = false;
  }
  fit();
  window.addEventListener('resize', fit);

  // The same clock as the foyer: 0 in full day, 1 at night.
  const dark = dayState(worldHour()).dark;
  const outside = outsideScene(art, dark);
  const { scene, paint } = outside;

  let ready = null;
  const begin = () => { ready = ready || Promise.resolve().then(openSchool).catch(() => {}); return ready; };

  function drawView(t) {
    outside.draw(smooth(part(t, time.doors)));
    const cover = Math.max(w, h) / SIZE;
    const down = smooth(part(t, time.tilt));
    const swoop = part(t, time.swoop) ** 2 * (3 - 2 * part(t, time.swoop));
    // Where the wide shot looks: dropping from the sky, then (tour only) sweeping across the front.
    let look = { x: VIEW.x, y: mix(120, VIEW.y, down), zoom: mix(1.3, 1, down) };
    // From the launch screen: first rise from its view up into the sky, then drop as usual.
    if (live && t < time.tilt[0]) {
      const up = smooth(clamp(t / time.tilt[0]));
      const from = launchLook || HOME;
      look = { x: mix(from.x, VIEW.x, up), y: mix(from.y, 120, up), zoom: from.zoom * (1.3 / from.zoom) ** up };
    }
    if (path && t > time.tilt[1]) look = along(path, t - time.tilt[1]);
    const wide = cover * look.zoom;
    const close = Math.max(w, h) / 44;                               // the doorway fills the screen
    const scale = wide * (close / wide) ** swoop;
    const into = 1 - (1 - swoop) ** 2;
    // While rising from the launch view, look exactly where it did, so the first frame matches it.
    place(g, w, h, scene, { x: mix(look.x, VIEW.x, into), y: mix(look.y, DOOR.y + 28, into) }, scale, live && t < time.tilt[0]);

    // Near clouds: they fill the view, then slide outwards as the camera passes between them.
    const c = part(t, time.clouds);
    // From the launch screen they gather as the view lifts, instead of being there from the start.
    const gather = live ? smooth(part(t, [time.crest[0], time.clouds[0]])) : 1;
    if (c < 1 && gather > 0) {
      const go = c * c;
      g.globalAlpha = gather;
      for (const [cx, cy, size] of [[-0.1, -0.3, 3.4], [0.12, 0.02, 3.8], [-0.14, 0.26, 4.2], [0.1, 0.5, 4.4], [-0.45, 0, 3.4], [0.5, 0.3, 3.6]]) {
        const s = cover * size * (0.75 + go * 1.6);
        const away = 1 + go * 9;
        const px = w / 2 + (cx * away + Math.sign(cx) * go * 1.1) * Math.max(w, h) * 0.6;
        const py = h / 2 + cy * (1 + go * 2) * h * 0.9;
        paint(g, 'clouds', CLOUD.x, CLOUD.y, CLOUD.w, CLOUD.h, px - (CLOUD.w * s) / 2, py - (CLOUD.h * s) / 2, CLOUD.w * s, CLOUD.h * s);
        g.globalAlpha = gather;
      }
      g.globalAlpha = 1;
    }
  }

  function draw(t) {
    g.clearRect(0, 0, w, h);
    const past = part(t, time.crest);
    if (past < 1) {
      // Sky blue fades in over the launch screen; the school view shows through the hole in the crest.
      // From the live launch screen the view is already all around, so it simply carries on.
      if (live) drawView(t);
      else {
        g.globalAlpha = part(t, time.cover);
        g.fillStyle = '#0b3d5c'; g.fillRect(0, 0, w, h);
        g.globalAlpha = 1;
      }
      const from = crestBox || { x: w / 2 - 160, y: h / 2 - 180, width: 320, height: 360 };
      const start = from.width / art.crest.width;
      const end = (Math.max(w, h) / art.crest.width) * 3.2;
      const ease = past ** 2.2;
      const lean = 1 - 0.06 * Math.sin(Math.PI * clamp(t / 0.3));    // a tiny breath in before it goes
      const scale = start * (end / start) ** ease * lean;
      const mid = smooth(clamp(past * 1.8));
      const cx = mix(from.x + from.width / 2, w / 2, mid);
      const cy = mix(from.y + from.height / 2, h / 2, mid);
      const cw = art.crest.width * scale;
      const ch = art.crest.height * scale;
      const hole = smooth(part(t, time.hole)) * 0.86;
      hg.globalCompositeOperation = 'copy';
      hg.drawImage(art.crest, 0, 0);
      if (hole > 0 && live) {
        const hw = shape.width * hole;
        const hh = shape.height * hole;
        hg.globalCompositeOperation = 'destination-out';
        hg.drawImage(shape, (shape.width - hw) / 2, (shape.height - hh) / 2, hw, hh);
      } else if (hole > 0) {
        // Everything inside the hole: the view, cut to the shield's shape.
        const hw = shape.width * hole;
        const hh = shape.height * hole;
        hg.globalCompositeOperation = 'destination-out';
        hg.drawImage(shape, (shape.width - hw) / 2, (shape.height - hh) / 2, hw, hh);
        drawView(t);
        g.globalCompositeOperation = 'destination-in';
        g.drawImage(shape, cx - (cw * hole) / 2, cy - (ch * hole) / 2, cw * hole, ch * hole);
        g.globalCompositeOperation = 'destination-over';
        g.fillStyle = '#0b3d5c'; g.fillRect(0, 0, w, h);
        g.globalCompositeOperation = 'source-over';
      }
      g.drawImage(shield, cx - cw / 2, cy - ch / 2, cw, ch);
    } else {
      drawView(t);
    }
    const glow = part(t, time.glow);
    if (glow > 0) { g.globalAlpha = smooth(glow); g.fillStyle = LIGHT; g.fillRect(0, 0, w, h); g.globalAlpha = 1; }
  }

  return new Promise((resolve) => {
    let t = 0;
    let last = null;
    let over = false;
    // Sounds, each played once as its moment comes.
    const sounds = soundList
      ? soundList.filter((s) => SOUNDS[s.sound]).sort((a, b) => a.at - b.at).map((s) => [s.at, SOUNDS[s.sound]])
      : [
        [time.crest[0], SOUNDS.whoosh],
        [time.swoop[0], SOUNDS.whoosh_soft],
        [time.doors[0], SOUNDS.doors],
      ];
    let stopWelcome = null;
    let welcomeDue = time.welcome !== undefined; // only the intro tour's times have it
    // A tap, key or Back cuts the welcome off; reaching the end of the flight does not.
    function skip() {
      welcomeDue = false;
      if (!over && stopWelcome) stopWelcome();
      finish();
    }
    // The tour replay asks first, holding the picture and sound meanwhile.
    let closeAsk = null;
    let forget = () => {};
    function wantSkip() {
      if (over) return;
      if (!confirmSkip) { skip(); return; }
      if (closeAsk) return;
      pauseSounds();
      closeAsk = askSkip(box, 'Skip this part?', {
        onSkip: () => { closeAsk = null; resumeSounds(); skip(); },
        onKeep: () => { closeAsk = null; resumeSounds(); box.focus({ preventScroll: true }); },
      });
    }
    // Back is used up each time it is pressed, so it is set up again.
    function onBack() {
      if (skippable && closeAsk) closeAsk(); else if (skippable) wantSkip();
      if (!over) forget = openPopup(onBack);
    }
    // Back skips, unless this viewing cannot be skipped (then Back does nothing).
    forget = openPopup(onBack);

    async function finish() {
      if (over) return;
      over = true;
      forget();
      hint.remove();
      for (const x of extras) x.remove();
      // Hold on the warm light until the school is ready, then fade into the foyer.
      box.style.background = LIGHT;
      canvas.classList.add('gone');
      await Promise.race([begin(), new Promise((go) => { setTimeout(go, 8000); })]);
      await new Promise((go) => { setTimeout(go, 150); });
      box.classList.add('leaving');
      setTimeout(() => {
        window.removeEventListener('resize', fit);
        box.remove();
        resolve();
      }, FADE_MS);
    }

    function frame(now) {
      if (over) return;
      // A slow frame pauses the animation for a moment instead of making it jump.
      if (closeAsk) { last = now; requestAnimationFrame(frame); return; }
      if (last !== null) t += Math.min(0.05, (now - last) / 1000);
      last = now;
      if (window.__introTest !== undefined) t = window.__introTest;
      draw(t);
      if (welcomeDue && t >= time.welcome) { welcomeDue = false; stopWelcome = playWelcome(); }
      if (onTime) onTime(t);
      while (sounds.length && t >= sounds[0][0]) sounds.shift()[1]();
      if (t >= time.school) begin();
      if (t >= time.glow[1]) { finish(); return; }
      requestAnimationFrame(frame);
    }

    if (skippable) {
      box.addEventListener('pointerdown', (e) => { e.preventDefault(); if (!confirmSkip) skip(); });
      box.addEventListener('click', wantSkip);
      box.addEventListener('keydown', wantSkip);
    }
    if (skippable && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { if (welcomeDue) playWelcome(); finish(); }
    else requestAnimationFrame(frame);
  });
}
