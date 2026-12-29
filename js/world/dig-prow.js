// The Dragon Prow, the Viking boss of the Time Machine (project doc app/time-dig-levels.md, "VIKINGS"): a
// longship's carved figurehead, come to life. It rows after the child through the shallows, and like a
// real boat it cannot turn quickly. Lead it on to the sandbank and it runs aground: then it can be hit, up
// to three times. The tide then lifts it off, and the sandbank comes up somewhere else. Halfway it loses its temper: it
// is quicker, reaches right to the walls, and sweeps its oars round once each time it is stuck, with a red
// ring to show how far. At the end it sulks off to sea, and nobody is hurt.
// Always somewhere to get away to, but never somewhere to hide (Scott, 28 Dec 2026).
// Tried against the others with the same automated player (29 Dec 2026): a little harder than the Tortoise.
// The same shape as createBoss in dig-boss.js, which dig-play.js can swap it for.
export const PROW = { hits: 11, each: 3, coins: 19 };

const HALF = 30; // half its width that hurts or can be hit, in pixels
const DEEP = 24; // and how far up from its keel
const BANK = { rx: 34, ry: 17 }; // the sandbank
const PLACES = [[64, 132], [160, 132], [112, 164], [64, 196], [160, 196], [112, 108]]; // where it can come up
const SWEEP = { from: 1, at: 2.1, done: 2.45, rx: 58, ry: 38 }; // the oars: when the ring shows, when they swing, how far
const TURN = 1.3; // how fast it can turn, in radians a second

export function createProw({ ctx, W, H, walker, fits, picture, calm, play, puff, drop, hurt, state }) {
  const rough = () => state.hp <= PROW.hits / 2; // it has lost its temper
  const boss = { x: (W * 16) / 2, y: 112, mode: 'wake', t: 0, flash: 0, shake: 0, taken: 0, clock: 0, a: Math.PI / 2, pause: 0, swept: false, bits: [], rings: [], ripple: 0 };
  let bank = { x: PLACES[2][0], y: PLACES[2][1] + 20, up: 0 };
  const go = (mode) => { boss.mode = mode; boss.t = 0; };
  const stuck = () => boss.mode === 'stuck'; // it can be hit
  const near = (x, y, room) => Math.abs(x - boss.x) < HALF + room && y > boss.y - DEEP - room && y < boss.y + room;
  const clamp = (v, low, high) => Math.max(low, Math.min(high, v));
  const sweeping = () => stuck() && rough() && !boss.swept && boss.t > SWEEP.from;

  // A new sandbank, not under the child or the boat.
  function newBank() {
    const far = PLACES.map(([x, y]) => ({ x, y, d: Math.min(Math.hypot(x - boss.x, y - boss.y), Math.hypot(x - walker.x, y - walker.y) * 1.5) })).sort((a, b) => b.d - a.d);
    const p = far[Math.floor(Math.random() * 3)];
    bank = { x: p.x, y: p.y, up: 0 };
  }

  function row(dt) {
    const tx = walker.x;
    const ty = walker.y + 14;
    const want = Math.atan2(ty - boss.y, tx - boss.x);
    const off = Math.atan2(Math.sin(want - boss.a), Math.cos(want - boss.a));
    boss.a += clamp(off, -TURN * dt, TURN * dt);
    // It gathers speed, and slows down to turn.
    const speed = (rough() ? 46 : 36) * Math.min(1, 0.35 + boss.t) * (Math.abs(off) > 1.2 ? 0.6 : 1) * dt;
    const side = rough() ? HALF - 4 : HALF + 10; // quicker, and right to the walls, once it is cross
    boss.x = clamp(boss.x + Math.cos(boss.a) * speed, 16 + side, W * 16 - 16 - side);
    boss.y = clamp(boss.y + Math.sin(boss.a) * speed, 84, H * 16 - 18);
    boss.ripple -= dt;
    if (boss.ripple <= 0) { boss.ripple = 0.35; boss.rings.push({ x: boss.x, y: boss.y - 4, t: 0 }); }
    // On to the sandbank.
    if (bank.up >= 1 && ((boss.x - bank.x) / BANK.rx) ** 2 + ((boss.y - 4 - bank.y) / BANK.ry) ** 2 < 0.85) {
      boss.taken = 0;
      boss.swept = false;
      boss.shake = 0.5;
      puff(boss.x, boss.y - 4, 10);
      go('stuck');
      play.on('bossCrash');
    }
  }

  function update(dt, free) {
    boss.t += dt;
    boss.clock += dt;
    boss.flash = Math.max(0, boss.flash - dt);
    boss.shake = Math.max(0, boss.shake - dt);
    boss.pause = Math.max(0, boss.pause - dt);
    const sink = boss.mode === 'float' || boss.mode === 'gone';
    bank.up = clamp(bank.up + (sink ? -1.6 : 1.4) * dt, 0, 1);
    if (state.hp > 0) {
      if (boss.mode === 'wake' && boss.t > 1.6) { go('row'); play.on('bossCharge'); }
      else if (boss.mode === 'row') {
        if (!boss.pause) row(dt);
        if (boss.mode === 'row' && boss.t > 6.5) { go('rest'); play.on('bossWarn'); } // out of breath: a moment to get ahead of it
      } else if (boss.mode === 'rest' && boss.t > 1) { go('row'); play.on('bossCharge'); }
      else if (stuck()) {
        if (rough() && !boss.swept) {
          if (boss.t > SWEEP.from && boss.t - dt <= SWEEP.from) play.on('bossWarn');
          if (boss.t > SWEEP.at && boss.t - dt <= SWEEP.at) play.on('bossThrow');
          const inside = ((walker.x - boss.x) / SWEEP.rx) ** 2 + ((walker.y + 4 - (boss.y - 10)) / SWEEP.ry) ** 2 < 1;
          if (free && boss.t > SWEEP.at && inside) hurt();
          if (boss.t > SWEEP.done) boss.swept = true;
        }
        if (boss.t > (rough() ? 4.4 : 3.5)) go('float');
      } else if (boss.mode === 'burst' && boss.t > 1.3) go('float');
      else if (boss.mode === 'float' && boss.t > 1.3) { newBank(); go('row'); play.on('bossCharge'); }
      // Only rowing hurts. Then it stops, so a cornered child can get away.
      if (free && boss.mode === 'row' && boss.t > 1.1 && !boss.pause && near(walker.x, walker.y + 4, -4)) { hurt(); boss.pause = 1.1; }
      // Never left standing inside it: slid out to the nearer side, or up or down from a corner.
      if (near(walker.x, walker.y + 4, 0)) {
        const step = 90 * dt;
        const x = walker.x + (walker.x < boss.x ? -step : step);
        const y = walker.y + (walker.y + 4 < boss.y - DEEP / 2 ? -step : step);
        if (fits(x, walker.y)) walker.x = x; else if (fits(walker.x, y)) walker.y = y;
      }
    }
    for (const r of boss.rings) r.t += dt;
    boss.rings = boss.rings.filter((r) => r.t < 1);
    for (const b of boss.bits) {
      b.t += dt;
      b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.vz -= 300 * dt; b.a += b.spin * dt;
      if (b.x < 26 || b.x > W * 16 - 26) { b.x = clamp(b.x, 26, W * 16 - 26); b.vx *= -0.7; } // off the walls
      if (b.z < 0) { b.z = 0; b.vz *= -0.4; b.vx *= 0.5; b.vy *= 0.5; b.spin *= 0.4; }
    }
    boss.bits = boss.bits.filter((b) => b.t < 1.5);
  }

  // Swung at. Only hurts it while it is stuck.
  function hit(power) {
    if (state.hp <= 0) return;
    if (!stuck()) { play.on('bossClang'); return; }
    const before = state.hp;
    state.hp = Math.max(0, state.hp - power);
    boss.taken += 1;
    boss.flash = 0.16;
    boss.shake = 0.25;
    const way = walker.x < boss.x ? -1 : 1;
    puff(boss.x + way * 22, boss.y - 18, 4);
    boss.bits.push({ x: boss.x + way * 26, y: boss.y, z: 28, vx: way * (55 + Math.random() * 45), vy: (Math.random() - 0.4) * 30, vz: 110 + Math.random() * 50, a: 0, spin: way * (6 + Math.random() * 5), t: 0 }); // a shield flies off
    play.on('bossHit', state.hp);
    if (state.hp <= 0) {
      go('gone');
      for (let i = 0; i < 5; i++) puff(boss.x + (Math.random() - 0.5) * 60, boss.y - Math.random() * 50, 5);
      drop(boss.x, boss.y - 10, PROW.coins);
      play.on('bossBeaten');
    } else if (before > PROW.hits / 2 && rough()) { go('burst'); boss.shake = 1; puff(boss.x, boss.y - 40, 12); play.on('bossCrash'); }
    else if (boss.taken >= PROW.each) go('float');
  }

  // ---------- Drawing ----------
  const oval = (x, y, rx, ry) => { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, Math.PI * 2); };

  function drawBank() {
    const k = bank.up;
    if (k <= 0) return;
    ctx.save();
    ctx.globalAlpha = k;
    const lap = calm ? 0 : Math.sin(boss.clock * 2) * 1.5;
    ctx.fillStyle = '#d6f1f2'; oval(bank.x, bank.y, (BANK.rx + 4) * k + lap, (BANK.ry + 3) * k + lap * 0.6); ctx.fill(); // foam round the edge
    ctx.fillStyle = '#c9ae78'; oval(bank.x, bank.y, BANK.rx * k, BANK.ry * k); ctx.fill();
    ctx.fillStyle = '#ecd9a8'; oval(bank.x - 1, bank.y - 2, (BANK.rx - 3) * k, (BANK.ry - 3) * k); ctx.fill();
    ctx.fillStyle = '#d3ba85';
    for (const [x, y, w] of [[-16, -3, 8], [2, -7, 9], [8, 2, 10], [-9, 4, 7]]) ctx.fillRect(Math.round(bank.x + x * k), Math.round(bank.y + y * k), w * k, 1);
    ctx.fillStyle = '#f7ecdf'; ctx.fillRect(Math.round(bank.x + 12 * k), Math.round(bank.y - 4 * k), 3, 2);
    ctx.restore();
  }
  // Points at the sandbank while the boat is afloat, so it is plain where to lead it.
  function drawPointer() { arrow(Math.round(bank.x), Math.round(bank.y) - 26); }
  function arrow(ax, y) {
    const ay = y + (calm ? 0 : Math.round(Math.sin(boss.clock * 8) * 2));
    for (let r = 0; r < 5; r++) { ctx.fillStyle = '#2b2230'; ctx.fillRect(ax - 6 + r, ay + r - 1, 13 - r * 2, 3); }
    for (let r = 0; r < 5; r++) { ctx.fillStyle = '#ffd84a'; ctx.fillRect(ax - 5 + r, ay + r, 11 - r * 2, 1); }
  }
  function drawRings() {
    for (const r of boss.rings) { ctx.strokeStyle = `rgba(220, 245, 246, ${0.7 * (1 - r.t)})`; ctx.lineWidth = 1; oval(r.x, r.y, 26 + r.t * 16, 8 + r.t * 6); ctx.stroke(); }
  }
  function drawRing() {
    const k = clamp((boss.t - SWEEP.from) / (SWEEP.at - SWEEP.from), 0, 1);
    ctx.fillStyle = `rgba(255, 107, 74, ${0.16 + 0.2 * k})`; oval(boss.x, boss.y - 10, SWEEP.rx, SWEEP.ry); ctx.fill();
    ctx.strokeStyle = 'rgba(255, 90, 60, 0.95)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.lineWidth = 1; oval(boss.x, boss.y - 10, SWEEP.rx * k, SWEEP.ry * k); ctx.stroke(); // fills up to the edge as they swing
  }

  // Two oars each side. They row, lie still, or swing right round.
  function drawOars() {
    const { image, w, h } = picture('vik_oar');
    const swing = sweeping() && boss.t > SWEEP.at;
    const raised = sweeping() && !swing;
    for (const way of [-1, 1]) for (const n of [0, 1]) {
      let a = 0.75 - n * 0.3;
      if (raised) a = -0.55 - n * 0.25;
      else if (swing) a = -0.6 + ((boss.t - SWEEP.at) / (SWEEP.done - SWEEP.at)) * 1.9 - n * 0.3;
      else if (!calm && boss.mode === 'row' && !boss.pause) a += Math.sin(boss.clock * (rough() ? 9 : 7) + n * 0.5) * 0.32;
      ctx.save();
      ctx.translate(way * (22 + n * 6), -28 - n * 3);
      ctx.scale(way, 1);
      ctx.rotate(a);
      ctx.drawImage(image, -4, -h / 2, w, h);
      ctx.restore();
    }
  }

  function draw() {
    const { image, w, h } = picture('vik_prow');
    const away = boss.mode === 'gone';
    const afloat = !stuck() && boss.mode !== 'burst';
    const rattle = !calm && boss.shake > 0 ? Math.round(Math.sin(boss.clock * 70) * 1.5) : 0;
    const bob = calm || !afloat ? 0 : Math.round(Math.sin(boss.clock * 4) * 2);
    let lean = 0;
    if (!calm) lean = stuck() ? 0.09 + Math.sin(boss.clock * 6) * 0.03 : boss.mode === 'row' ? Math.cos(boss.a) * 0.09 : 0;
    const y = boss.y - (away ? boss.t * 46 : 0);
    ctx.save();
    if (away) ctx.globalAlpha = clamp((1.6 - boss.t) * 1.6, 0, 1);
    ctx.fillStyle = afloat ? 'rgba(20, 70, 90, 0.35)' : 'rgba(0, 0, 0, 0.25)';
    oval(boss.x, y - 3, 36, 8); ctx.fill();
    // Seen through while the child is behind it, so they never lose themselves.
    if (!away && walker.y < boss.y - DEEP + 4 && walker.y > boss.y - 86 && Math.abs(walker.x - boss.x) < 36) ctx.globalAlpha = 0.55;
    ctx.translate(Math.round(boss.x) + rattle, Math.round(y) + bob);
    ctx.save();
    ctx.rotate(lean);
    if (boss.flash > 0) ctx.filter = 'brightness(1.8)';
    if (rough() && !away && boss.mode !== 'burst') ctx.filter = boss.flash > 0 ? 'brightness(1.8)' : 'saturate(1.35)';
    ctx.drawImage(image, -Math.round(w / 2), -h + 2, w, h);
    drawOars();
    ctx.restore();
    if (afloat) { // the water round its hull
      const roll = calm ? 0 : Math.sin(boss.clock * 5) * 2;
      ctx.fillStyle = '#5aa9ba'; for (const way of [-1, 1]) { oval(way * 20, 0, 20, 5); ctx.fill(); }
      ctx.fillStyle = '#e8f8f8'; for (const way of [-1, 1]) { oval(way * (17 + roll), -2, 15, 3); ctx.fill(); oval(way * (33 + roll), -5, 6, 3); ctx.fill(); }
      ctx.fillStyle = '#7cc3cc'; for (const way of [-1, 1]) { oval(way * (18 + roll), 1, 14, 3); ctx.fill(); }
    }
    ctx.restore();
    if (stuck() && !sweeping()) arrow(Math.round(boss.x), Math.max(18, Math.round(boss.y) - 100));
  }

  function items() {
    const out = [{ y: -3, draw: drawBank }, { y: -2, draw: drawRings }];
    if (state.hp > 0 && sweeping()) out.push({ y: 0, draw: drawRing });
    if (state.hp > 0 && bank.up >= 1 && ['row', 'rest', 'wake'].includes(boss.mode)) out.push({ y: bank.y, draw: drawPointer });
    if (state.hp > 0 || boss.t < 1.6) out.push({ y: boss.y - 4, draw });
    return out;
  }
  function drawOver() {
    const { image, w, h } = picture('vik_relic_shield');
    for (const b of boss.bits) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, (1.5 - b.t) * 3);
      ctx.translate(Math.round(b.x), Math.round(b.y - b.z - h / 3));
      if (!calm) ctx.rotate(b.a);
      ctx.drawImage(image, -w / 3, -h / 3, w / 1.5, h / 1.5);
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
  return { update, hit, items, drawOver, aim, debug: () => ({ x: boss.x, y: boss.y, mode: boss.mode, hp: state.hp, t: boss.t, soft: stuck(), sweep: sweeping(), bank: { ...bank }, coal: [] }) };
}
