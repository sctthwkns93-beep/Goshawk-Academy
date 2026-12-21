// Life outside the school, drawn on the 480 x 480 school picture (img/intro/): children walking the
// paths, two friends chatting by the left bench, now and then a flock of birds, and twinkling stars
// at night. Shared by the launch screen background and the fly-through after Play, so it carries on
// without a break between them. Everything runs on the real clock, so it never repeats exactly.
import { BODY, EYES, HAIR, OUTFIT, ACC } from './character-parts.js';
import { characterSheets } from './character.js';

// Places on the picture (feet positions, in picture pixels). Change these if the art is redrawn.
const PAVE_Y = 311;                     // the pavement along the front of the building
const PAVE_ENDS = [46, 434];            // where it meets the big trees either side
const DOOR = { x: 240, y: 303 };        // the front doors
const PATH = { top: 304, bottom: 500, x: 240 };
const halfPath = (y) => 26 + ((y - PATH.top) / 180) * 40;   // half the path's width at a height
const PAIR = [[143, 341, 0], [161, 341, 2]];                // the two friends by the left bench (x, y, facing)

const SETTINGS = {
  walkers: 4,               // children walking at once by day
  walkersNight: 1,          // and in the evening
  speed: [13, 19],          // picture pixels a second
  gap: [1.5, 6],            // seconds before the next child appears
  firstFlock: [18, 40],     // seconds before the first flock of birds
  flockGap: [55, 130],      // then seconds between flocks
  stars: 16,                // twinkling stars at night
};

const rand = (a, b) => a + Math.random() * (b - a);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

function randomKid() {
  const hair = pick(Object.keys(HAIR));
  const outfit = pick(Object.keys(OUTFIT));
  const acc = Math.random() < 0.25 ? pick(Object.keys(ACC)) : null;
  return {
    body: pick(BODY), eyes: pick(EYES),
    hair: [Number(hair), pick(HAIR[hair])],
    outfit: [Number(outfit), pick(OUTFIT[outfit])],
    acc: acc ? [Number(acc), pick(ACC[acc])] : null,
  };
}

// An evening copy of a sheet: darker and bluer, laid over the day one as it gets dark.
function evening(sheet) {
  const c = document.createElement('canvas');
  c.width = sheet.width; c.height = sheet.height;
  const g = c.getContext('2d');
  g.drawImage(sheet, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height);
  for (let i = 0; i < d.data.length; i += 4) {
    d.data[i] *= 0.42; d.data[i + 1] *= 0.45; d.data[i + 2] *= 0.68;
  }
  g.putImageData(d, 0, 0);
  return c;
}

// The routes a child can take, as lists of points (feet). Made fresh for each child.
function route() {
  // The pavement ends at the big trees either side: children fade in and out there, as if coming
  // round the corner of the building.
  const side = Math.random() < 0.5 ? PAVE_ENDS[0] : PAVE_ENDS[1];
  const other = side === PAVE_ENDS[0] ? PAVE_ENDS[1] : PAVE_ENDS[0];
  const y = PAVE_Y + Math.round(rand(-1, 2));
  const lane = rand(-0.55, 0.55);
  const onPath = (yy) => [PATH.x + lane * halfPath(yy), yy];
  const doorStep = [DOOR.x + Math.round(lane * 14), PAVE_Y];
  switch (pick(['along', 'along', 'arrive', 'leave', 'out', 'in'])) {
    case 'along': return { points: [[side, y], [other, y]], fadeIn: true, fadeOut: true };
    case 'arrive': return { points: [onPath(PATH.bottom), onPath(PAVE_Y + 6), doorStep, [DOOR.x, DOOR.y]], fadeOut: true };
    case 'leave': return { points: [[DOOR.x, DOOR.y], doorStep, onPath(PAVE_Y + 6), onPath(PATH.bottom)], fadeIn: true };
    case 'out': return { points: [[DOOR.x, DOOR.y], doorStep, [side, y]], fadeIn: true, fadeOut: true };
    default: return { points: [[side, y], doorStep, onPath(PAVE_Y + 6), onPath(PATH.bottom)], fadeIn: true };
  }
}

// Which way a step faces: 0 right, 1 up, 2 left, 3 down (the sheet order).
function facing(dx, dy) {
  if (Math.abs(dx) >= Math.abs(dy)) return dx >= 0 ? 0 : 2;
  return dy < 0 ? 1 : 3;
}

const BIRD = [['X...X', '.XXX.'], ['.XXX.', 'X...X']];   // wings up, wings down

let life = null;

// The one shared set of life outside (made on first use).
export function outsideLife() {
  if (life) return life;
  const now = () => performance.now() / 1000;
  const kids = [];          // loaded sheets: { run, idle, runNight, idleNight }
  const walkers = [];
  let pair = null;
  let nextKid = now();
  let nextFlock = now() + rand(...SETTINGS.firstFlock);
  let flock = null;
  let last = now();
  const stars = Array.from({ length: SETTINGS.stars }, () => ({
    x: Math.round(rand(8, 472)), y: Math.round(rand(6, 150)), rate: rand(0.6, 1.8), phase: rand(0, 7),
  }));

  // Load a handful of random children in the background; walkers start once some are ready.
  const loadKid = () => characterSheets(randomKid()).then((s) => {
    const kid = { run: s.run, idle: s.idle, runNight: evening(s.run), idleNight: evening(s.idle) };
    kids.push(kid);
    return kid;
  }).catch(() => null);
  for (let i = 0; i < 7; i += 1) loadKid();
  Promise.all([loadKid(), loadKid()]).then(([a, b]) => { if (a && b) pair = [a, b]; });

  function spawn(time, part = 0) {
    if (!kids.length) return;
    const r = route();
    const lengths = r.points.slice(1).map((p, i) => Math.hypot(p[0] - r.points[i][0], p[1] - r.points[i][1]));
    const total = lengths.reduce((a, b) => a + b, 0);
    walkers.push({ ...r, lengths, total, kid: pick(kids), speed: rand(...SETTINGS.speed), done: total * part, start: time });
  }

  // Moves everything on to the current time.
  function update(dark) {
    const t = now();
    const dt = Math.min(0.1, Math.max(0, t - last));
    last = t;
    const target = dark > 0.6 ? SETTINGS.walkersNight : SETTINGS.walkers;
    // A screen that has just opened starts with children already part way along.
    if (!walkers.length && kids.length >= 3) for (let i = 0; i < target; i += 1) spawn(t, rand(0.05, 0.8));
    if (walkers.length < target && t >= nextKid) { spawn(t); nextKid = t + rand(...SETTINGS.gap); }
    for (const w of walkers) w.done += w.speed * dt;
    for (let i = walkers.length - 1; i >= 0; i -= 1) if (walkers[i].done >= walkers[i].total) walkers.splice(i, 1);

    if (!flock && t >= nextFlock && dark < 0.5) {
      const right = Math.random() < 0.5;
      const size = Math.round(rand(4, 8));
      flock = {
        right, y: rand(30, 130), x: right ? -40 : 520, speed: rand(20, 30) * (right ? 1 : -1),
        birds: Array.from({ length: size }, (_, i) => ({
          dx: -Math.ceil(i / 2) * 7 * (right ? 1 : -1) + rand(-1, 1), dy: (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 4 + rand(-1, 1), phase: rand(0, 1),
        })),
      };
    }
    if (flock) {
      flock.x += flock.speed * dt;
      flock.y += Math.sin(t * 0.4) * 0.6 * dt;
      if (flock.x < -80 || flock.x > 560) { flock = null; nextFlock = t + rand(...SETTINGS.flockGap); }
    }
  }

  // Draws a sheet frame as it looks at this time of day.
  function frame(g, kid, sheet, i, x, y, dark, alpha = 1) {
    const day = kid[sheet];
    const night = kid[`${sheet}Night`];
    const sx = i * 16;
    const dx = Math.round(x - 8);
    const dy = Math.round(y - 32);
    g.globalAlpha = alpha;
    if (dark < 1) g.drawImage(day, sx, 0, 16, 32, dx, dy, 16, 32);
    if (dark > 0) { g.globalAlpha = alpha * dark; g.drawImage(night, sx, 0, 16, 32, dx, dy, 16, 32); }
    g.globalAlpha = 1;
  }

  life = {
    // Twinkling stars, after the sky and before the clouds.
    sky(g, dark) {
      if (dark < 0.3) return;
      const t = now();
      g.fillStyle = '#ffffff';
      for (const s of stars) {
        const b = 0.5 + 0.5 * Math.sin(t * s.rate + s.phase);
        g.globalAlpha = (dark - 0.3) / 0.7 * b;
        g.fillRect(s.x, s.y, 1, 1);
        if (b > 0.85) {
          g.globalAlpha *= 0.55;
          g.fillRect(s.x - 1, s.y, 1, 1); g.fillRect(s.x + 1, s.y, 1, 1);
          g.fillRect(s.x, s.y - 1, 1, 1); g.fillRect(s.x, s.y + 1, 1, 1);
        }
      }
      g.globalAlpha = 1;
    },
    // Birds, after the clouds and before the school.
    air(g, dark) {
      update(dark);
      if (!flock) return;
      const t = now();
      g.fillStyle = '#2b2d42';
      g.globalAlpha = 0.8;
      for (const b of flock.birds) {
        const shape = BIRD[Math.floor(t * 4 + b.phase * 2) % 2];
        const bx = Math.round(flock.x + b.dx);
        const by = Math.round(flock.y + b.dy);
        shape.forEach((row, ry) => [...row].forEach((c, rx) => { if (c === 'X') g.fillRect(bx + rx, by + ry, 1, 1); }));
      }
      g.globalAlpha = 1;
    },
    // Children, after the school, fountains and doors.
    ground(g, dark) {
      const t = now();
      const people = [];
      if (pair && dark < 0.6) {
        for (const [i, [x, y, dir]] of PAIR.entries()) people.push({ y, draw: () => frame(g, pair[i], 'idle', dir * 6 + Math.floor(t * 5 + i * 2) % 6, x, y, dark) });
      }
      for (const w of walkers) {
        let d = w.done;
        let i = 0;
        while (i < w.lengths.length - 1 && d > w.lengths[i]) { d -= w.lengths[i]; i += 1; }
        const [ax, ay] = w.points[i];
        const [bx, by] = w.points[i + 1];
        const v = w.lengths[i] ? Math.min(1, d / w.lengths[i]) : 1;
        const x = ax + (bx - ax) * v;
        const y = ay + (by - ay) * v;
        let alpha = 1;
        if (w.fadeOut) alpha = Math.min(alpha, (w.total - w.done) / 10);
        if (w.fadeIn) alpha = Math.min(alpha, w.done / 10);
        const step = facing(bx - ax, by - ay) * 6 + Math.floor((t - w.start) * w.speed * 0.6) % 6;
        people.push({ y, draw: () => frame(g, w.kid, 'run', step, x, y, dark, Math.max(0, alpha)) });
      }
      people.sort((a, b) => a.y - b.y);
      for (const p of people) p.draw();
    },
    // Where the clouds have drifted to (picture pixels), so they carry on from screen to screen.
    drift: () => (now() * 3) % 480,
  };
  return life;
}
