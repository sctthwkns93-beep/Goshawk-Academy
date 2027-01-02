// The Wooden Horse, the Ancient Greek boss of the Time Machine (project doc app/time-dig-levels.md, "ANCIENT
// GREECE"): the great horse of Troy on its wheels. It can only roll straight along or straight up and down,
// so it comes in two straight runs: first to line itself up with the child, then right through to the far
// wall. Its track is painted on the floor first, corner and all: get off it! After two tracks a wheel comes
// loose and it cannot move: then it can be hit, up to three times, until the wheel is back on.
// Halfway the soldiers hidden inside pop up: it is quicker, and they
// throw pots, with a shadow where each will land. At the end it falls to bits and they all run away.
// It aims right up to the walls, so there is always somewhere to get away to but never somewhere to hide
// (Scott, 28 Dec 2026). The same shape as createBoss in dig-boss.js, which dig-play.js can swap it for.
export const HORSE = { hits: 12, each: 3, coins: 21 };

const HALF = 26; // half its width that hurts or can be hit, in pixels
const DEEP = 24; // and how far up from its wheels
const FLIGHT = 1.1; // seconds a pot is in the air
const STUCK = 3.2; // seconds the wheel is off

export function createHorse({ ctx, W, H, walker, fits, picture, calm, play, puff, drop, hurt, state }) {
  const LOW = { x: 16 + HALF, y: 48 + DEEP }; // how far it can go each way
  const HIGH = { x: W * 16 - 16 - HALF, y: H * 16 - 17 };
  const open = () => state.hp <= HORSE.hits / 2; // the soldiers are out
  const boss = { x: (W * 16) / 2, y: 112, mode: 'wake', t: 0, flash: 0, shake: 0, taken: 0, clock: 0, runs: 0, left: false, legs: [], leg: 0, speed: 0, up: open() ? 1 : 0, pots: [], runners: [], bits: [] };
  const go = (mode) => { boss.mode = mode; boss.t = 0; };
  const soft = () => boss.mode === 'stuck'; // it can be hit
  const clamp = (v, low, high) => Math.max(low, Math.min(high, v));
  const near = (x, y, room) => Math.abs(x - boss.x) < HALF + room && y > boss.y - DEEP - room && y < boss.y + room;
  const warn = () => (open() ? 0.88 : 1.02); // how long the track shows before it sets off

  // Two straight runs: in line with the child, then through them to the far wall.
  function plan() {
    const x = clamp(walker.x, LOW.x, HIGH.x);
    const y = clamp(walker.y + 14, LOW.y, HIGH.y);
    const across = Math.random() < 0.5; // which way the long run goes
    const mid = across ? { x: boss.x, y } : { x, y: boss.y };
    const far = (at, want, low, high) => (Math.abs(want - at) > 12 ? want > at : high - at > at - low) ? high : low;
    const end = across ? { x: far(boss.x, x, LOW.x, HIGH.x), y } : { x, y: far(boss.y, y, LOW.y, HIGH.y) };
    boss.legs = [mid, end].map((to, i, all) => ({ from: i ? all[0] : { x: boss.x, y: boss.y }, to }));
    boss.leg = 0;
    boss.speed = 0;
    go('aim');
    play.on('bossWarn');
  }
  // The floor each run covers: [x, y, width, height].
  const swath = ({ from, to }) => {
    const x = Math.min(from.x, to.x) - HALF; const y = Math.min(from.y, to.y) - DEEP;
    return [x, y, Math.abs(from.x - to.x) + HALF * 2, Math.abs(from.y - to.y) + DEEP];
  };

  function roll(dt) {
    const { to } = boss.legs[boss.leg];
    boss.speed = Math.min(open() ? 168 : 142, boss.speed + 420 * dt);
    const dx = to.x - boss.x;
    const dy = to.y - boss.y;
    const d = Math.hypot(dx, dy);
    if (Math.abs(dx) > 4) boss.left = dx < 0;
    if (d > boss.speed * dt) { boss.x += (dx / d) * boss.speed * dt; boss.y += (dy / d) * boss.speed * dt; return; }
    boss.x = to.x;
    boss.y = to.y;
    boss.leg += 1;
    if (boss.leg < boss.legs.length) { boss.speed *= 0.4; puff(boss.x, boss.y - 2, 3); return; }
    // At the wall.
    boss.shake = 0.3;
    puff(boss.x, boss.y - 6, 6);
    play.on('bossCrash');
    boss.runs += 1;
    if (boss.runs >= 2) { boss.runs = 0; boss.taken = 0; go('stuck'); } else go('turn');
  }

  function throwAt(x, y) {
    boss.pots.push({ x0: boss.x, y0: boss.y - 50, x: clamp(x, 24, W * 16 - 24), y: clamp(y, 56, H * 16 - 20), t: 0 });
    play.on('bossThrow');
  }

  function update(dt, free) {
    boss.t += dt;
    boss.clock += dt;
    boss.flash = Math.max(0, boss.flash - dt);
    boss.shake = Math.max(0, boss.shake - dt);
    boss.up = clamp(boss.up + (open() ? 3 : -3) * dt, 0, 1);
    if (state.hp > 0) {
      if (boss.mode === 'wake' && boss.t > 1.6) plan();
      else if (boss.mode === 'turn' && boss.t > 0.45) { if (open()) throwAt(walker.x, walker.y + 6); plan(); }
      else if (boss.mode === 'aim' && boss.t > warn()) { go('roll'); play.on('bossCharge'); if (open()) throwAt(walker.x, walker.y + 6); }
      else if (boss.mode === 'roll') roll(dt);
      else if (soft() && boss.t > STUCK) go('mend');
      else if (boss.mode === 'mend' && boss.t > 1) plan();
      else if (boss.mode === 'burst' && boss.t > 1.7) plan();
      // Only rolling into the child hurts.
      if (free && boss.mode === 'roll' && near(walker.x, walker.y + 4, -3)) hurt();
      // Never left standing inside it: slid out to the nearer side, or up or down from a corner.
      if (near(walker.x, walker.y + 4, 0)) {
        const step = 90 * dt;
        const x = walker.x + (walker.x < boss.x ? -step : step);
        const y = walker.y + (walker.y + 4 < boss.y - DEEP / 2 ? -step : step);
        if (fits(x, walker.y)) walker.x = x; else if (fits(walker.x, y)) walker.y = y;
      }
    }
    for (const p of boss.pots) {
      const before = p.t;
      p.t += dt;
      if (before >= FLIGHT || p.t < FLIGHT) continue;
      puff(p.x, p.y - 1, 5);
      play.on('bossLand');
      if (free && state.hp > 0 && Math.hypot(walker.x - p.x, walker.y + 6 - p.y) < 12) hurt();
    }
    boss.pots = boss.pots.filter((p) => p.t < FLIGHT + 0.7);
    for (const r of boss.runners) { r.t += dt; if (r.t > r.wait) { r.x += r.vx * dt; r.y += r.vy * dt; } }
    boss.runners = boss.runners.filter((r) => r.t < 2.1);
    for (const b of boss.bits) {
      b.t += dt; b.x = clamp(b.x + b.vx * dt, 22, W * 16 - 22); b.y += b.vy * dt; b.z += b.vz * dt; b.vz -= 300 * dt; b.a += b.spin * dt;
      if (b.z < 0) { b.z = 0; b.vz *= -0.4; b.vx *= 0.5; b.vy *= 0.5; b.spin *= 0.5; }
    }
    boss.bits = boss.bits.filter((b) => b.t < 1.5);
  }

  // A plank or wheel flying off.
  function fling(way) {
    boss.bits.push({ x: boss.x + way * 20, y: boss.y - 8, z: 12, vx: way * (45 + Math.random() * 55), vy: (Math.random() - 0.5) * 36, vz: 110 + Math.random() * 60, a: 0, spin: way * (5 + Math.random() * 6), t: 0, wheel: Math.random() < 0.3 });
  }

  // Swung at. It only feels it while its wheel is off.
  function hit(power) {
    if (state.hp <= 0) return;
    if (!soft()) { play.on('bossClang'); return; }
    const before = state.hp;
    state.hp = Math.max(0, state.hp - power);
    boss.taken += 1;
    boss.flash = 0.16;
    boss.shake = 0.25;
    const way = walker.x < boss.x ? -1 : 1;
    puff(boss.x + way * 20, boss.y - 18, 4);
    fling(way);
    play.on('bossHit', state.hp);
    if (state.hp <= 0) {
      go('gone');
      boss.pots = [];
      for (let i = 0; i < 9; i++) { fling(i % 2 ? 1 : -1); puff(boss.x + (Math.random() - 0.5) * 60, boss.y - Math.random() * 50, 5); }
      boss.runners = [-1, 0, 1].map((n) => ({ x: boss.x + n * 16, y: boss.y, vx: n * 90 || 30, vy: n ? 14 : -60, wait: 0.25 + Math.abs(n) * 0.15, t: 0 }));
      drop(boss.x, boss.y - 10, HORSE.coins);
      play.on('bossBeaten');
    } else if (before > HORSE.hits / 2 && open()) { go('burst'); boss.shake = 0.8; puff(boss.x, boss.y - 50, 12); play.on('bossCrash'); }
    else if (boss.taken >= HORSE.each) go('mend');
  }

  // ---------- Drawing ----------
  const LINE = '#2b2230';
  const box = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };

  // A soldier, in a bronze helmet with a red crest. y: the bottom of what shows. legs: running.
  function soldier(x, y, legs, beat = 0) {
    const t = legs ? y - 7 : y;
    if (legs) { const s = Math.sin(beat) > 0 ? 2 : 0; box(LINE, x - 5, t - 3, 10, 7); box('#b13a2f', x - 4, t - 3, 8, 6); box(LINE, x - 4, t + 3, 3, 4 - s); box(LINE, x + 1, t + 3, 3, 2 + s); }
    box(LINE, x - 6, t - 13, 12, 12); box('#d39a3c', x - 5, t - 12, 10, 10); box('#f3cb72', x - 5, t - 12, 10, 2);
    box('#f0c09a', x - 3, t - 8, 6, 5); box(LINE, x - 3, t - 8, 2, 2); box(LINE, x + 1, t - 8, 2, 2); box('#d39a3c', x - 1, t - 9, 2, 4);
    box(LINE, x - 4, t - 17, 8, 5); box('#d2402f', x - 3, t - 16, 6, 3); box('#f07a5f', x - 3, t - 16, 6, 1);
  }
  function wheel(x, y, r, turn) {
    ctx.fillStyle = LINE; ctx.beginPath(); ctx.arc(x, y, r + 1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#b88a58'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#6b4326'; ctx.lineWidth = 1.5;
    for (let i = 0; i < 3; i++) { const a = turn + (i * Math.PI) / 3; ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r); ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); ctx.stroke(); }
    box(LINE, x - 1.5, y - 1.5, 3, 3);
  }

  // The track on the floor, with arrows running along it.
  function drawTrack() {
    const rolling = boss.mode === 'roll';
    const k = rolling ? 1 : clamp(boss.t / warn(), 0, 1);
    ctx.save();
    ctx.beginPath(); ctx.rect(16, 48, W * 16 - 32, H * 16 - 64); ctx.clip();
    const parts = boss.legs.map(swath);
    ctx.fillStyle = `rgba(255, 96, 66, ${0.2 + 0.16 * k})`;
    ctx.beginPath(); for (const p of parts) ctx.rect(...p); ctx.fill(); // one shape, so the corner is no darker
    boss.legs.forEach(({ from, to }, i) => {
      const long = Math.hypot(to.x - from.x, to.y - from.y);
      if (long < 8) return;
      const a = Math.atan2(to.y - from.y, to.x - from.x);
      ctx.strokeStyle = 'rgba(255, 244, 214, 0.9)'; ctx.lineWidth = 3;
      for (let d = (calm ? 10 : (boss.clock * 50) % 22); d < long; d += 22) {
        if (i < boss.leg) break;
        ctx.save(); ctx.translate(from.x + Math.cos(a) * d, from.y - DEEP / 2 + Math.sin(a) * d); ctx.rotate(a);
        ctx.beginPath(); ctx.moveTo(-3, -6); ctx.lineTo(3, 0); ctx.lineTo(-3, 6); ctx.stroke(); ctx.restore();
      }
    });
    ctx.restore();
  }

  function draw() {
    const { image, w, h } = picture('grk_horse');
    const rolling = boss.mode === 'roll';
    const rattle = !calm && (boss.shake > 0 || boss.mode === 'aim') ? Math.round(Math.sin(boss.clock * 65) * 1.4) : 0;
    const bob = calm || !rolling ? 0 : Math.round(Math.abs(Math.sin(boss.clock * 15)) * 2);
    const tip = soft() ? Math.min(1, boss.t * 5) : boss.mode === 'mend' ? Math.max(0, 1 - boss.t * 1.4) : 0; // leaning on its missing wheel
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)'; ctx.beginPath(); ctx.ellipse(boss.x, boss.y - 2, w * 0.46, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    // Seen through while the child is behind it, so they never lose themselves.
    if (walker.y < boss.y - DEEP + 4 && walker.y > boss.y - h - 4 && Math.abs(walker.x - boss.x) < w / 2) ctx.globalAlpha = 0.55;
    ctx.translate(Math.round(boss.x) + rattle, Math.round(boss.y) - bob);
    ctx.rotate(tip * 0.13);
    ctx.scale(boss.left ? -1 : 1, 1);
    if (boss.flash > 0) ctx.filter = 'brightness(1.8)';
    ctx.drawImage(image, -w / 2, -h, w, h);
    ctx.filter = 'none';
    if (boss.up > 0) { // the soldiers, looking out over a shutter in its side
      ctx.save(); ctx.beginPath(); ctx.rect(-26, -h, 52, h - 24); ctx.clip();
      for (const n of [-1, 0, 1]) soldier(n * 15, -24 + Math.round((1 - boss.up) * 18 + (calm ? 0 : Math.sin(boss.clock * 7 + n * 2))), false);
      ctx.restore();
      box(LINE, -25, -25, 50, 7); box('#8d5c35', -24, -24, 48, 5); box('#b88a58', -24, -24, 48, 1);
    }
    ctx.restore();
    if (tip > 0) wheel(Math.round(boss.x + (boss.left ? -1 : 1) * (26 + tip * 8)), Math.round(boss.y - 5), 7, tip * 4);
    if (soft()) {
      const ax = Math.round(boss.x);
      const ay = Math.max(16, Math.round(boss.y - h - 12)) + (calm ? 0 : Math.round(Math.sin(boss.clock * 8) * 2));
      for (let r = 0; r < 5; r++) box(LINE, ax - 6 + r, ay + r - 1, 13 - r * 2, 3);
      for (let r = 0; r < 5; r++) box('#ffd84a', ax - 5 + r, ay + r, 11 - r * 2, 1);
    }
  }

  function pot(x, y, a) {
    ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(a);
    box(LINE, -5, -5, 10, 10); box(LINE, -3, -7, 6, 3); box('#c8642f', -4, -4, 8, 8); box('#e78d55', -4, -4, 2, 6); box('#c8642f', -2, -6, 4, 2); box(LINE, -4, 0, 8, 1);
    ctx.restore();
  }

  function items() {
    const out = [];
    if (state.hp > 0 && ['aim', 'roll'].includes(boss.mode)) out.push({ y: -3, draw: drawTrack });
    if (state.hp > 0) out.push({ y: boss.y - 4, draw });
    for (const r of boss.runners) out.push({ y: r.y, draw: () => { ctx.globalAlpha = Math.min(1, (2.1 - r.t) * 3); soldier(Math.round(r.x), Math.round(r.y), true, r.t * 18); ctx.globalAlpha = 1; } });
    for (const p of boss.pots) {
      const k = p.t / FLIGHT;
      // In bits on the floor, or still in the air with a shadow where it will land.
      if (k >= 1) { out.push({ y: 0, draw: () => { for (const [dx, dy] of [[-5, 0], [0, -2], [4, 1]]) { box(LINE, p.x + dx - 1, p.y + dy - 1, 5, 4); box('#c8642f', p.x + dx, p.y + dy, 3, 2); } } }); continue; }
      out.push({ y: 0, draw: () => { ctx.fillStyle = `rgba(40, 10, 10, ${0.2 + k * 0.35})`; ctx.beginPath(); ctx.ellipse(p.x, p.y, 6 + k * 6, 3 + k * 2.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#ff6b4a'; ctx.lineWidth = 1; ctx.stroke(); } });
    }
    return out;
  }
  function drawOver() {
    for (const p of boss.pots) {
      const k = p.t / FLIGHT;
      if (k < 1) pot(p.x0 + (p.x - p.x0) * k, p.y0 + (p.y - p.y0) * k - Math.sin(Math.PI * k) * 44, calm ? 0 : p.t * 7);
    }
    for (const b of boss.bits) {
      ctx.save(); ctx.globalAlpha = Math.min(1, (1.5 - b.t) * 3); ctx.translate(Math.round(b.x), Math.round(b.y - b.z));
      if (!calm) ctx.rotate(b.a);
      if (b.wheel) wheel(0, 0, 6, 0); else { box(LINE, -8, -3, 16, 6); box('#8d5c35', -7, -2, 14, 4); box('#b88a58', -7, -2, 14, 1); }
      ctx.restore();
    }
  }

  // For the combat button's aim: the way to it and how near it is, or null.
  function aim(reach) {
    if (state.hp <= 0) return null;
    const dx = Math.max(boss.x - HALF - walker.x, 0, walker.x - boss.x - HALF);
    const dy = Math.max(boss.y - DEEP - walker.y, 0, walker.y - boss.y);
    const d = Math.hypot(dx, dy);
    return d <= reach ? { a: Math.atan2(boss.y - 14 - walker.y, boss.x - walker.x), d } : null;
  }
  return { update, hit, items, drawOver, aim, debug: () => ({ x: boss.x, y: boss.y, mode: boss.mode, hp: state.hp, t: boss.t, soft: soft(), open: open(), track: ['aim', 'roll'].includes(boss.mode) ? boss.legs.slice(boss.leg).map(swath) : [], coal: boss.pots.filter((p) => p.t < FLIGHT).map((p) => ({ x: p.x, y: p.y, t: p.t / FLIGHT })) }) };
}
