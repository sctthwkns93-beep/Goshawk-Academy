// Grendel, the Anglo-Saxon boss of the Time Machine (project doc app/time-dig-levels.md, "ANGLO-SAXONS"): the
// grumpy monster of Beowulf, woken by the noisy feast. He stomps after the child, and he cannot bear noise.
// A bell stands in the marsh: wait beside it until he is close enough (it glows), then swing at it. He covers
// his ears and can be hit, up to three times. Then the bell comes up somewhere else. Rung too soon, it only
// has to settle before it can be rung again. Halfway he loses his temper: he is quicker, reaches right to the
// walls, and stamps, with a red ring to step out of first. At the end he sinks into the marsh, fast asleep.
// Always somewhere to get away to, but never somewhere to hide (Scott, 28 Dec 2026).
// The same shape as createBoss in dig-boss.js, which dig-play.js can swap it for.
export const GRENDEL = { hits: 11, each: 3, coins: 20 };

const HALF = 25; // half his width that hurts or can be hit, in pixels
const DEEP = 22; // and how far up from his feet
const PLACES = [[52, 122], [172, 122], [112, 156], [52, 192], [172, 192], [112, 104]]; // where the bell can come up
const NEAR = { rx: 76, ry: 62 }; // how close he must be to the bell for it to hurt his ears
const SETTLE = 1.5; // seconds before a bell rung too soon can be rung again
const STAMP = { at: 1.15, done: 1.6, rx: 58, ry: 40, every: 3.6 }; // the ring shows from 0, he lands, how far it reaches, and how often

export function createGrendel({ ctx, W, H, walker, fits, picture, calm, play, puff, drop, hurt, state }) {
  const rough = () => state.hp <= GRENDEL.hits / 2; // he has lost his temper
  const boss = { x: (W * 16) / 2, y: 112, mode: 'wake', t: 0, flash: 0, shake: 0, taken: 0, clock: 0, pause: 0, stamp: 0, lean: 0, rings: [], notes: [] };
  let bell = { x: PLACES[2][0], y: PLACES[2][1] + 30, up: 0, wait: 0, sway: 0 };
  let target = 'boss'; // what the last swing was aimed at
  const go = (mode) => { boss.mode = mode; boss.t = 0; };
  const deaf = () => boss.mode === 'deaf'; // hands over his ears: he can be hit
  const near = (x, y, room) => Math.abs(x - boss.x) < HALF + room && y > boss.y - DEEP - room && y < boss.y + room;
  const clamp = (v, low, high) => Math.max(low, Math.min(high, v));
  const hears = () => ((boss.x - bell.x) / NEAR.rx) ** 2 + ((boss.y - bell.y) / NEAR.ry) ** 2 < 1;
  const listening = () => ['walk', 'rest', 'stamp'].includes(boss.mode);
  const canRing = () => bell.up >= 1 && listening() && bell.wait <= 0;

  // The bell comes up again, not beside the child or Grendel.
  function newBell() {
    const far = PLACES.map(([x, y]) => ({ x, y, d: Math.min(Math.hypot(x - boss.x, y - boss.y), Math.hypot(x - walker.x, y - walker.y) * 1.5) })).sort((a, b) => b.d - a.d);
    const p = far[Math.floor(Math.random() * 3)];
    bell = { x: p.x, y: p.y, up: 0, wait: 0, sway: 0 };
  }

  function ring() {
    bell.sway = 1.4;
    for (let i = 0; i < 3; i++) boss.rings.push({ x: bell.x, y: bell.y - 16, t: -i * 0.16, big: hears() });
    for (const way of [-1, 1]) boss.notes.push({ x: bell.x + way * 9, y: bell.y - 24, way, t: 0 });
    play.on('bossRing');
    if (!hears()) { bell.wait = SETTLE; return; }
    boss.taken = 0;
    boss.shake = 0.5;
    puff(boss.x, boss.y - 60, 8);
    go('deaf');
  }

  function walk(dt) {
    const dx = walker.x - boss.x;
    const dy = walker.y + 10 - boss.y;
    const d = Math.hypot(dx, dy) || 1;
    // He gathers speed as he sets off.
    const step = (rough() ? 43 : 33) * Math.min(1, 0.35 + boss.t) * dt;
    const side = rough() ? HALF - 4 : HALF + 12; // quicker, and right to the walls, once he is cross
    if (d > 3) {
      boss.x = clamp(boss.x + (dx / d) * step, 16 + side, W * 16 - 16 - side);
      boss.y = clamp(boss.y + (dy / d) * step, 84, H * 16 - 18);
    }
    boss.lean += (clamp(dx / 40, -1, 1) - boss.lean) * Math.min(1, dt * 4);
    boss.stamp -= dt;
    if (rough() && boss.stamp <= 0 && d < 74) { go('stamp'); boss.stamp = STAMP.every; play.on('bossWarn'); }
  }

  const inRing = () => ((walker.x - boss.x) / STAMP.rx) ** 2 + ((walker.y + 4 - (boss.y - 6)) / STAMP.ry) ** 2 < 1;

  function update(dt, free) {
    boss.t += dt;
    boss.clock += dt;
    boss.flash = Math.max(0, boss.flash - dt);
    boss.shake = Math.max(0, boss.shake - dt);
    boss.pause = Math.max(0, boss.pause - dt);
    bell.wait = Math.max(0, bell.wait - dt);
    bell.sway = Math.max(0, bell.sway - dt);
    const sink = boss.mode === 'huff' || boss.mode === 'gone';
    bell.up = clamp(bell.up + (sink ? -2 : 1.6) * dt, 0, 1);
    if (state.hp > 0) {
      if (boss.mode === 'wake' && boss.t > 1.6) { go('walk'); play.on('bossCharge'); }
      else if (boss.mode === 'walk') {
        if (!boss.pause) walk(dt);
        if (boss.mode === 'walk' && boss.t > 7) go('rest'); // out of breath: a moment to get ahead of him
      } else if (boss.mode === 'rest' && boss.t > 0.9) go('walk');
      else if (boss.mode === 'stamp') {
        if (boss.t > STAMP.at && boss.t - dt <= STAMP.at) {
          play.on('bossCrash');
          boss.shake = 0.3;
          for (let i = 0; i < 8; i++) puff(boss.x + Math.cos(i * 0.785) * STAMP.rx * 0.8, boss.y - 6 + Math.sin(i * 0.785) * STAMP.ry * 0.8, 2);
          if (free && inRing()) hurt();
        }
        if (boss.t > STAMP.done) { go('walk'); boss.pause = 0.5; }
      } else if (deaf()) { if (boss.t > 3.5) go('huff'); }
      else if (boss.mode === 'roar' && boss.t > 1.2) go('huff');
      else if (boss.mode === 'huff' && boss.t > 1.2) { newBell(); boss.stamp = 2; go('walk'); play.on('bossCharge'); }
      // Only walking into the child hurts. Then he stops, so a cornered child can get away.
      if (free && boss.mode === 'walk' && boss.t > 0.8 && !boss.pause && near(walker.x, walker.y + 4, -4)) { hurt(); boss.pause = 1.1; }
      // Never left standing inside him: slid out to the nearer side, or up or down from a corner.
      if (near(walker.x, walker.y + 4, 0)) {
        const step = 90 * dt;
        const x = walker.x + (walker.x < boss.x ? -step : step);
        const y = walker.y + (walker.y + 4 < boss.y - DEEP / 2 ? -step : step);
        if (fits(x, walker.y)) walker.x = x; else if (fits(walker.x, y)) walker.y = y;
      }
    }
    for (const r of boss.rings) r.t += dt;
    boss.rings = boss.rings.filter((r) => r.t < 0.8);
    for (const n of boss.notes) { n.t += dt; n.y -= 16 * dt; n.x += n.way * 10 * dt; }
    boss.notes = boss.notes.filter((n) => n.t < 1.2);
  }

  // Swung at: the bell, or him. He only feels it while he covers his ears.
  function hit(power) {
    if (state.hp <= 0) return;
    if (target === 'bell') { if (canRing()) ring(); return; }
    if (!deaf()) { play.on('bossClang'); return; }
    const before = state.hp;
    state.hp = Math.max(0, state.hp - power);
    boss.taken += 1;
    boss.flash = 0.16;
    boss.shake = 0.25;
    puff(boss.x + (walker.x < boss.x ? -18 : 18), boss.y - 20, 5);
    play.on('bossHit', state.hp);
    if (state.hp <= 0) {
      go('gone');
      for (let i = 0; i < 4; i++) puff(boss.x + (Math.random() - 0.5) * 50, boss.y - Math.random() * 20, 5);
      drop(boss.x, boss.y - 10, GRENDEL.coins);
      play.on('bossBeaten');
    } else if (before > GRENDEL.hits / 2 && rough()) { go('roar'); boss.shake = 1.1; puff(boss.x, boss.y - 60, 12); play.on('bossCharge'); }
    else if (boss.taken >= GRENDEL.each) go('huff');
  }

  // ---------- Drawing ----------
  const oval = (x, y, rx, ry) => { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, Math.PI * 2); };
  const LINE = '#2b2230';

  // The bell in its wooden frame, coming up out of the marsh. x and y are the middle of its foot.
  function drawBell() {
    const k = bell.up;
    if (k <= 0) return;
    const x = Math.round(bell.x);
    const y = Math.round(bell.y);
    const now = canRing() && hears();
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)'; oval(x, y, 17 * k, 4 * k); ctx.fill();
    ctx.beginPath(); ctx.rect(x - 40, y - 60, 80, 62); ctx.clip();
    ctx.translate(x, y + Math.round((1 - k) * 42));
    if (now) { // it glows when he is close enough
      const glow = ctx.createRadialGradient(0, -21, 3, 0, -21, 30);
      glow.addColorStop(0, `rgba(255, 226, 110, ${calm ? 0.85 : 0.7 + Math.sin(boss.clock * 12) * 0.25})`);
      glow.addColorStop(1, 'rgba(255, 226, 110, 0)');
      ctx.fillStyle = glow; ctx.fillRect(-32, -52, 64, 62);
    }
    const box = (c, bx, by, bw, bh) => { ctx.fillStyle = c; ctx.fillRect(bx, by, bw, bh); };
    for (const px of [-15, 11]) { box(LINE, px - 1, -36, 6, 37); box('#8d5c35', px, -35, 4, 35); box('#b88a58', px, -35, 1, 35); box('#6b4326', px + 3, -35, 1, 35); }
    box(LINE, -19, -40, 38, 7); box('#8d5c35', -18, -39, 36, 5); box('#b88a58', -18, -39, 36, 1); box('#6b4326', -18, -35, 36, 1);
    ctx.translate(0, -34);
    ctx.rotate(calm ? 0 : Math.sin(bell.sway * 16) * 0.42 * Math.min(1, bell.sway));
    const dull = canRing() || bell.sway > 0;
    const [mid, light, dark] = dull ? ['#e2b13f', '#ffe08a', '#a97a22'] : ['#a99a78', '#c9bd9e', '#7d7056'];
    box(LINE, -2, 0, 4, 3);
    for (const [r, w] of [[2, 4], [3, 6], [4, 7], [5, 7], [6, 8], [7, 8], [8, 8], [9, 8], [10, 8], [11, 9], [12, 9], [13, 10], [14, 11], [15, 11]]) box(LINE, -w, r, w * 2, 1);
    for (const [r, w] of [[3, 4], [4, 6], [5, 6], [6, 7], [7, 7], [8, 7], [9, 7], [10, 7], [11, 8], [12, 8], [13, 9], [14, 10]]) { box(mid, -w, r, w * 2, 1); box(dark, w - 3, r, 3, 1); box(light, -w + 1, r, 2, 1); }
    box(dark, -7, 10, 14, 1); box(LINE, -2, 16, 4, 3); box(dark, -1, 16, 2, 2);
    ctx.restore();
  }
  function arrow(ax, y) {
    const ay = y + (calm ? 0 : Math.round(Math.sin(boss.clock * 8) * 2));
    for (let r = 0; r < 5; r++) { ctx.fillStyle = LINE; ctx.fillRect(ax - 6 + r, ay + r - 1, 13 - r * 2, 3); }
    for (let r = 0; r < 5; r++) { ctx.fillStyle = '#ffd84a'; ctx.fillRect(ax - 5 + r, ay + r, 11 - r * 2, 1); }
  }
  // How far the bell carries: a faint line on the ground, bright once he is inside it.
  function drawReach() {
    const now = hears();
    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.lineDashOffset = calm ? 0 : -boss.clock * 6;
    ctx.strokeStyle = now ? 'rgba(255, 224, 110, 0.95)' : 'rgba(255, 244, 200, 0.4)';
    ctx.lineWidth = now ? 2 : 1;
    ctx.beginPath(); ctx.rect(16, 48, W * 16 - 32, H * 16 - 64); ctx.clip();
    oval(bell.x, bell.y, NEAR.rx, NEAR.ry); ctx.stroke();
    ctx.restore();
  }
  function drawRings() {
    for (const r of boss.rings) {
      if (r.t < 0) continue;
      const k = r.t / 0.8;
      ctx.strokeStyle = `rgba(255, 226, 120, ${0.9 * (1 - k)})`; ctx.lineWidth = 2;
      oval(r.x, r.y, 10 + k * (r.big ? 72 : 34), 8 + k * (r.big ? 56 : 26)); ctx.stroke();
    }
  }
  function drawStamp() {
    const k = clamp(boss.t / STAMP.at, 0, 1);
    ctx.fillStyle = `rgba(255, 107, 74, ${0.16 + 0.2 * k})`; oval(boss.x, boss.y - 6, STAMP.rx, STAMP.ry); ctx.fill();
    ctx.strokeStyle = 'rgba(255, 90, 60, 0.95)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.lineWidth = 1; oval(boss.x, boss.y - 6, STAMP.rx * k, STAMP.ry * k); ctx.stroke(); // fills up to the edge as he lands
  }

  function draw() {
    const { image, w, h } = picture('sax_grendel');
    const away = boss.mode === 'gone';
    const going = boss.mode === 'walk' && !boss.pause;
    const beat = Math.sin(boss.clock * (rough() ? 9 : 7));
    const rattle = !calm && (boss.shake > 0 || deaf()) ? Math.round(Math.sin(boss.clock * 60) * (boss.shake > 0 ? 1.6 : 0.8)) : 0;
    let lift = 0;
    if (boss.mode === 'stamp' && boss.t < STAMP.at) { const k = boss.t / STAMP.at; lift = k > 0.55 ? Math.sin(((k - 0.55) / 0.45) * Math.PI) * 22 : 0; }
    else if (going && !calm) lift = Math.abs(beat) * 3;
    const crouch = boss.mode === 'stamp' && boss.t < STAMP.at * 0.55 ? (boss.t / (STAMP.at * 0.55)) * 0.12 : deaf() ? 0.1 : 0;
    const breath = calm || going ? 0 : Math.sin(boss.clock * 3) * 0.015;
    const down = away ? Math.min(h, boss.t * 48) : 0; // sinking into the marsh
    ctx.save();
    ctx.fillStyle = 'rgba(20, 40, 30, 0.32)'; oval(boss.x, boss.y - 2, 29 - lift * 0.4, 7); ctx.fill();
    if (away) { ctx.fillStyle = 'rgba(100, 136, 127, 0.9)'; oval(boss.x, boss.y - 2, 34, 9); ctx.fill(); ctx.beginPath(); ctx.rect(boss.x - 60, boss.y - 120, 120, 120); ctx.clip(); }
    // Seen through while the child is behind him, so they never lose themselves.
    if (!away && walker.y < boss.y - DEEP + 4 && walker.y > boss.y - 78 && Math.abs(walker.x - boss.x) < 34) ctx.globalAlpha = 0.55;
    ctx.translate(Math.round(boss.x) + rattle, Math.round(boss.y - lift + down));
    if (!calm && going) ctx.rotate(beat * 0.05 + boss.lean * 0.03);
    ctx.scale(1 + crouch * 0.6 - breath, 1 - crouch + breath);
    if (boss.flash > 0) ctx.filter = 'brightness(1.8)';
    else if (rough() && !away && !deaf()) ctx.filter = 'saturate(1.4) brightness(1.08)';
    ctx.drawImage(image, -w / 2, -h, w, h);
    ctx.restore();
    if (away) for (let i = 0; i < 3; i++) { const t = boss.t - i * 0.4; if (t > 0) zed(Math.round(boss.x + 14 + i * 9), Math.round(boss.y - 34 - t * 14), 4 + i); }
    if (deaf()) arrow(Math.round(boss.x), Math.max(18, Math.round(boss.y) - 86));
  }
  function zed(x, y, s) {
    for (const [c, o] of [[LINE, 1], ['#ffffff', 0]]) { ctx.fillStyle = c; ctx.fillRect(x + o, y + o, s, 1); ctx.fillRect(x + o, y + s + o, s, 1); for (let i = 1; i < s; i++) ctx.fillRect(x + s - i + o, y + i + o, 1, 1); }
  }

  function items() {
    const out = [{ y: -2, draw: drawRings }];
    if (state.hp > 0 && bell.up >= 1 && listening()) out.push({ y: -3, draw: drawReach });
    if (state.hp > 0 && boss.mode === 'stamp' && boss.t < STAMP.at) out.push({ y: 0, draw: drawStamp });
    out.push({ y: bell.y - 4, draw: drawBell });
    if (state.hp > 0 || boss.t < 2) out.push({ y: boss.y - 4, draw });
    return out;
  }
  function drawOver() {
    if (state.hp > 0 && canRing()) arrow(Math.round(bell.x), Math.round(bell.y) - 52);
    for (const n of boss.notes) { // little notes from the bell
      const x = Math.round(n.x); const y = Math.round(n.y);
      ctx.globalAlpha = Math.min(1, (1.2 - n.t) * 3);
      for (const [c, o] of [[LINE, 1], ['#fff3b8', 0]]) { ctx.fillStyle = c; ctx.fillRect(x + o, y + o, 3, 2); ctx.fillRect(x + 2 + o, y - 5 + o, 1, 6); ctx.fillRect(x + 3 + o, y - 5 + o, 2, 1); }
      ctx.globalAlpha = 1;
    }
  }

  // For the combat button's aim: the way to the bell or to him, and how near it is, or null.
  // dig-play.js always asks this just before a swing lands, so target is what that swing is for.
  function aim(reach) {
    if (state.hp <= 0) return null;
    const dx = Math.max(boss.x - HALF - walker.x, 0, walker.x - boss.x - HALF);
    const dy = Math.max(boss.y - DEEP - walker.y, 0, walker.y - boss.y);
    const him = { a: Math.atan2(boss.y - 14 - walker.y, boss.x - walker.x), d: Math.hypot(dx, dy) };
    const it = { a: Math.atan2(bell.y - 8 - walker.y, bell.x - walker.x), d: Math.hypot(Math.max(Math.abs(walker.x - bell.x) - 14, 0), Math.max(bell.y - 10 - walker.y, 0, walker.y - bell.y - 2)) };
    if (!deaf() && canRing() && it.d <= reach) { target = 'bell'; return it; }
    target = 'boss';
    return him.d <= reach ? him : null;
  }
  return { update, hit, items, drawOver, aim, debug: () => ({ x: boss.x, y: boss.y, mode: boss.mode, hp: state.hp, t: boss.t, soft: deaf(), stamp: boss.mode === 'stamp' && boss.t < STAMP.at, now: canRing() && hears(), bell: { ...bell }, coal: [] }) };
}
