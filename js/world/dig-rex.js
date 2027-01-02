// The T. rex, the Dinosaurs boss of the Time Machine, and the last one (project doc app/time-dig-dinosaurs.md).
// It stomps after the child, and it is too clever to walk into the three mud pools. But when it is cross it roars
// and charges, and then it does not look where it is going: a red lane shows where. If the lane crosses wet mud it
// sinks and sticks: then it can be hit, up to three times. So: keep a mud pool between you and it, and
// step aside when it roars. If it misses the mud it stamps, and hot rocks fall on the red spots. Come too close
// and it swings its tail: a red circle shows how far. Halfway it is furious: its aim follows the child at first,
// it charges twice in a row, and more rocks fall. Used mud dries, then slowly gets wet again.
// It comes after the child wherever they stand, so there is nowhere to hide (Scott, 28 Dec 2026). The same shape as
// createBoss in dig-boss.js, which dig-play.js can swap it for.
export const REX = { hits: 12, each: 3, coins: 27 };

const HALF = 26; // half its width that can be hit, in pixels
const DEEP = 20; // and how far back it goes from its feet
const WIDE = 22; // half the width of a charge
const TAIL = { x: 50, y: 39 }; // how far its tail reaches
const STUCK = 3.2; // seconds
const POOL = { x: 27, y: 18 };
const SINKS = { x: 24, y: 18 }; // how near the middle of a pool it must pass
const POOLS = [[60, 122], [164, 122], [112, 182]];

export function createRex({ ctx, W, H, walker, fits, picture, calm, play, puff, drop, hurt, state }) {
  const RIGHT = W * 16 - 16;
  const END = H * 16 - 16;
  const TOP = 48;
  const LOW = { x: 40, y: TOP + 30 }; // how far it can go each way
  const HIGH = { x: RIGHT - 24, y: END - 3 };
  const open = () => state.hp <= REX.hits / 2; // furious
  const boss = { x: W * 8, y: 100, mode: 'wake', t: 0, flash: 0, shake: 0, taken: 0, clock: 0, left: false, lane: null, again: false, bits: [], rocks: [], pool: null };
  const pools = POOLS.map(([x, y]) => ({ x, y, wet: 1 })); // wet: 0 to 1
  const go = (mode) => { boss.mode = mode; boss.t = 0; };
  const soft = () => boss.mode === 'stuck'; // it can be hit
  const clamp = (v, low, high) => Math.max(low, Math.min(high, v));
  const warn = () => (open() ? 0.92 : 1); // how long a charge shows before it comes
  const tailWarn = () => (open() ? 0.76 : 0.86);
  const middle = () => boss.y - 10;
  const inside = (x, y, room) => Math.abs(x - boss.x) < HALF + room && y > boss.y - DEEP - room && y < boss.y + 2 + room;
  const tailed = (x, y) => ((x - boss.x) / TAIL.x) ** 2 + ((y - middle()) / TAIL.y) ** 2 < 1;

  // A straight line from where it stands, through the child, to the edge of the room.
  function aimLane() {
    const from = { x: boss.x, y: middle() };
    let dx = clamp(walker.x, LOW.x, HIGH.x) - from.x;
    let dy = clamp(walker.y + 4, LOW.y - 10, HIGH.y - 10) - from.y;
    const d = Math.hypot(dx, dy);
    if (d < 1) { dx = boss.left ? -1 : 1; dy = 0; } else { dx /= d; dy /= d; }
    const room = (at, way, low, high) => (way > 0.001 ? (high - at) / way : way < -0.001 ? (low - at) / way : Infinity);
    const long = Math.max(0, Math.min(room(from.x, dx, LOW.x, HIGH.x), room(from.y, dy, LOW.y - 10, HIGH.y - 10)));
    boss.lane = { ...from, dx, dy, long, run: 0 };
    if (Math.abs(dx) > 0.15) boss.left = dx < 0;
  }

  function roar(again) { boss.again = again; aimLane(); go('roar'); play.on('bossWarn'); }

  function walk(dt) {
    const dx = walker.x - boss.x;
    const dy = walker.y + 4 - middle();
    const d = Math.hypot(dx, dy) || 1;
    if (Math.abs(dx) > 4) boss.left = dx < 0;
    if (d < 46 && boss.t > 0.4) { go('coil'); play.on('bossWarn'); return; }
    if ((boss.t > (open() ? 0.9 : 1.2) && d > 56) || boss.t > 3.2) { roar(false); return; }
    if (d < 38) return; // near enough: it does not push the child into a wall
    const step = (open() ? 52 : 44) * dt;
    let vx = dx / d;
    let vy = dy / d;
    // It walks round the edge of wet mud.
    for (const p of pools) {
      if (p.wet < 1) continue;
      const ax = boss.x - p.x; const ay = (middle() - p.y) * 1.4;
      const near = Math.hypot(ax, ay) || 1;
      if (near < 44) { const push = (44 - near) / 12; vx += (ax / near) * push; vy += (ay / near) * push; }
    }
    const v = Math.max(1, Math.hypot(vx, vy));
    boss.x = clamp(boss.x + (vx / v) * step, LOW.x, HIGH.x);
    boss.y = clamp(boss.y + (vy / v) * step, LOW.y, HIGH.y);
  }

  function charge(dt, free) {
    const l = boss.lane;
    const steps = 4;
    for (let i = 0; i < steps; i++) {
      l.run = Math.min(l.long, l.run + ((open() ? 235 : 210) * dt) / steps);
      boss.x = l.x + l.dx * l.run;
      boss.y = l.y + l.dy * l.run + 10;
      if (free && Math.hypot(walker.x - boss.x, walker.y + 4 - middle()) < WIDE) hurt();
      const p = pools.find((q) => q.wet >= 1 && Math.abs(q.x - boss.x) < SINKS.x && Math.abs(q.y - middle()) < SINKS.y);
      if (p) { sink(p); return; }
    }
    if (!calm && Math.random() < dt * 30) puff(boss.x - l.dx * 20, boss.y, 1);
    if (l.run < l.long) return;
    boss.shake = 0.4;
    puff(boss.x - 16, boss.y, 3);
    puff(boss.x + 16, boss.y, 3);
    chips(10, '#d8bb8d');
    play.on('bossLand');
    if (open() && !boss.again) { go('turn'); return; }
    rain(open() ? 4 : 3);
    go('rest');
  }

  function sink(p) {
    Object.assign(boss, { x: p.x, y: p.y + 10, pool: p, taken: 0, shake: 0.4 });
    chips(20, '#6b5336');
    go('stuck');
    play.on('bossCrash');
  }

  // Out of the mud: the pool is used up for a while.
  function free() { if (boss.pool) { boss.pool.wet = 0; boss.pool = null; chips(10, '#6b5336'); } }

  // Hot rocks shaken down from the volcano: one close to the child, the rest anywhere.
  function rain(count) {
    for (let i = 0; i < count; i++) {
      const x = i ? 26 + Math.random() * (RIGHT - 36) : walker.x + (Math.random() - 0.5) * 16;
      const y = i ? TOP + 14 + Math.random() * (END - TOP - 22) : walker.y + 6;
      boss.rocks.push({ x: clamp(x, 24, RIGHT - 8), y: clamp(y, TOP + 10, END - 6), t: -i * 0.07, done: false });
    }
  }

  function update(dt, canHurt) {
    boss.t += dt;
    boss.clock += dt;
    boss.flash = Math.max(0, boss.flash - dt);
    boss.shake = Math.max(0, boss.shake - dt);
    if (state.hp > 0) {
      const m = boss.mode;
      if (m === 'wake' && boss.t > 1.6) go('walk');
      else if (m === 'walk') walk(dt);
      else if (m === 'roar') { if (open() && boss.t < 0.35) aimLane(); if (boss.t > warn()) { go('charge'); play.on('bossCharge'); } }
      else if (m === 'charge') charge(dt, canHurt);
      else if (m === 'turn' && boss.t > 0.45) roar(true);
      else if (m === 'coil' && boss.t > tailWarn()) {
        go('sweep');
        if (canHurt && tailed(walker.x, walker.y + 4)) hurt();
        chips(12, '#d8bb8d');
        play.on('bossThrow');
      } else if (m === 'sweep' && boss.t > 0.7) go('walk');
      else if (m === 'rest' && boss.t > (open() ? 0.9 : 1.1)) go('walk');
      else if (soft() && boss.t > STUCK) { go('shake'); play.on('bossRing'); }
      else if (m === 'shake' && boss.t > 0.7) { free(); go('walk'); }
      else if (m === 'rage' && boss.t > 1.5) { free(); go('walk'); }
      // Never left standing inside it: slid out to the nearer side, or down. Not while its tail is coming, so that the
      // child can run straight past it and is never pinned to a wall.
      if (!['charge', 'coil', 'sweep'].includes(boss.mode) && inside(walker.x, walker.y + 4, 0)) {
        const step = 110 * dt;
        const x = walker.x + (walker.x < boss.x ? -step : step);
        if (walker.y + 4 > boss.y - 6 && fits(walker.x, walker.y + step)) walker.y += step;
        else if (fits(x, walker.y)) walker.x = x;
        else if (fits(walker.x, walker.y + step)) walker.y += step;
      }
    }
    for (const p of pools) if (p.wet < 1) p.wet = Math.min(1, p.wet + dt / 7);
    for (const s of boss.rocks) {
      s.t += dt;
      if (s.done || s.t < 1.05) continue;
      s.done = true;
      if (canHurt && state.hp > 0 && Math.hypot(walker.x - s.x, walker.y + 5 - s.y) < 11) hurt();
      for (let i = 0; i < 4; i++) boss.bits.push({ x: s.x, y: s.y, z: 3, vx: (Math.random() - 0.5) * 70, vz: 40 + Math.random() * 40, t: 0, c: i % 2 ? '#ff8a2a' : '#6b5860' });
      if (s === boss.rocks[0]) play.on('bossClang');
    }
    boss.rocks = boss.rocks.filter((s) => !s.done);
    for (const s of boss.bits) { s.t += dt; s.x += s.vx * dt; s.z += s.vz * dt; s.vz -= 260 * dt; }
    boss.bits = boss.bits.filter((s) => s.z > 0 && s.t < 1.2);
  }

  // Earth or mud thrown up round its feet.
  function chips(n, c) {
    for (let i = 0; i < n && boss.bits.length < 60; i++) { const way = Math.random() * 2 - 1; boss.bits.push({ x: boss.x + way * HALF, y: boss.y + 2, z: 2, vx: way * 60, vz: 50 + Math.random() * 60, t: 0, c }); }
  }

  // Swung at. It only feels it while it is stuck.
  function hit(power) {
    if (state.hp <= 0) return;
    if (!soft()) { play.on('bossClang'); return; }
    const before = state.hp;
    state.hp = Math.max(0, state.hp - power);
    boss.taken += 1;
    boss.flash = 0.16;
    boss.shake = 0.25;
    puff(clamp(walker.x, boss.x - HALF, boss.x + HALF), boss.y - 18, 4);
    chips(5, '#6b5336');
    play.on('bossHit', state.hp);
    if (state.hp <= 0) {
      go('gone');
      boss.rocks = [];
      chips(20, '#6b5336');
      drop(boss.x, boss.y + 14, REX.coins);
      play.on('bossBeaten');
    } else if (before > REX.hits / 2 && open()) { go('rage'); boss.shake = 1.2; rain(4); play.on('bossCharge'); }
    else if (boss.taken >= REX.each) { go('shake'); play.on('bossRing'); }
  }

  // ---------- Drawing ----------
  const LINE = '#2b2230';
  const box = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  const oval = (x, y, rx, ry) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); };
  const crossed = (p) => boss.lane && ['roar', 'charge'].includes(boss.mode) && p.wet >= 1 && laneHits(p);
  function laneHits(p) {
    const l = boss.lane;
    for (let run = 0; run <= l.long; run += 4) if (Math.abs(p.x - l.x - l.dx * run) < SINKS.x && Math.abs(p.y - l.y - l.dy * run) < SINKS.y) return true;
    return false;
  }

  // Wet mud is dark and bubbling. A pool it is about to run into has a gold edge.
  function drawPools() {
    for (const p of pools) {
      const wet = p.wet >= 1;
      const gold = crossed(p);
      ctx.fillStyle = gold ? '#e0a21c' : wet ? '#4f3a26' : '#a5865a'; oval(p.x, p.y, POOL.x + 2, POOL.y + 2); ctx.fill();
      ctx.fillStyle = '#b5956a'; oval(p.x, p.y, POOL.x, POOL.y); ctx.fill();
      const k = wet ? 1 : p.wet * 0.85;
      if (k > 0.05) { ctx.fillStyle = '#7a5c3a'; oval(p.x, p.y, POOL.x * k, POOL.y * k); ctx.fill(); ctx.fillStyle = '#8f6f49'; oval(p.x - 3 * k, p.y - 3 * k, POOL.x * 0.7 * k, POOL.y * 0.55 * k); ctx.fill(); }
      if (!wet) { for (const [x, y, w, h] of [[-14, -3, 8, 1], [-7, -3, 1, 6], [-6, 3, 9, 1], [3, -5, 1, 8], [4, -5, 9, 1], [8, 4, 7, 1]]) box('#96774c', p.x + x, p.y + y, w, h); continue; }
      for (let i = 0; i < 4; i++) {
        const t = calm ? 0.5 : (boss.clock * 0.6 + i * 0.27 + p.x * 0.01) % 1;
        const bx = Math.round(p.x + [-13, 9, -2, 15][i]); const by = Math.round(p.y + [2, 6, -7, -3][i]);
        const r = Math.round(1 + t * 2);
        ctx.fillStyle = '#4f3a26'; oval(bx, by, r + 1, r); ctx.fill(); box('#c9a679', bx - 1, by - r + 1, 2, 1);
      }
    }
  }

  function drawLane() {
    const l = boss.lane;
    const k = clamp(boss.t / warn(), 0, 1);
    ctx.save();
    ctx.beginPath(); ctx.rect(16, TOP, W * 16 - 32, END - TOP); ctx.clip();
    ctx.translate(l.x, l.y); ctx.rotate(Math.atan2(l.dy, l.dx));
    ctx.fillStyle = `rgba(255, 86, 56, ${0.22 + 0.24 * k})`; ctx.strokeStyle = `rgba(214, 40, 24, ${0.5 + 0.4 * k})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, WIDE, Math.PI / 2, -Math.PI / 2); ctx.arc(l.long, 0, WIDE, -Math.PI / 2, Math.PI / 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = `rgba(214, 40, 24, ${0.4 + 0.4 * k})`;
    for (let x = 14 + (calm ? 0 : (boss.clock * 40) % 24); x < l.long + 8; x += 24) { ctx.beginPath(); ctx.moveTo(x, -9); ctx.lineTo(x + 9, 0); ctx.lineTo(x, 9); ctx.lineTo(x + 4, 0); ctx.closePath(); ctx.fill(); }
    ctx.restore();
  }

  function drawTail() {
    const k = clamp(boss.t / tailWarn(), 0, 1);
    ctx.save();
    ctx.beginPath(); ctx.rect(16, TOP, W * 16 - 32, END - TOP); ctx.clip();
    if (boss.mode === 'coil') {
      ctx.fillStyle = `rgba(255, 86, 56, ${0.24 + 0.24 * k})`; oval(boss.x, middle(), TAIL.x, TAIL.y); ctx.fill();
      ctx.strokeStyle = `rgba(214, 40, 24, ${0.5 + 0.4 * k})`; ctx.lineWidth = 2; ctx.stroke();
      oval(boss.x, middle(), TAIL.x * k, TAIL.y * k); ctx.stroke();
    } else if (boss.t < 0.35) { // the swish
      const a = (boss.t / 0.35) * Math.PI * 2;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(boss.x, middle(), TAIL.x - 5, TAIL.y - 5, 0, a - 1.6, a); ctx.stroke();
    }
    ctx.restore();
  }

  // Where a rock will land, and the rock on its way down.
  function drawSpot(s) {
    if (s.t < 0) return;
    const k = clamp(s.t, 0, 1);
    ctx.fillStyle = `rgba(255, 86, 56, ${0.25 + 0.3 * k})`; oval(s.x, s.y, 11, 8); ctx.fill();
    ctx.strokeStyle = `rgba(214, 40, 24, ${0.5 + 0.4 * k})`; ctx.lineWidth = 1.5; ctx.stroke();
  }
  function drawRock(s) {
    const left = 1.05 - s.t;
    if (left > 0.35) return;
    const { image, w, h } = picture('din_rock');
    ctx.drawImage(image, Math.round(s.x - w / 2), Math.round(s.y - h + 3 - (left / 0.35) * 110), w, h);
  }

  function draw() {
    const m = boss.mode;
    const { image, w, h } = picture(['stuck', 'gone'].includes(m) ? 'din_rex_dizzy' : 'din_rex');
    const deep = boss.pool ? (m === 'shake' ? 15 * (1 - clamp(boss.t / 0.7, 0, 1)) : 15) : 0; // how far it has sunk
    const rattle = !calm && (boss.shake > 0 || m === 'shake') ? Math.round(Math.sin(boss.clock * 55) * 2) : 0;
    const walking = m === 'walk' || m === 'charge';
    const step = walking && !calm ? Math.sin(boss.clock * (m === 'charge' ? 20 : 10)) : 0;
    const back = m === 'roar' ? clamp(boss.t / 0.3, 0, 1) : 0; // leaning back to roar
    const spin = m === 'sweep' && boss.t < 0.35 && !calm ? Math.cos((boss.t / 0.35) * Math.PI * 2) : 1;
    const breath = calm ? 0 : Math.sin(boss.clock * 2.5) * 0.015;
    if (!deep) { ctx.fillStyle = 'rgba(50, 36, 30, 0.28)'; oval(boss.x, boss.y, 30, 6); ctx.fill(); }
    ctx.save();
    if (walker.y < boss.y - 10 && walker.y > boss.y - h && Math.abs(walker.x - boss.x) < w / 2 + 2) ctx.globalAlpha = 0.5; // seen through while the child is behind it
    if (deep) { ctx.beginPath(); ctx.rect(0, 0, W * 16, Math.round(boss.y) + 1); ctx.clip(); }
    ctx.translate(Math.round(boss.x) + rattle, Math.round(boss.y + 2 + deep - Math.abs(step) * 3));
    ctx.scale((boss.left ? -1 : 1) * (Math.abs(spin) < 0.15 ? 0.15 : spin), 1 + breath);
    ctx.rotate(step * 0.04 - back * 0.13 + (m === 'charge' ? 0.08 : 0) + (m === 'stuck' ? Math.sin(boss.clock * 5) * (calm ? 0.02 : 0.05) : 0));
    if (boss.flash > 0) ctx.filter = 'brightness(1.6)';
    ctx.drawImage(image, -w / 2, -h, w, h);
    ctx.filter = 'none';
    ctx.restore();
    if (deep) { // the mud in front of its legs
      ctx.fillStyle = '#4f3a26'; oval(boss.x, boss.y - 1, 25, 6); ctx.fill();
      ctx.fillStyle = '#7a5c3a'; oval(boss.x, boss.y, 23, 5); ctx.fill();
      box('#c9a679', Math.round(boss.x) - 14, Math.round(boss.y) - 2, 9, 1); box('#c9a679', Math.round(boss.x) + 4, Math.round(boss.y) + 1, 6, 1);
    }
    const top = Math.max(22, Math.round(boss.y - h + deep));
    const nose = boss.x + (boss.left ? -24 : 24);
    if (m === 'roar' && boss.t > 0.15) lines(nose + (boss.left ? -20 : 20), top + 16);
    if (m === 'gone') butterfly(nose, top - 4);
    if (soft()) {
      for (let i = 0; i < 3; i++) { const a = (calm ? 0 : boss.clock * 4) + (i * Math.PI * 2) / 3; star(nose - (boss.left ? -6 : 6) + Math.cos(a) * 20, top + 1 + Math.sin(a) * 5); }
      const ax = Math.round(boss.x - (boss.left ? -12 : 12));
      const ay = Math.max(20, top - 4) + (calm ? 0 : Math.round(Math.sin(boss.clock * 8) * 2));
      for (let r = 0; r < 5; r++) box(LINE, ax - 6 + r, ay + r - 1, 13 - r * 2, 3);
      for (let r = 0; r < 5; r++) box('#ffd84a', ax - 5 + r, ay + r, 11 - r * 2, 1);
    }
  }
  function star(px, py) {
    const x = Math.round(px); const y = Math.round(py);
    box(LINE, x - 3, y - 1, 7, 3); box(LINE, x - 1, y - 3, 3, 7); box('#ffd84a', x - 2, y, 5, 1); box('#ffd84a', x, y - 2, 1, 5); box('#fff3b0', x, y, 1, 1);
  }
  // The roar coming out.
  function lines(px, y) {
    const way = boss.left ? -1 : 1;
    const x = Math.round(px) + (calm ? 0 : Math.round(Math.sin(boss.clock * 30)) * way);
    for (const [dy, tilt] of [[-7, -1], [0, 0], [7, 1]]) for (let i = 0; i < 7; i++) { box(LINE, x + way * i - 1, y + dy + Math.round((tilt * i) / 2) - 1, 3, 3); }
    for (const [dy, tilt] of [[-7, -1], [0, 0], [7, 1]]) for (let i = 0; i < 7; i++) box('#ffffff', x + way * i, y + dy + Math.round((tilt * i) / 2), 1, 1);
  }
  // Beaten: a butterfly lands on its nose, and it forgets to be cross.
  function butterfly(px, py) {
    const k = clamp(1 - (boss.t - 0.3) / 1.4, 0, 1);
    const x = Math.round(px + Math.sin(boss.clock * 3) * 14 * k); const y = Math.round(Math.max(14, py - 24 * k + Math.sin(boss.clock * 5) * 3 * k));
    const wing = calm || Math.sin(boss.clock * (k ? 24 : 5)) > 0 ? 4 : 2;
    for (const s of [-1, 1]) for (const [c, e] of [[LINE, 1], ['', 0]]) { const wide = (n) => [s > 0 ? x + 1 : x - n - e, n + e]; const [a, aw] = wide(wing + 1); const [b, bw] = wide(wing - 1); box(c || '#4aa8e0', a, y - 5 - e, aw, 4 + e * 2); box(c || '#ffd84a', b, y + 1 - e, bw, 2 + e * 2); }
    box(LINE, x, y - 4, 1, 8); box(LINE, x - 1, y - 6, 1, 2); box(LINE, x + 1, y - 6, 1, 2);
  }

  function items() {
    const out = [{ y: -5, draw: drawPools }, { y: boss.y - 4, draw }];
    if (state.hp > 0 && boss.mode === 'roar') out.push({ y: -3, draw: drawLane });
    if (state.hp > 0 && ['coil', 'sweep'].includes(boss.mode)) out.push({ y: -3, draw: drawTail });
    for (const s of boss.rocks) out.push({ y: -2, draw: () => drawSpot(s) }, { y: 901, draw: () => drawRock(s) });
    return out;
  }
  function drawOver() {
    for (const s of boss.bits) box(s.c, Math.round(s.x), Math.round(s.y - s.z), 2, 2);
  }

  // For the combat button's aim: the way to it and how near it is, or null.
  function aim(reach) {
    if (state.hp <= 0) return null;
    const dx = Math.max(boss.x - HALF - walker.x, 0, walker.x - boss.x - HALF);
    const dy = Math.max(boss.y - DEEP - walker.y, 0, walker.y - boss.y);
    const d = Math.hypot(dx, dy);
    return d <= reach ? { a: Math.atan2(boss.y - 14 - walker.y, boss.x - walker.x), d } : null;
  }

  // For the checks in tools/time-machine-checks. lure: where to stand so that it charges through wet mud.
  function lure() {
    let best = null;
    for (const p of pools) {
      if (p.wet < 1) continue;
      const d = Math.hypot(p.x - boss.x, p.y - middle()) || 1;
      const x = clamp(p.x + ((p.x - boss.x) / d) * 34, 26, RIGHT - 10);
      const y = clamp(p.y + ((p.y - middle()) / d) * 30, TOP + 10, END - 12);
      const cost = Math.hypot(x - walker.x, y - walker.y) + (Math.hypot(x - boss.x, y - middle()) < 60 ? 60 : 0);
      if (!best || cost < best.cost) best = { x, y, cost };
    }
    return best;
  }
  function track() {
    if (boss.mode === 'coil') return [[boss.x - TAIL.x, middle() - TAIL.y, TAIL.x * 2, TAIL.y * 2]];
    if (!['roar', 'charge'].includes(boss.mode)) return [];
    const l = boss.lane; const out = [];
    for (let run = l.run; run < l.long + 19; run += 20) { const r = Math.min(run, l.long); out.push([l.x + l.dx * r - WIDE, l.y + l.dy * r - WIDE, WIDE * 2, WIDE * 2]); }
    return out;
  }
  return { update, hit, items, drawOver, aim, debug: () => ({ x: boss.x, y: boss.y, mode: boss.mode, hp: state.hp, t: boss.t, soft: soft(), open: open(), track: track(), coal: boss.rocks.map((s) => ({ x: s.x, y: s.y })), lure: lure() }) };
}
