// The Woolly Cave Bear, the Ice Age boss of the Time Machine (project doc app/time-dig-ice-age.md). Woken from its
// winter sleep, it plods after the child. Four great icicles hang from the roof, each over a blue ring on the floor.
// When the bear is near enough it rears up: a red circle shows where it will stamp. If it stamps on a blue ring,
// the icicle drops on its head and it sits down dizzy: then it can be hit, up to three times. If not, the
// stamp shakes small icicles loose, and a red spot shows where each will land. So: stand on the far side of a ring
// and let it come. Halfway it is wide awake: it is quicker, and more small icicles fall.
// At the end it goes back to sleep. An icicle that has dropped slowly grows again.
// It comes after the child wherever they stand, so there is nowhere to hide (Scott, 28 Dec 2026). The same shape as
// createBoss in dig-boss.js, which dig-play.js can swap it for.
export const BEAR = { hits: 12, each: 3, coins: 25 };

const HALF = 24; // half its width, in pixels
const DEEP = 20; // and how far back it goes from its paws
const STAMP = { x: 47, y: 37 }; // how far a stamp goes
const DAZED = 3.3; // seconds
const RING = { x: 25, y: 19 }; // how near the middle of a ring it must be
const SPOTS = [[58, 98], [166, 98], [58, 180], [166, 180]]; // under the icicles
const FALL = 46; // how high they hang

export function createBear({ ctx, W, H, walker, fits, picture, calm, play, puff, drop, hurt, state }) {
  const RIGHT = W * 16 - 16;
  const END = H * 16 - 16;
  const TOP = 48;
  const open = () => state.hp <= BEAR.hits / 2; // wide awake
  const boss = { x: W * 8, y: 104, mode: 'wake', t: 0, flash: 0, shake: 0, taken: 0, clock: 0, left: false, bits: [], shards: [], under: null };
  const icicles = SPOTS.map(([x, y]) => ({ x, y, grown: 1, fall: null })); // grown: 0 to 1. fall: how far it has dropped
  const go = (mode) => { boss.mode = mode; boss.t = 0; };
  const soft = () => boss.mode === 'dazed'; // it can be hit
  const clamp = (v, low, high) => Math.max(low, Math.min(high, v));
  const warn = () => (open() ? 0.9 : 1); // how long a danger shows before it comes
  const middle = () => boss.y - 10;
  const away = () => Math.hypot(walker.x - boss.x, walker.y + 4 - middle());
  const stamped = (x, y) => ((x - boss.x) / STAMP.x) ** 2 + ((y - middle()) / STAMP.y) ** 2 < 1;
  const inside = (x, y, room) => Math.abs(x - boss.x) < HALF + room && y > boss.y - DEEP - room && y < boss.y + 2 + room;
  // The ready icicle it is standing under, if any.
  const over = () => icicles.find((i) => i.grown >= 1 && i.fall === null && Math.abs(i.x - boss.x) < RING.x && Math.abs(i.y - middle()) < RING.y);

  function walk(dt) {
    const dx = walker.x - boss.x;
    const dy = walker.y + 4 - middle();
    const d = Math.hypot(dx, dy) || 1;
    if (Math.abs(dx) > 4) boss.left = dx < 0;
    const near = over();
    // Under an icicle it is easily cross: it rears from further off.
    if (boss.t > 0.35 && (d < 44 || (near && d < 92) || boss.t > 5)) { go('rear'); play.on('bossWarn'); return; }
    const step = (open() ? 46 : 38) * dt;
    boss.x = clamp(boss.x + (dx / d) * step, 16 + HALF, RIGHT - HALF);
    boss.y = clamp(boss.y + (dy / d) * step, TOP + 30, END - 3);
  }

  function stamp(free) {
    if (free && stamped(walker.x, walker.y + 4)) hurt();
    boss.shake = 0.4;
    chips(12);
    puff(boss.x - 20, boss.y, 3);
    puff(boss.x + 20, boss.y, 3);
    play.on('bossLand');
    boss.under = over() || null;
    if (boss.under) { boss.under.fall = 0; go('caught'); return; }
    rain();
    go('rest');
  }

  // Small icicles shaken loose: one close to the child, the rest anywhere.
  function rain() {
    const count = open() ? 5 : 3;
    for (let i = 0; i < count; i++) {
      const x = i ? 26 + Math.random() * (RIGHT - 36) : walker.x + (Math.random() - 0.5) * 16;
      const y = i ? TOP + 14 + Math.random() * (END - TOP - 22) : walker.y + 6;
      boss.shards.push({ x: clamp(x, 24, RIGHT - 8), y: clamp(y, TOP + 10, END - 6), t: -i * 0.07, done: false });
    }
  }

  function update(dt, free) {
    boss.t += dt;
    boss.clock += dt;
    boss.flash = Math.max(0, boss.flash - dt);
    boss.shake = Math.max(0, boss.shake - dt);
    if (state.hp > 0) {
      if (boss.mode === 'wake' && boss.t > 1.6) go('walk');
      else if (boss.mode === 'walk') walk(dt);
      else if (boss.mode === 'rear' && boss.t > warn()) { go('stamp'); stamp(free); }
      else if (boss.mode === 'caught' && boss.under.fall >= 1) {
        Object.assign(boss.under, { grown: 0, fall: null });
        boss.taken = 0;
        boss.shake = 0.5;
        for (let i = 0; i < 16; i++) boss.bits.push({ x: boss.x + (Math.random() - 0.5) * 20, y: boss.y, z: 46, vx: (Math.random() - 0.5) * 110, vz: 30 + Math.random() * 50, t: 0, ice: true });
        go('dazed');
        play.on('bossCrash');
      } else if (boss.mode === 'rest' && boss.t > (open() ? 0.9 : 1.1)) go('walk');
      else if (soft() && boss.t > DAZED) { go('shake'); play.on('bossRing'); }
      else if (boss.mode === 'shake' && boss.t > 0.7) go('walk');
      else if (boss.mode === 'roar' && boss.t > 1.5) go('walk');
      // Never left standing inside it: slid out to the nearer side, or down.
      if (inside(walker.x, walker.y + 4, 0)) {
        const step = 110 * dt;
        const x = walker.x + (walker.x < boss.x ? -step : step);
        if (walker.y + 4 > boss.y - 6 && fits(walker.x, walker.y + step)) walker.y += step;
        else if (fits(x, walker.y)) walker.x = x;
        else if (fits(walker.x, walker.y + step)) walker.y += step;
      }
    }
    for (const i of icicles) {
      if (i.fall !== null) i.fall = Math.min(1, i.fall + dt * 4.5);
      else if (i.grown < 1) i.grown = Math.min(1, i.grown + dt / 7);
    }
    for (const s of boss.shards) {
      s.t += dt;
      if (s.done || s.t < warn() + 0.1) continue;
      s.done = true;
      if (free && state.hp > 0 && Math.hypot(walker.x - s.x, walker.y + 5 - s.y) < 11) hurt();
      for (let i = 0; i < 4; i++) boss.bits.push({ x: s.x, y: s.y, z: 3, vx: (Math.random() - 0.5) * 70, vz: 40 + Math.random() * 40, t: 0, ice: true });
      if (s === boss.shards[0]) play.on('bossClang');
    }
    boss.shards = boss.shards.filter((s) => !s.done);
    for (const s of boss.bits) { s.t += dt; s.x += s.vx * dt; s.z += s.vz * dt; s.vz -= 260 * dt; }
    boss.bits = boss.bits.filter((s) => s.z > 0 && s.t < 1.2);
  }

  // Snow thrown up round its paws.
  function chips(n) {
    for (let i = 0; i < n && boss.bits.length < 60; i++) { const way = Math.random() * 2 - 1; boss.bits.push({ x: boss.x + way * HALF, y: boss.y + 2, z: 2, vx: way * 60, vz: 50 + Math.random() * 60, t: 0 }); }
  }

  // Swung at. It only feels it while it is dizzy.
  function hit(power) {
    if (state.hp <= 0) return;
    if (!soft()) { play.on('bossClang'); return; }
    const before = state.hp;
    state.hp = Math.max(0, state.hp - power);
    boss.taken += 1;
    boss.flash = 0.16;
    boss.shake = 0.25;
    puff(clamp(walker.x, boss.x - HALF, boss.x + HALF), boss.y - 18, 4);
    chips(5);
    play.on('bossHit', state.hp);
    if (state.hp <= 0) {
      go('gone');
      boss.shards = [];
      chips(20);
      drop(boss.x, boss.y + 12, BEAR.coins);
      play.on('bossBeaten');
    } else if (before > BEAR.hits / 2 && open()) { go('roar'); boss.shake = 1.2; rain(); play.on('bossCharge'); }
    else if (boss.taken >= BEAR.each) { go('shake'); play.on('bossRing'); }
  }

  // ---------- Drawing ----------
  const LINE = '#2b2230';
  const box = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  const oval = (x, y, rx, ry) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); };

  // The rings under the icicles. One the bear is standing on turns gold.
  function drawRings() {
    const lit = ['walk', 'rear'].includes(boss.mode) && over();
    for (const i of icicles) {
      if (i.fall !== null) continue;
      const ready = i.grown >= 1;
      ctx.fillStyle = lit === i ? 'rgba(255, 216, 74, 0.45)' : ready ? 'rgba(70, 150, 200, 0.32)' : 'rgba(70, 150, 200, 0.1)';
      oval(i.x, i.y, RING.x, RING.y); ctx.fill();
      ctx.strokeStyle = lit === i ? '#e0a21c' : '#2f7fae'; ctx.lineWidth = 2; ctx.globalAlpha = ready ? 1 : 0.35;
      oval(i.x, i.y, RING.x * (ready ? 1 : i.grown), RING.y * (ready ? 1 : i.grown)); ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  function drawIcicle(i) {
    const { image, w, h } = picture('ice_icicle');
    const k = i.grown < 0.15 ? 0 : i.grown;
    if (!k) return;
    const loose = !calm && (i === over() || (boss.shake > 0 && i.grown >= 1)) ? Math.round(Math.sin(boss.clock * 50) * 1.5) : 0;
    const y = i.y - FALL + (i.fall || 0) ** 2 * 16;
    ctx.globalAlpha = i.fall === null && Math.abs(walker.x - i.x) < 12 && walker.y > y - h && walker.y < y + 8 ? 0.5 : 1;
    ctx.drawImage(image, Math.round(i.x - (w * k) / 2) + loose, Math.round(y - h / 2), w * k, h * k);
    ctx.globalAlpha = 1;
  }

  function drawStamp() {
    const k = clamp(boss.t / warn(), 0, 1);
    ctx.save();
    ctx.beginPath(); ctx.rect(16, TOP, W * 16 - 32, END - TOP); ctx.clip();
    ctx.fillStyle = `rgba(255, 86, 56, ${0.24 + 0.24 * k})`; oval(boss.x, middle(), STAMP.x, STAMP.y); ctx.fill();
    ctx.strokeStyle = `rgba(214, 40, 24, ${0.5 + 0.4 * k})`; ctx.lineWidth = 2; ctx.stroke();
    oval(boss.x, middle(), STAMP.x * k, STAMP.y * k); ctx.stroke();
    ctx.restore();
  }

  // Where a small icicle will land, and the icicle itself on its way down.
  function drawSpot(s) {
    if (s.t < 0) return;
    const k = clamp(s.t / warn(), 0, 1);
    ctx.fillStyle = `rgba(255, 86, 56, ${0.25 + 0.3 * k})`; oval(s.x, s.y, 11, 8); ctx.fill();
    ctx.strokeStyle = `rgba(214, 40, 24, ${0.5 + 0.4 * k})`; ctx.lineWidth = 1.5; ctx.stroke();
  }
  function drawShard(s) {
    const left = warn() + 0.1 - s.t;
    if (left > 0.35) return;
    const { image, w, h } = picture('ice_shard');
    ctx.drawImage(image, Math.round(s.x - w / 2), Math.round(s.y - h - (left / 0.35) * 110), w, h);
  }

  function draw() {
    const dizzy = ['dazed', 'gone'].includes(boss.mode);
    const { image, w, h } = picture(dizzy ? 'ice_bear_dizzy' : 'ice_bear');
    const end = boss.mode === 'gone' ? clamp((boss.t - 0.4) / 0.8, 0, 1) : 0; // lying down to sleep
    const rattle = !calm && (boss.shake > 0 || boss.mode === 'shake') ? Math.round(Math.sin(boss.clock * 55) * 2) : 0;
    const up = boss.mode === 'rear' ? clamp(boss.t / 0.3, 0, 1) : 0;
    const step = boss.mode === 'walk' && !calm ? Math.sin(boss.clock * 9) : 0;
    const breath = calm ? 0 : Math.sin(boss.clock * 2.5) * 0.015;
    ctx.fillStyle = 'rgba(30, 40, 60, 0.28)'; oval(boss.x, boss.y, 32, 7); ctx.fill();
    ctx.save();
    if (walker.y < boss.y - 10 && walker.y > boss.y - h - up * 14 && Math.abs(walker.x - boss.x) < w / 2 + 4) ctx.globalAlpha = 0.5; // seen through while the child is behind it
    ctx.translate(Math.round(boss.x) + rattle, Math.round(boss.y + 2 - Math.abs(step) * 2));
    ctx.rotate(step * 0.045 + (boss.mode === 'dazed' ? Math.sin(boss.clock * 5) * (calm ? 0.03 : 0.08) : 0));
    ctx.scale((boss.left ? -1 : 1) * (1 - up * 0.07 + end * 0.12), 1 + up * 0.2 - end * 0.3 + breath);
    if (boss.flash > 0) ctx.filter = 'brightness(1.6)';
    ctx.drawImage(image, -w / 2, -h, w, h);
    ctx.filter = 'none';
    ctx.restore();
    const top = Math.max(22, Math.round(boss.y - h));
    if (boss.mode === 'gone') snore(boss.x + 18, top + 18);
    if (soft()) {
      for (let i = 0; i < 3; i++) { const a = (calm ? 0 : boss.clock * 4) + (i * Math.PI * 2) / 3; star(boss.x + Math.cos(a) * 26, top + 2 + Math.sin(a) * 5); }
      const ax = Math.round(boss.x);
      const ay = Math.max(20, top - 14) + (calm ? 0 : Math.round(Math.sin(boss.clock * 8) * 2));
      for (let r = 0; r < 5; r++) box(LINE, ax - 6 + r, ay + r - 1, 13 - r * 2, 3);
      for (let r = 0; r < 5; r++) box('#ffd84a', ax - 5 + r, ay + r, 11 - r * 2, 1);
    }
  }
  function star(px, py) {
    const x = Math.round(px); const y = Math.round(py);
    box(LINE, x - 3, y - 1, 7, 3); box(LINE, x - 1, y - 3, 3, 7); box('#ffd84a', x - 2, y, 5, 1); box('#ffd84a', x, y - 2, 1, 5); box('#fff3b0', x, y, 1, 1);
  }
  // Letter Zs floating up.
  function snore(x, y) {
    for (let i = 0; i < 3; i++) {
      const k = calm ? (i + 1) / 4 : (boss.clock * 0.5 + i / 3) % 1;
      const zx = Math.round(x + k * 22); const zy = Math.round(y - k * 26);
      ctx.globalAlpha = Math.min(1, (1 - k) * 2.5);
      for (const [c, o] of [[LINE, 1], ['#ffffff', 0]]) { box(c, zx + o, zy + o, 5, 1); for (const d of [1, 2, 3]) box(c, zx + 4 - d + o, zy + d + o, 1, 1); box(c, zx + o, zy + 4 + o, 5, 1); }
      ctx.globalAlpha = 1;
    }
  }

  function items() {
    const out = [{ y: -4, draw: drawRings }, { y: boss.y - 4, draw }];
    if (state.hp > 0 && boss.mode === 'rear') out.push({ y: -3, draw: drawStamp });
    for (const s of boss.shards) out.push({ y: -2, draw: () => drawSpot(s) });
    for (const i of icicles) out.push({ y: i.fall === null ? 800 : 900, draw: () => drawIcicle(i) });
    for (const s of boss.shards) out.push({ y: 901, draw: () => drawShard(s) });
    return out;
  }
  function drawOver() {
    for (const s of boss.bits) box(s.ice ? (s.t % 0.2 < 0.1 ? '#e6f8ff' : '#7cc0d9') : '#ffffff', Math.round(s.x), Math.round(s.y - s.z), 2, 2);
  }

  // For the combat button's aim: the way to it and how near it is, or null.
  function aim(reach) {
    if (state.hp <= 0) return null;
    const dx = Math.max(boss.x - HALF - walker.x, 0, walker.x - boss.x - HALF);
    const dy = Math.max(boss.y - DEEP - walker.y, 0, walker.y - boss.y);
    const d = Math.hypot(dx, dy);
    return d <= reach ? { a: Math.atan2(boss.y - 14 - walker.y, boss.x - walker.x), d } : null;
  }

  // For the checks in tools/time-machine-checks. lure: where to stand so that the bear walks under an icicle.
  function lure() {
    let best = null;
    for (const i of icicles) {
      if (i.grown < 1) continue;
      const d = Math.hypot(i.x - boss.x, i.y - middle()) || 1;
      const x = clamp(i.x + ((i.x - boss.x) / d) * 72, 26, RIGHT - 10);
      const y = clamp(i.y + ((i.y - middle()) / d) * 62, TOP + 10, END - 12);
      const walkTo = Math.hypot(x - walker.x, y - walker.y);
      if (!best || walkTo + d < best.cost) best = { x, y, cost: walkTo + d };
    }
    return best;
  }
  const track = () => (boss.mode === 'rear' ? [[boss.x - STAMP.x, middle() - STAMP.y, STAMP.x * 2, STAMP.y * 2]] : []);
  return { update, hit, items, drawOver, aim, debug: () => ({ x: boss.x, y: boss.y, mode: boss.mode, hp: state.hp, t: boss.t, soft: soft(), open: open(), track: track(), coal: boss.shards.map((s) => ({ x: s.x, y: s.y })), lure: lure() }) };
}
