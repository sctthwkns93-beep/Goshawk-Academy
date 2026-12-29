// Walking through a trip's land (js/world/maps/amazon.js), written for the Amazon. In the Sahara the ants are
// scorpions, the mud soft sand and the rain a sandstorm, and all of them work in the same way. It has: marching ants, which cost a supply, spare supplies, and
// mud and rain, which only slow a child down (Scott, 28 Dec 2026: keep it simple). The engine runs it in place of dig-play.js, and it answers to the same names.
// play: { trip, paused(), on(what, data) }. Project doc: app/geography-trips.md.
import { loseSupply } from '../data/trip.js';
import { createAnimals } from './trek-animals.js';

const TILE = 16;
const middle = (t) => t * TILE + TILE / 2;
const SAFE = 2.5; // seconds after losing a supply
const MUD_SPEED = 0.45;
const RAIN_SPEED = 0.7;
const CREEP_SPEED = 0.45;
const BRISK = 0.1; // how much faster a child walks for the water bottle, and again for the hat (Scott: a little)
const SOFT_CREEP = 0.75; // in soft shoes, from the shop
// The ants march in a column: this fast, this long, with this much of a gap before the next one (pixels).
const ANT_SPEED = 26;
const ANT_LINE = 84;
const ANT_GAP = 112;
// Rain: the first after about this many seconds, then again after each dry spell.
const FIRST_RAIN = [35, 55];
const DRY_SPELL = [70, 110];
const RAIN_FOR = 9;
const between = ([a, b]) => a + Math.random() * (b - a);

export function createTrekPlay({ ctx, W, H, walker, calm, play, picture, view, halt }) {
  const { trip } = play;
  const { land } = trip;
  if (!trip.rain) trip.rain = { state: 'dry', t: between(FIRST_RAIN) };
  const { rain } = trip;
  const desert = trip.place === 'sahara';
  let safe = 1; // no harm in the first moment
  let hurt = false; // flickering after losing a supply
  let clock = 0;
  let told = 0;
  let halted = null; // the line of ants a tapped walk has already stopped for
  let bitten = null; // the line of ants last trodden on: it costs one supply until the child steps right off it
  let fullSaid = false;
  const byGoal = () => Math.hypot(middle(land.goal.x) - walker.x, middle(land.goal.y + 1) - walker.y) < 40;
  let atGoal = byGoal(); // the map starting again under a child already there says nothing new
  let splashes = [];
  let ripple = 0;
  let flashing = 0; // the camera's flash
  const animals = createAnimals({ ctx, walker, calm, play, picture, view, land, pre: trip.pre, golden: trip.gear.golden, flash() { flashing = 1; } });

  // Said once a trip: what the mud or rain does, or how the right thing in the bag helps.
  const said = trip.said || (trip.said = {});
  const say = (what, helped) => { if (said[what]) return; said[what] = true; play.on(helped ? `${what}Helped` : what); };
  // Well into the brown part, not just brushing its edge.
  const inMud = () => land.muds.some((m) => Math.hypot((walker.x - middle(m.x)) / (m.rx * TILE), (walker.y + 5 - middle(m.y)) / (m.ry * TILE)) < 0.95);
  let wasInMud = inMud();
  function lose(why) {
    if (safe > 0 || trip.supplies <= 0) return;
    const saved = loseSupply(trip);
    safe = SAFE;
    hurt = true;
    play.on(saved ? `${why}Saved` : why);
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
  function updateRain(dt) {
    rain.t -= dt;
    if (rain.t > 0) return;
    if (rain.state === 'dry') { Object.assign(rain, { state: 'rain', t: RAIN_FOR }); play.on('rainStarts'); say('rain', trip.jacket); } else Object.assign(rain, { state: 'dry', t: between(DRY_SPELL) });
  }

  function update(dt) {
    if (play.paused() || trip.supplies <= 0) return;
    clock += dt;
    safe = Math.max(0, safe - dt);
    if (!safe) hurt = false;
    checkAnts();
    const muddy = inMud();
    if (muddy && !wasInMud) say('mud', trip.boots);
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
    const near = byGoal();
    if (near && !atGoal && !trip.done) { halt(); play.on('found'); }
    atGoal = near;
    // Coming up to a broken bridge or the compass stone opens it, the first time.
    // Only one bridge speaks up, and neither once a way across is open.
    if (!land.bridges.some((b) => b.mended)) land.bridges.forEach((b, n) => { if (!b.seen && Math.hypot(middle(b.stand.x) - walker.x, middle(b.stand.y) - walker.y) < 20) { for (const o of land.bridges) o.seen = true; halt(); play.on('bridge', n); } });
    if (trip.trail.on && !trip.trail.number && !trip.trail.seen && Math.hypot(middle(land.stone.x) - walker.x, middle(land.stone.y) - walker.y) < 18) { trip.trail.seen = true; halt(); play.on('stone'); }
    // An explorer's note is picked up by walking up to it.
    const found = trip.notes.findIndex((n) => !n.got && Math.hypot(middle(n.x) - walker.x, middle(n.y) - walker.y) < 18);
    if (found >= 0) { halt(); play.on('note', found); }
    told -= dt;
    if (told <= 0) { told = 0.25; play.on('moved', { x: walker.x / TILE, y: walker.y / TILE }); }
  }

  // ---------- Drawing ----------
  const seen = (x, y, edge = 0) => { const v = view(); return x > v.x - edge && x < v.x + v.w + edge && y > v.y - edge && y < v.y + v.h + edge; };

  // On the ground, under everything that stands: glints on the water and the ants.
  function drawUnder(now) {
    const t = calm ? 0 : now / 1000;
    const v = view();
    if (!desert) for (let y = Math.max(0, Math.floor(v.y / TILE)); y <= Math.min(H - 1, Math.floor((v.y + v.h) / TILE)); y++) {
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
      if (desert) { drawScorpions(l); continue; }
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
    for (const s of splashes) {
      ctx.strokeStyle = `rgba(${desert ? '176, 130, 70' : '141, 106, 76'}, ${(1 - s.t / 0.4).toFixed(2)})`;
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(s.x, s.y, 2 + s.t * 14, 1 + s.t * 6, 0, 0, Math.PI * 2); ctx.stroke();
    }
  }
  // Three scorpions to a line, scuttling: a dash, a stop, then a dash. They stay inside the stretch antAt covers.
  function drawScorpions(l) {
    const every = ANT_LINE + ANT_GAP;
    const front = (clock * ANT_SPEED + l.start) % every;
    for (let first = front - every; first < l.long + ANT_LINE; first += every) {
      for (const [n, back] of [14, 42, 70].entries()) {
        const dash = calm ? 0 : Math.sin(clock * 5 + n * 2) * 4;
        const a = first - back + dash;
        if (a < 0 || a > l.long) continue;
        const { image, w, h } = picture(Math.floor(clock * 9 + n) % 2 && !calm ? 'sah_scorpion_a' : 'sah_scorpion_b');
        ctx.save();
        ctx.globalAlpha = Math.min(1, a / 8, (l.long - a) / 8); // out from under the stones, and away again
        ctx.translate(Math.round(l.ax + l.dx * a), Math.round(l.ay + l.dy * a));
        if (l.dx > 0.5) ctx.scale(-1, 1);
        ctx.drawImage(image, -w / 2, -h + 7, w, h);
        ctx.restore();
      }
    }
  }
  // The compass stone: a flat round stone with its red end pointing north.
  function drawStone(x, y) {
    const oval = (colour, r) => { ctx.fillStyle = colour; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.86, 0, 0, Math.PI * 2); ctx.fill(); };
    oval('rgba(0, 0, 0, 0.25)', 13); oval('#4a4652', 12); oval('#b9b4c0', 11); oval('#a39eab', 8);
    const arm = (colour, dx, dy) => { ctx.fillStyle = colour; ctx.beginPath(); ctx.moveTo(x + dx * 9, y + dy * 8); ctx.lineTo(x + dy * 2.5, y + dx * 2.5); ctx.lineTo(x - dy * 2.5, y - dx * 2.5); ctx.fill(); };
    arm('#4a4652', 1, 0); arm('#4a4652', -1, 0); arm('#4a4652', 0, 1); arm('#d8412f', 0, -1);
  }
  // The old map in the Sahara, lying on the ground with a ring round it.
  function drawOldMap(x, y, now) {
    const { image, w, h } = picture('sah_map');
    const k = calm ? 0.3 : (now / 1600) % 1;
    ctx.strokeStyle = `rgba(122, 70, 30, ${(0.8 * (1 - k)).toFixed(2)})`; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(x, y + 3, 14 + k * 8, 9 + k * 5, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)'; ctx.beginPath(); ctx.ellipse(x, y + 9, 13, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.drawImage(image, Math.round(x - w / 2), Math.round(y - h / 2), w, h);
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
  // An explorer's note: a sheet of paper that bobs, with a ring round it.
  function drawNote({ x, y }, now) {
    const [cx, foot] = [middle(x), middle(y) + 6];
    const up = calm ? 0 : Math.abs(Math.sin(now / 420)) * 3;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)'; ctx.beginPath(); ctx.ellipse(cx, foot, 9, 3, 0, 0, Math.PI * 2); ctx.fill();
    const k = calm ? 0.3 : (now / 1400) % 1;
    ctx.strokeStyle = `rgba(255, 241, 207, ${(0.9 * (1 - k)).toFixed(2)})`; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(cx, foot, 10 + k * 9, 5 + k * 5, 0, 0, Math.PI * 2); ctx.stroke();
    const top = Math.round(foot - 19 - up);
    const left = Math.round(cx - 7);
    ctx.fillStyle = '#1d1b2a'; ctx.fillRect(left - 1, top - 1, 16, 19);
    ctx.fillStyle = '#fff1cf'; ctx.fillRect(left, top, 14, 17);
    ctx.fillStyle = '#e3c78f'; ctx.fillRect(left, top + 15, 14, 2); ctx.fillRect(left + 11, top, 3, 3);
    ctx.fillStyle = '#7d5b3c'; for (const [row, wide] of [[4, 8], [7, 10], [10, 7]]) ctx.fillRect(left + 2, top + row, wide, 1);
    ctx.fillStyle = '#d8412f'; ctx.fillRect(left + 9, top + 11, 3, 3);
  }
  function items() {
    // The compass stone and its marks lie flat, but in front of the plants beside them so none is hidden.
    const flat = ({ x, y }) => (Math.hypot(middle(x) - walker.x, middle(y) - walker.y) < 22 ? middle(y) - 8 : middle(y) + 30);
    const trail = !trip.trail.on ? [] : [{ y: flat(trip.trail.at), draw: () => (desert ? drawOldMap : drawStone)(middle(trip.trail.at.x), middle(trip.trail.at.y), performance.now()) },
      ...trip.trail.marks.map((m) => ({ y: flat(m), draw: () => drawMark(middle(m.x), middle(m.y), performance.now()) }))];
    const notes = trip.notes.filter((n) => !n.got && seen(middle(n.x), middle(n.y), 30)).map((n) => ({ y: middle(n.y) + 8, draw: () => drawNote(n, performance.now()) }));
    return [...trail, ...notes, ...animals.items(), ...land.supplies.filter((s) => !s.gone && seen(middle(s.x), middle(s.y), 30)).map((s) => ({ y: middle(s.y) + 8, draw: () => {
      const { image, w, h } = picture(`${trip.pre}_supply`);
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
    const dark = rain.state === 'rain' ? 0.24 * Math.min(1, rain.t, RAIN_FOR - rain.t) : 0;
    if (dark <= 0) return;
    if (desert) { drawStorm(v, dark, now); return; }
    ctx.fillStyle = `rgba(20, 34, 58, ${dark.toFixed(3)})`;
    ctx.fillRect(v.x, v.y, v.w, v.h);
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

  // Blown sand: a haze, with streaks and clouds of it going by.
  function drawStorm(v, dark, now) {
    ctx.fillStyle = `rgba(196, 142, 72, ${(dark * 1.9).toFixed(3)})`;
    ctx.fillRect(v.x, v.y, v.w, v.h);
    const thick = dark / 0.24;
    const grains = Math.round((v.w * v.h) / 420);
    for (let i = 0; i < grains; i++) {
      const go = calm ? 0 : now * (0.28 + (i % 5) * 0.05);
      const x = v.x + v.w - ((i * 97.3 + go) % (v.w + 20));
      const y = v.y + ((i * 53.9 + (calm ? 0 : Math.sin(now / 300 + i) * 3)) % v.h);
      ctx.fillStyle = i % 3 ? `rgba(255, 236, 190, ${(0.75 * thick).toFixed(2)})` : `rgba(150, 98, 44, ${(0.6 * thick).toFixed(2)})`;
      ctx.fillRect(Math.round(x), Math.round(y), 5 + (i % 4) * 3, 1);
    }
  }

  return {
    update, items, drawUnder, drawOver,
    // The slowest of them counts, never all of them together. The bottle and hat help except when creeping.
    speed: () => (trip.creep ? 1 : 1 + BRISK * trip.brisk) * Math.min(inMud() && !trip.boots ? MUD_SPEED : 1, rain.state === 'rain' && !trip.jacket ? RAIN_SPEED : 1, trip.creep ? (trip.gear.shoes ? SOFT_CREEP : CREEP_SPEED) : 1),
    swing() { if (!play.paused()) animals.press(); }, // the camera button
    leave() {},
    hidden: () => !calm && hurt && Math.floor(safe * 12) % 2 === 0,
    over: () => trip.supplies <= 0,
    debug: () => ({ animals: animals.debug(), supplies: trip.supplies, rain: { ...rain }, mud: inMud(), clock,
      rainNow: (state, t) => Object.assign(rain, { state, t }), ants: lines.map((l) => ({ ...l, now: antAt(l, l.long / 2) })) }),
  };
}
