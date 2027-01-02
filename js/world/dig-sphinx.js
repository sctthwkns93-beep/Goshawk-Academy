// The Sleepy Sphinx, the Ancient Egyptian boss of the Time Machine (project doc app/time-dig-levels.md, "ANCIENT
// EGYPT"). It lies at the back of the room in the sand, cross at being woken. Near it: the ground round its paws
// glows, then it swipes. Further off: a wave of sand rolls right across the floor, with one gap to stand in, and
// the way to the gap is marked first. After two of these it cannot help yawning: then it can be hit, up to
// three times, until it shakes itself, sinks into the sand and comes up somewhere else.
// Halfway it is wide awake: it is quicker, and the waves come in twos with their gaps in different places.
// At the end it falls fast asleep and sinks away, snoring.
// The waves start at the back wall and cover the whole floor, so there is always a way through but never
// somewhere to hide (Scott, 28 Dec 2026). The same shape as createBoss in dig-boss.js, which dig-play.js can
// swap it for.
export const SPHINX = { hits: 12, each: 3, coins: 23 };

const HALF = 36; // half its width, in pixels
const DEEP = 44; // and how far back it goes from its paws
const REACH = { x: 74, y: 62 }; // how far a swipe goes from the middle of its paws
const YAWN = 3.3; // seconds the yawn lasts
const GAP = 24; // half the gap in a wave
const BACK = 52; // where the waves start

export function createSphinx({ ctx, W, H, walker, fits, picture, calm, play, puff, drop, hurt, state }) {
  const RIGHT = W * 16 - 16;
  const END = H * 16 - 16;
  const SPOTS = [60, W * 8, W * 16 - 60]; // where it can come up
  const open = () => state.hp <= SPHINX.hits / 2; // wide awake
  const boss = { x: W * 8, y: 98, mode: 'wake', t: 0, flash: 0, shake: 0, taken: 0, clock: 0, done: 0, swipes: 0, left: false, gaps: [], waves: [], grains: [] };
  const go = (mode) => { boss.mode = mode; boss.t = 0; };
  const soft = () => boss.mode === 'yawn'; // it can be hit
  const clamp = (v, low, high) => Math.max(low, Math.min(high, v));
  const warn = () => (open() ? 1.05 : 1.15); // how long a danger shows before it comes
  const under = () => (boss.mode === 'sink' ? clamp(boss.t / 0.6, 0, 1) : boss.mode === 'rise' ? clamp(1 - boss.t / 0.6, 0, 1) : boss.mode === 'gone' ? clamp((boss.t - 1.4) / 1.6, 0, 1) : 0);
  const inside = (x, y, room) => Math.abs(x - boss.x) < HALF + room && y > boss.y - DEEP - room && y < boss.y + room;
  const middle = () => boss.y - 14;
  const swept = (x, y) => ((x - boss.x) / REACH.x) ** 2 + ((y - middle()) / REACH.y) ** 2 < 1;

  // A gap the child can walk to in time, but is not standing in already.
  function gapFrom(x, least, most) {
    const low = 16 + GAP + 2;
    const high = RIGHT - GAP - 2;
    const far = least + Math.random() * (most - least);
    const way = Math.random() < 0.5 ? -1 : 1;
    const to = x + way * far;
    return to < low || to > high ? clamp(x - way * far, low, high) : to;
  }

  function next() {
    if (boss.done >= 2) { boss.done = 0; boss.swipes = 0; boss.taken = 0; go('yawn'); play.on('bossCrash'); return; }
    boss.done += 1;
    boss.left = walker.x < boss.x;
    // Close by it swipes, but never more than twice together.
    if (swept(walker.x, walker.y + 4) && boss.swipes < 2) { boss.swipes += 1; go('raise'); play.on('bossWarn'); return; }
    boss.swipes = 0;
    const one = gapFrom(walker.x, 30, 62);
    boss.gaps = open() ? [one, gapFrom(one, 36, 56)] : [one];
    go('gather');
    play.on('bossWarn');
  }

  function update(dt, free) {
    boss.t += dt;
    boss.clock += dt;
    boss.flash = Math.max(0, boss.flash - dt);
    boss.shake = Math.max(0, boss.shake - dt);
    if (state.hp > 0) {
      if (boss.mode === 'wake' && boss.t > 1.6) next();
      else if (boss.mode === 'raise' && boss.t > warn() - 0.1) { go('swipe'); play.on('bossCharge'); }
      else if (boss.mode === 'swipe' && boss.t > 0.5) go('rest');
      else if (boss.mode === 'gather' && boss.t > warn()) { boss.waves = boss.gaps.map((gap, i) => ({ gap, y: BACK, wait: i * 1.2 })); go('waves'); play.on('bossCharge'); }
      else if (boss.mode === 'waves' && !boss.waves.some((w) => w.y < walker.y + 20 && w.y < END - 2)) go('rest');
      else if (boss.mode === 'rest' && boss.t > (open() ? 0.3 : 0.5)) next();
      else if (soft() && boss.t > YAWN) { go('sink'); play.on('bossRing'); }
      else if (boss.mode === 'sink' && boss.t > 0.8) {
        const spots = SPOTS.filter((x) => Math.abs(x - boss.x) > 10);
        boss.x = spots[Math.floor(Math.random() * spots.length)];
        go('rise');
        play.on('bossThrow');
      } else if (boss.mode === 'rise' && boss.t > 0.9) next();
      else if (boss.mode === 'roar' && boss.t > 1.7) go('sink');
      if (free && boss.mode === 'swipe' && boss.t < 0.26 && swept(walker.x, walker.y + 4)) hurt();
      // Never left standing inside it: slid out to the nearer side, or down.
      if (under() < 0.7 && inside(walker.x, walker.y + 4, 0)) {
        const step = 90 * dt;
        const x = walker.x + (walker.x < boss.x ? -step : step);
        if (walker.y + 4 > boss.y - 16 && fits(walker.x, walker.y + step)) walker.y += step;
        else if (fits(x, walker.y)) walker.x = x;
        else if (fits(walker.x, walker.y + step)) walker.y += step;
      }
    }
    if (['sink', 'rise'].includes(boss.mode) || (boss.mode === 'gone' && boss.t > 1.4 && boss.t < 3)) spray(1);
    for (const w of boss.waves) {
      if (w.wait > 0) { w.wait -= dt; if (w.wait <= 0) play.on('bossCharge'); continue; }
      w.y += (open() ? 80 : 74) * dt;
      if (free && state.hp > 0 && Math.abs(walker.y + 5 - w.y) < 6 && Math.abs(walker.x - w.gap) > GAP - 2) hurt();
    }
    boss.waves = boss.waves.filter((w) => w.y < END);
    for (const s of boss.grains) { s.t += dt; s.x += s.vx * dt; s.z += s.vz * dt; s.vz -= 260 * dt; }
    boss.grains = boss.grains.filter((s) => s.z > 0 && s.t < 1);
  }

  // Sand thrown up round its edge.
  function spray(n) {
    for (let i = 0; i < n && boss.grains.length < 60; i++) { const way = Math.random() * 2 - 1; boss.grains.push({ x: boss.x + way * HALF, y: boss.y + 2, z: 2, vx: way * 40, vz: 50 + Math.random() * 50, t: 0 }); }
  }

  // Swung at. It only feels it while it is yawning.
  function hit(power) {
    if (state.hp <= 0) return;
    if (!soft()) { play.on('bossClang'); return; }
    const before = state.hp;
    state.hp = Math.max(0, state.hp - power);
    boss.taken += 1;
    boss.flash = 0.16;
    boss.shake = 0.25;
    puff(clamp(walker.x, boss.x - HALF, boss.x + HALF), boss.y - 16, 4);
    spray(6);
    play.on('bossHit', state.hp);
    if (state.hp <= 0) {
      go('gone');
      boss.waves = [];
      spray(20);
      drop(boss.x, boss.y + 12, SPHINX.coins);
      play.on('bossBeaten');
    } else if (before > SPHINX.hits / 2 && open()) { go('roar'); boss.shake = 1.2; spray(24); play.on('bossCharge'); }
    else if (boss.taken >= SPHINX.each) { go('sink'); play.on('bossRing'); }
  }

  // ---------- Drawing ----------
  const LINE = '#2b2230';
  const box = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };

  // What is about to be swept.
  function drawReach() {
    const k = boss.mode === 'swipe' ? 1 : clamp(boss.t / warn(), 0, 1);
    ctx.save();
    ctx.beginPath(); ctx.rect(16, 48, W * 16 - 32, H * 16 - 64); ctx.clip();
    ctx.fillStyle = `rgba(255, 86, 56, ${0.18 + 0.2 * k})`;
    ctx.beginPath(); ctx.ellipse(boss.x, middle(), REACH.x, REACH.y, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = `rgba(214, 40, 24, ${0.5 + 0.4 * k})`; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
  }

  // The floor a wave will cover, and the safe way down through it with arrows. Each wave marks only the
  // floor between itself and the wave before.
  function drawWay(gap, top, bottom) {
    if (bottom - top < 4) return;
    ctx.fillStyle = `rgba(255, 96, 66, ${boss.mode === 'gather' ? 0.14 + 0.14 * clamp(boss.t / warn(), 0, 1) : 0.24})`;
    ctx.fillRect(16, top, gap - GAP - 16, bottom - top); ctx.fillRect(gap + GAP, top, RIGHT - gap - GAP, bottom - top);
    ctx.fillStyle = 'rgba(255, 250, 220, 0.4)'; ctx.fillRect(gap - GAP, top, GAP * 2, bottom - top);
    ctx.fillStyle = '#2f8f5c'; ctx.fillRect(gap - GAP - 1, top, 2, bottom - top); ctx.fillRect(gap + GAP - 1, top, 2, bottom - top);
  }

  function drawWave(w) {
    const y = Math.round(w.y);
    for (let x = 16; x < RIGHT; x += 6) {
      if (x + 6 > w.gap - GAP && x < w.gap + GAP) continue;
      const up = 11 + (calm ? 0 : Math.round(Math.sin(boss.clock * 9 + x * 0.35) * 2));
      box('#a87a37', x, y - up - 1, 6, up + 3); box('#d9a95c', x, y - up, 6, up); box('#f3d497', x, y - up, 6, 3); box('#fff0c8', x + 1, y - up, 3, 1); box('#bd8c45', x, y - 3, 6, 3);
    }
    for (const x of [w.gap - GAP, w.gap + GAP]) box('#a87a37', x - 1, y - 9, 2, 10);
  }

  // One big stone paw, sweeping round.
  function drawPaw() {
    const way = boss.left ? -1 : 1;
    const k = clamp(boss.t / 0.26, 0, 1);
    const a = Math.PI / 2 + way * (1.25 - k * 2.5);
    ctx.strokeStyle = 'rgba(255, 246, 214, 0.75)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(boss.x, middle(), REACH.x - 14, REACH.y - 14, 0, Math.min(a, Math.PI / 2 + way * 1.25), Math.max(a, Math.PI / 2 + way * 1.25)); ctx.stroke();
    paw(boss.x + Math.cos(a) * (REACH.x - 16), middle() + Math.sin(a) * (REACH.y - 16));
  }
  function paw(px, py) {
    const x = Math.round(px); const y = Math.round(py);
    box(LINE, x - 10, y - 8, 20, 15); box(LINE, x - 8, y - 10, 16, 18); box('#d9a95c', x - 9, y - 7, 18, 13); box('#d9a95c', x - 7, y - 9, 14, 16); box('#f0cb8a', x - 7, y - 9, 14, 3);
    for (const d of [-4, 2]) box('#9a6f35', x + d, y, 2, 6);
  }

  function draw() {
    const yawning = soft() || boss.mode === 'gone';
    const { image, w, h } = picture(yawning ? 'egy_sphinx_yawn' : 'egy_sphinx');
    const sunk = under();
    if (sunk >= 1) return;
    const rattle = !calm && boss.shake > 0 ? Math.round(Math.sin(boss.clock * 65) * 1.5) : 0;
    const breath = calm ? 0 : Math.sin(boss.clock * (yawning ? 3 : 2)) * (yawning ? 0.03 : 0.012);
    ctx.save();
    ctx.beginPath(); ctx.rect(boss.x - w, boss.y - h * 1.3, w * 2, h * 1.3 + 2); ctx.clip();
    if (walker.y < boss.y - DEEP + 6 && Math.abs(walker.x - boss.x) < w / 2) ctx.globalAlpha = 0.55; // seen through while the child is behind it
    ctx.translate(Math.round(boss.x) + rattle, Math.round(boss.y + sunk * h));
    ctx.scale(1, 1 + breath);
    if (boss.flash > 0) ctx.filter = 'brightness(1.7)';
    ctx.drawImage(image, -w / 2, -h, w, h);
    ctx.filter = 'none';
    ctx.restore();
    // The sand it lies in.
    const wide = w * 0.56 * (1 - sunk * 0.25);
    ctx.fillStyle = '#c99a4e'; ctx.beginPath(); ctx.ellipse(boss.x, boss.y + 1, wide, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f0cf90'; ctx.beginPath(); ctx.ellipse(boss.x, boss.y, wide - 3, 3, 0, 0, Math.PI * 2); ctx.fill();
    const top = Math.max(20, Math.round(boss.y - h + sunk * h));
    if (boss.mode === 'raise') paw(boss.x + (boss.left ? 1 : -1) * 34, boss.y - 22 - clamp(boss.t * 30, 0, 14));
    if (yawning) snore(boss.x + 20, top + 4);
    if (soft()) {
      const ax = Math.round(boss.x);
      const ay = Math.max(20, top - 12) + (calm ? 0 : Math.round(Math.sin(boss.clock * 8) * 2));
      for (let r = 0; r < 5; r++) box(LINE, ax - 6 + r, ay + r - 1, 13 - r * 2, 3);
      for (let r = 0; r < 5; r++) box('#ffd84a', ax - 5 + r, ay + r, 11 - r * 2, 1);
    }
  }

  // Three letter Zs floating up.
  function snore(x, y) {
    for (let i = 0; i < 3; i++) {
      const k = calm ? (i + 1) / 4 : (boss.clock * 0.5 + i / 3) % 1;
      const s = i === 1 ? 2 : 1;
      const zx = Math.round(x + k * 22); const zy = Math.round(y + 12 - k * 26);
      ctx.globalAlpha = Math.min(1, (1 - k) * 2.5);
      for (const [c, o] of [[LINE, 1], ['#ffffff', 0]]) { box(c, zx + o, zy + o, 5 * s, s); box(c, zx + 3 * s + o, zy + s + o, s, s); box(c, zx + 2 * s + o, zy + 2 * s + o, s, s); box(c, zx + s + o, zy + 3 * s + o, s, s); box(c, zx + o, zy + 4 * s + o, 5 * s, s); }
      ctx.globalAlpha = 1;
    }
  }

  // The stretch of floor each wave is rolling over, nearest the door first: [gap, top, bottom].
  function ways() {
    if (boss.mode === 'gather') return [[boss.gaps[0], 48, END]];
    return boss.waves.map((w, i) => [w.gap, Math.max(48, w.wait > 0 ? 48 : w.y), i ? Math.max(48, boss.waves[i - 1].y - 12) : END]);
  }

  function items() {
    const out = [];
    if (state.hp > 0 && ['raise', 'swipe'].includes(boss.mode)) out.push({ y: -3, draw: drawReach });
    if (state.hp > 0) for (const way of ways()) out.push({ y: -3, draw: () => drawWay(...way) });
    for (const w of boss.waves) if (w.wait <= 0) out.push({ y: w.y, draw: () => drawWave(w) });
    if (state.hp > 0 || boss.t < 3) out.push({ y: boss.y - 4, draw });
    if (state.hp > 0 && boss.mode === 'swipe') out.push({ y: boss.y + 60, draw: drawPaw });
    return out;
  }
  function drawOver() {
    for (const s of boss.grains) box(s.t % 0.2 < 0.1 ? '#f3d497' : '#d9a95c', Math.round(s.x), Math.round(s.y - s.z), 2, 2);
  }

  // For the combat button's aim: the way to it and how near it is, or null.
  function aim(reach) {
    if (state.hp <= 0 || under() > 0.5) return null;
    const dx = Math.max(boss.x - HALF - walker.x, 0, walker.x - boss.x - HALF);
    const dy = Math.max(boss.y - DEEP - walker.y, 0, walker.y - boss.y);
    const d = Math.hypot(dx, dy);
    return d <= reach ? { a: Math.atan2(boss.y - 20 - walker.y, boss.x - walker.x), d } : null;
  }
  // Every patch of danger, for the checks in tools/time-machine-checks: [x, y, width, height].
  const track = () => (['raise', 'swipe'].includes(boss.mode) ? [[boss.x - REACH.x, middle() - REACH.y, REACH.x * 2, REACH.y * 2]]
    : ways().flatMap(([gap, top, bottom]) => (bottom > top ? [[gap - GAP - 600, top - 8, 600, bottom - top + 8], [gap + GAP, top - 8, 600, bottom - top + 8]] : [])));
  return { update, hit, items, drawOver, aim, debug: () => ({ x: boss.x, y: boss.y, mode: boss.mode, hp: state.hp, t: boss.t, soft: soft(), open: open(), track: track(), gaps: boss.waves.map((w) => [w.gap, w.y]) }) };
}
