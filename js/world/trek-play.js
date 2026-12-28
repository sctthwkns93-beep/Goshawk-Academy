// Walking through the Amazon (js/world/maps/amazon.js): deep mud, marching ants, sudden downpours and spare
// supplies. The engine runs it in place of dig-play.js, and it answers to the same names.
// play: { trip, paused(), on(what, data) }. Project doc: app/geography-trips.md.
import { createAnimals } from './trek-animals.js';

const TILE = 16;
const middle = (t) => t * TILE + TILE / 2;
const SAFE = 2.5; // seconds after losing a supply
const MUD_SPEED = 0.45;
const CREEP_SPEED = 0.45;
const WALK = 4.5; // tiles a second, as the engine's
// The ants march in a column: this fast, this long, with this much of a gap before the next one (pixels).
const ANT_SPEED = 26;
const ANT_LINE = 84;
const ANT_GAP = 112;
// Rain: the first after about this many seconds, then again after each dry spell.
const FIRST_RAIN = [35, 55];
const DRY_SPELL = [60, 95];
const RAIN_FOR = 7;
const between = ([a, b]) => a + Math.random() * (b - a);

export function createTrekPlay({ ctx, W, H, walker, walkable, calm, play, picture, view, halt }) {
  const { trip } = play;
  const { land } = trip;
  if (!trip.rain) trip.rain = { state: 'dry', t: between(FIRST_RAIN) };
  const { rain } = trip;
  let safe = 1; // no harm in the first moment
  let hurt = false; // flickering after losing a supply
  let clock = 0;
  let told = 0;
  let halted = null; // the line of ants a tapped walk has already stopped for
  let bitten = null; // the line of ants last trodden on: it costs one supply until the child steps right off it
  let fullSaid = false;
  let atGoal = false;
  let splashes = [];
  let ripple = 0;
  let flashing = 0; // the camera's flash
  const animals = createAnimals({ ctx, walker, calm, play, picture, view, land, flash() { flashing = 1; } });

  const tx = () => Math.floor(walker.x / TILE);
  // Well into the brown part, not just brushing its edge.
  const inMud = () => land.muds.some((m) => Math.hypot((walker.x - middle(m.x)) / (m.rx * TILE), (walker.y + 5 - middle(m.y)) / (m.ry * TILE)) < 0.95);
  let wasInMud = inMud();
  const isDry = () => land.shelter.some(([x, y]) => Math.abs(middle(x) - walker.x) < 14 && Math.abs(middle(y) - walker.y) < 14) || underTree();
  // Right under a tree, wherever that is: anywhere close to a trunk counts.
  function underTree() { return land.shelter.some(([, , fx, fy]) => Math.abs(middle(fx) - walker.x) < 38 && walker.y - middle(fy) < 24 && walker.y - middle(fy) > -52); }

  function lose(why) {
    if (safe > 0 || trip.supplies <= 0) return;
    // What was packed helps.
    if ((why === 'mud' && trip.boots) || (why === 'rain' && trip.jacket)) { play.on(`${why}Helped`); return; }
    trip.supplies -= 1;
    safe = SAFE;
    hurt = true;
    play.on(why);
    if (trip.supplies <= 0) { halt(); play.on('out'); }
  }

  // ---------- Ants ----------
  const lines = land.ants.map((a) => {
    const [ax, ay, bx, by] = [middle(a.from[0]), middle(a.from[1]), middle(a.to[0]), middle(a.to[1])];
    const long = Math.hypot(bx - ax, by - ay);
    return { ax, ay, dx: (bx - ax) / long, dy: (by - ay) / long, long, start: a.start * ANT_SPEED };
  });
  // Is an ant passing this far along the line now?
  const antAt = (l, along) => (((clock * ANT_SPEED + l.start - along) % (ANT_LINE + ANT_GAP)) + ANT_LINE + ANT_GAP) % (ANT_LINE + ANT_GAP) < ANT_LINE;
  // How far the feet are along a line and away from it.
  const beside = (l, x, y) => ({ along: (x - l.ax) * l.dx + (y - l.ay) * l.dy, off: (x - l.ax) * -l.dy + (y - l.ay) * l.dx });

  function checkAnts() {
    for (const l of lines) {
      const { along, off } = beside(l, walker.x, walker.y + 5);
      const away = Math.abs(off);
      if (bitten === l && away > 14) bitten = null;
      if (along < 0 || along > l.long) { if (halted === l) halted = null; continue; }
      if (away < 6 && bitten !== l && !safe && [-5, 0, 5].some((d) => antAt(l, along + d))) { bitten = l; lose('ants'); }
      if (away > 34 && halted === l) halted = null;
      // A walk begun with a tap waits at the edge while they pass, once. Steering with a finger does not.
      if (away > 10 && away < 24 && halted !== l && walker.path.length && !walker.steered) {
        const next = beside(l, walker.path[0].x, walker.path[0].y + 5);
        if (Math.abs(next.off) < away && antAt(l, along)) { halted = l; halt(); play.on('wait'); }
      }
    }
  }

  // ---------- Rain ----------
  // Long enough to get to the nearest shelter, and a little more.
  function warning() {
    const goals = new Set(land.shelter.map(([x, y]) => `${x},${y}`));
    const from = [tx(), Math.floor(walker.y / TILE)];
    const far = new Map([[from.join(), 0]]);
    const queue = [from];
    for (let i = 0; i < queue.length; i++) {
      const [x, y] = queue[i];
      const d = far.get(`${x},${y}`);
      if (goals.has(`${x},${y}`)) return Math.max(8, (d / WALK) * 1.5 + 5);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const k = `${x + dx},${y + dy}`;
        if (!far.has(k) && walkable(x + dx, y + dy) && !land.mud.has(k)) { far.set(k, d + 1); queue.push([x + dx, y + dy]); }
      }
    }
    return 12;
  }
  function updateRain(dt) {
    rain.t -= dt;
    if (rain.state === 'dry' && rain.t <= 0) {
      rain.state = 'soon';
      rain.t = warning();
      rain.of = rain.t;
      play.on('rainSoon');
    } else if (rain.state === 'soon' && rain.t <= 0) {
      Object.assign(rain, { state: 'rain', t: RAIN_FOR, wet: false, in: 0 });
      play.on('rainStarts');
    } else if (rain.state === 'rain') {
      rain.in += dt;
      if (rain.in > 1 && !rain.wet && !isDry()) { rain.wet = true; safe = 0; lose('rain'); }
      if (rain.t <= 0) {
        if (!rain.wet) play.on('dry');
        Object.assign(rain, { state: 'dry', t: between(DRY_SPELL) });
      }
    }
  }

  function update(dt) {
    if (play.paused() || trip.supplies <= 0) return;
    clock += dt;
    safe = Math.max(0, safe - dt);
    if (!safe) hurt = false;
    checkAnts();
    const muddy = inMud();
    if (muddy && !wasInMud) lose('mud');
    wasInMud = muddy;
    if (muddy && walker.moving && !calm) {
      ripple -= dt;
      if (ripple <= 0) { ripple = 0.18; splashes.push({ x: walker.x + (Math.random() * 10 - 5), y: walker.y + 7, t: 0 }); }
    }
    for (const s of splashes) s.t += dt;
    splashes = splashes.filter((s) => s.t < 0.4);
    updateRain(dt);
    flashing = Math.max(0, flashing - dt * 4);
    animals.update(dt, trip.creep);
    for (const s of land.supplies) {
      if (s.gone || Math.hypot(middle(s.x) - walker.x, middle(s.y) - walker.y) > 13) continue;
      if (trip.supplies >= trip.most) { if (!fullSaid) { fullSaid = true; play.on('full'); } continue; }
      s.gone = true;
      trip.supplies += 1;
      play.on('supply');
    }
    const near = Math.hypot(middle(land.goal.x) - walker.x, middle(land.goal.y + 1) - walker.y) < 40;
    if (near && !atGoal && !trip.done) { halt(); play.on('found'); }
    atGoal = near;
    // Coming up to a broken bridge or the compass stone opens it, the first time.
    land.bridges.forEach((b, n) => { if (!b.mended && !b.seen && Math.hypot(middle(b.stand.x) - walker.x, middle(b.stand.y) - walker.y) < 20) { b.seen = true; halt(); play.on('bridge', n); } });
    if (!trip.trail.number && !trip.trail.seen && Math.hypot(middle(land.stone.x) - walker.x, middle(land.stone.y) - walker.y) < 18) { trip.trail.seen = true; halt(); play.on('stone'); }
    told -= dt;
    if (told <= 0) { told = 0.25; play.on('moved', { x: walker.x / TILE, y: walker.y / TILE }); }
  }

  // ---------- Drawing ----------
  const seen = (x, y, edge = 0) => { const v = view(); return x > v.x - edge && x < v.x + v.w + edge && y > v.y - edge && y < v.y + v.h + edge; };

  // On the ground, under everything that stands: glints on the water, the ants, and where to shelter.
  function drawUnder(now) {
    const t = calm ? 0 : now / 1000;
    const v = view();
    for (let y = Math.max(0, Math.floor(v.y / TILE)); y <= Math.min(H - 1, Math.floor((v.y + v.h) / TILE)); y++) {
      for (let x = Math.max(0, Math.floor(v.x / TILE)); x <= Math.min(W - 1, Math.floor((v.x + v.w) / TILE)); x++) {
        if (land.kind[y][x] !== 'w') continue;
        const n = (x * 7 + y * 13) % 11;
        if (n > 3) continue;
        const k = (t * 0.35 + n / 4 + x * 0.13) % 1;
        ctx.globalAlpha = Math.sin(k * Math.PI) * 0.55;
        ctx.fillStyle = '#b5e6dd';
        ctx.fillRect(Math.round(x * TILE + 1 + k * 6), y * TILE + 4 + n * 2, 6, 1);
      }
    }
    ctx.globalAlpha = 1;
    for (const l of lines) {
      if (!seen(l.ax + (l.dx * l.long) / 2, l.ay + (l.dy * l.long) / 2, l.long)) continue;
      // The worn line they follow is always there, so it is no surprise.
      ctx.fillStyle = 'rgba(70, 45, 25, 0.35)';
      for (let a = 0; a < l.long; a += 6) ctx.fillRect(Math.round(l.ax + l.dx * a) - 1, Math.round(l.ay + l.dy * a), 3, 2);
      for (let a = 2; a < l.long; a += 7) {
        if (!antAt(l, a)) continue;
        const step = calm ? 0 : Math.floor(clock * 8 + a) % 2;
        const s = (a + clock * ANT_SPEED) % 7; // they move along, not just blink
        const x = Math.round(l.ax + l.dx * (a + s - 3.5) + (l.dy ? (a % 3) - 1 : 0));
        const y = Math.round(l.ay + l.dy * (a + s - 3.5) + (l.dx ? (a % 3) - 1 : 0));
        ctx.fillStyle = '#3b160f';
        if (Math.abs(l.dx) > 0.5) { ctx.fillRect(x - 2, y - 1, 2, 2); ctx.fillRect(x + 1, y - 1, 2, 2); ctx.fillRect(x - 2 + step, y + 1, 1, 1); ctx.fillRect(x + 1 + step, y + 1, 1, 1); } else { ctx.fillRect(x - 1, y - 2, 2, 2); ctx.fillRect(x - 1, y + 1, 2, 2); ctx.fillRect(x - 2, y - 1 + step, 1, 1); ctx.fillRect(x + 1, y + step, 1, 1); }
        ctx.fillStyle = '#a13a22';
        if (Math.abs(l.dx) > 0.5) ctx.fillRect(x - 1, y - 1, 2, 1); else ctx.fillRect(x - 1, y - 1, 1, 2);
        if (Math.round(a / 7) % 3 === 0) { ctx.fillStyle = '#7fc24f'; ctx.fillRect(x - 1, y - 4, 3, 2); } // a piece of leaf
      }
    }
    if (rain.state === 'soon' || (rain.state === 'rain' && rain.in < 1)) {
      const beat = calm ? 0.5 : 0.5 + 0.5 * Math.sin(now / 200);
      ctx.strokeStyle = `rgba(255, 240, 150, ${(0.55 + 0.4 * beat).toFixed(2)})`;
      ctx.lineWidth = 1.5;
      for (const [x, y] of trees) {
        if (!seen(x, y, 40)) continue;
        ctx.beginPath(); ctx.ellipse(x, y + 5, 24 + beat * 2, 10 + beat, 0, 0, Math.PI * 2); ctx.stroke();
      }
    }
    for (const s of splashes) {
      ctx.strokeStyle = `rgba(141, 106, 76, ${(1 - s.t / 0.4).toFixed(2)})`;
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(s.x, s.y, 2 + s.t * 14, 1 + s.t * 6, 0, 0, Math.PI * 2); ctx.stroke();
    }
  }
  // The compass stone: a flat round stone with its red end pointing north.
  function drawStone(x, y) {
    const oval = (colour, r) => { ctx.fillStyle = colour; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.86, 0, 0, Math.PI * 2); ctx.fill(); };
    oval('rgba(0, 0, 0, 0.25)', 13); oval('#4a4652', 12); oval('#b9b4c0', 11); oval('#a39eab', 8);
    const arm = (colour, dx, dy) => { ctx.fillStyle = colour; ctx.beginPath(); ctx.moveTo(x + dx * 9, y + dy * 8); ctx.lineTo(x + dy * 2.5, y + dx * 2.5); ctx.lineTo(x - dy * 2.5, y - dx * 2.5); ctx.fill(); };
    arm('#4a4652', 1, 0); arm('#4a4652', -1, 0); arm('#4a4652', 0, 1); arm('#d8412f', 0, -1);
  }
  // An X of crossed sticks on a patch of dug earth.
  function drawMark(x, y, now) {
    ctx.fillStyle = '#7d5b3c'; ctx.beginPath(); ctx.ellipse(x, y + 1, 10, 7, 0, 0, Math.PI * 2); ctx.fill();
    for (const [colour, wide] of [['#1d1b2a', 5], ['#fff1cf', 2.5]]) {
      ctx.strokeStyle = colour; ctx.lineWidth = wide; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x - 6, y - 4); ctx.lineTo(x + 6, y + 5); ctx.moveTo(x + 6, y - 4); ctx.lineTo(x - 6, y + 5); ctx.stroke();
    }
    ctx.lineCap = 'butt';
    if (calm) return;
    const k = (now / 1400 + x * 0.01) % 1;
    ctx.strokeStyle = `rgba(255, 241, 207, ${(0.6 * (1 - k)).toFixed(2)})`; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(x, y + 1, 10 + k * 5, 7 + k * 4, 0, 0, Math.PI * 2); ctx.stroke();
  }
  const trees = [...new Set(land.shelter.map(([, , fx, fy]) => `${fx},${fy}`))].map((k) => k.split(',').map((n) => middle(Number(n))));

  function items() {
    // The compass stone and its marks lie flat, but in front of the plants beside them so none is hidden.
    const flat = ({ x, y }) => (Math.hypot(middle(x) - walker.x, middle(y) - walker.y) < 22 ? middle(y) - 8 : middle(y) + 30);
    const trail = trip.second ? [] : [{ y: flat(trip.trail.at), draw: () => drawStone(middle(trip.trail.at.x), middle(trip.trail.at.y)) },
      ...trip.trail.marks.map((m) => ({ y: flat(m), draw: () => drawMark(middle(m.x), middle(m.y), performance.now()) }))];
    return [...trail, ...animals.items(), ...land.supplies.filter((s) => !s.gone && seen(middle(s.x), middle(s.y), 30)).map((s) => ({ y: middle(s.y) + 8, draw: () => {
      const { image, w, h } = picture('amz_supply');
      const x = Math.round(middle(s.x) - w / 2);
      const y = Math.round(middle(s.y) + 6 - h - (calm ? 0 : Math.abs(Math.sin(performance.now() / 420)) * 3));
      ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
      ctx.beginPath(); ctx.ellipse(middle(s.x), middle(s.y) + 6, 9, 3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.drawImage(image, x, y, w, h);
    } }))];
  }

  function drawOver(now = performance.now()) {
    drawRain(now);
    animals.drawOver();
    animals.develop();
    if (!flashing || calm) return;
    const v = view();
    ctx.fillStyle = `rgba(255, 255, 255, ${(flashing * 0.7).toFixed(2)})`;
    ctx.fillRect(v.x, v.y, v.w, v.h);
  }
  function drawRain(now) {
    const v = view();
    const dark = rain.state === 'soon' ? 0.22 * (1 - rain.t / rain.of) + 0.06 : rain.state === 'rain' ? 0.3 * Math.min(1, rain.t) : 0;
    if (!dark) return;
    ctx.fillStyle = `rgba(20, 34, 58, ${dark.toFixed(3)})`;
    ctx.fillRect(v.x, v.y, v.w, v.h);
    if (rain.state !== 'rain') return;
    ctx.fillStyle = 'rgba(200, 228, 255, 0.6)';
    const drops = Math.round((v.w * v.h) / 700);
    for (let i = 0; i < drops; i++) {
      const fall = calm ? 0 : now * 0.45;
      const x = v.x + ((i * 97.3 + (calm ? 0 : now * 0.05)) % v.w);
      const y = v.y + ((i * 53.9 + fall * (0.85 + (i % 5) * 0.08)) % v.h);
      ctx.fillRect(Math.round(x), Math.round(y), 1, 6);
      if (i % 6 === 0) ctx.fillRect(Math.round(x) - 1, Math.round(y) + 9, 3, 1);
    }
  }

  return {
    update, items, drawUnder, drawOver,
    speed: () => (inMud() ? MUD_SPEED : 1) * (trip.creep ? CREEP_SPEED : 1),
    swing() { if (!play.paused()) animals.press(); }, // the camera button
    leave() {},
    hidden: () => !calm && hurt && Math.floor(safe * 12) % 2 === 0,
    over: () => trip.supplies <= 0,
    debug: () => ({ animals: animals.debug(), supplies: trip.supplies, rain: { ...rain }, dry: isDry(), mud: inMud(), clock,
      rainNow: (state, t) => Object.assign(rain, { state, t, of: t, wet: false, in: 0 }), ants: lines.map((l) => ({ ...l, now: antAt(l, l.long / 2) })) }),
  };
}
