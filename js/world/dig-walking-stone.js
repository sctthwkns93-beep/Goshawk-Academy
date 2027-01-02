// The Walking Stone, the Stone Age boss of the Time Machine (project doc app/time-dig-stone-age.md). A great old
// standing stone that has had enough of standing. It hops at the child: a red circle shows where it will come
// down, so step off it. Its second hop shakes the ground: cracks are marked running out from it right to the
// walls, then burst open, so stand between them. After two hops it has shaken itself dizzy and wobbles: then
// it can be hit, up to three times. Halfway it gets cross: it is quicker, both hops crack the ground, and there
// are six cracks, not four.
// At the end it settles into the grass and stands still again, happy.
// There is always room between the cracks, but nowhere to hide from them (Scott, 28 Dec 2026). The same shape as
// createBoss in dig-boss.js, which dig-play.js can swap it for.
export const WALKER = { hits: 12, each: 3, coins: 24 };

const HALF = 24; // half its width, in pixels
const DEEP = 16; // and how far back its foot goes
const LAND = { x: 40, y: 30 }; // what it comes down on
const WIDE = 9; // half the width of a crack
const WOBBLE = 3.3; // seconds
const AIR = 0.55; // seconds in the air

export function createWalker({ ctx, W, H, walker, fits, picture, calm, play, puff, drop, hurt, state }) {
  const RIGHT = W * 16 - 16;
  const END = H * 16 - 16;
  const TOP = 48;
  const open = () => state.hp <= WALKER.hits / 2; // cross
  const boss = { x: W * 8, y: 104, z: 0, from: null, to: null, mode: 'wake', t: 0, flash: 0, shake: 0, taken: 0, clock: 0, done: 0, lines: [], at: null, bits: [] };
  const go = (mode) => { boss.mode = mode; boss.t = 0; };
  const soft = () => boss.mode === 'wobble'; // it can be hit
  const clamp = (v, low, high) => Math.max(low, Math.min(high, v));
  const warn = () => (open() ? 0.85 : 0.95); // how long a danger shows before it comes
  const shown = () => ['aim', 'hop'].includes(boss.mode);
  const middle = (p) => p.y - 6;
  const under = (x, y) => ((x - boss.to.x) / LAND.x) ** 2 + ((y - middle(boss.to)) / LAND.y) ** 2 < 1;
  const inside = (x, y, room) => Math.abs(x - boss.x) < HALF + room && y > boss.y - DEEP - room && y < boss.y + 2 + room;
  // How far a place is from the nearest crack.
  const fromCrack = (x, y) => Math.min(...boss.lines.map((a) => { const dx = x - boss.at.x; const dy = y - boss.at.y; const along = dx * Math.cos(a) + dy * Math.sin(a); return along < 0 ? Math.hypot(dx, dy) : Math.abs(dx * Math.sin(a) - dy * Math.cos(a)); }));

  function next() {
    if (boss.done >= 2) { boss.done = 0; boss.taken = 0; go('wobble'); play.on('bossCrash'); return; }
    boss.done += 1;
    boss.from = { x: boss.x, y: boss.y };
    boss.to = { x: clamp(walker.x, 16 + HALF + 4, RIGHT - HALF - 4), y: clamp(walker.y + 8, TOP + 34, END - 30) };
    go('aim');
    play.on('bossWarn');
  }

  // Down it comes, and the ground is marked where it will split.
  function thump(free) {
    Object.assign(boss, { x: boss.to.x, y: boss.to.y, z: 0 });
    if (free && under(walker.x, walker.y + 4)) hurt();
    boss.shake = 0.35;
    chips(14);
    puff(boss.x - HALF, boss.y, 4);
    puff(boss.x + HALF, boss.y, 4);
    play.on('bossLand');
    if (!open() && boss.done < 2) { go('rest'); return; }
    const count = open() ? 6 : 4;
    const first = Math.random() * Math.PI * 2;
    boss.at = { x: boss.x, y: middle(boss) };
    boss.lines = Array.from({ length: count }, (_, i) => first + (i * Math.PI * 2) / count);
    go('crack');
  }

  function update(dt, free) {
    boss.t += dt;
    boss.clock += dt;
    boss.flash = Math.max(0, boss.flash - dt);
    boss.shake = Math.max(0, boss.shake - dt);
    if (state.hp > 0) {
      if (boss.mode === 'wake' && boss.t > 1.6) next();
      else if (boss.mode === 'aim' && boss.t > warn()) { go('hop'); play.on('bossThrow'); }
      else if (boss.mode === 'hop') {
        const k = clamp(boss.t / AIR, 0, 1);
        boss.x = boss.from.x + (boss.to.x - boss.from.x) * k;
        boss.y = boss.from.y + (boss.to.y - boss.from.y) * k;
        boss.z = Math.sin(k * Math.PI) * 46;
        if (k >= 1) thump(free);
      } else if (boss.mode === 'crack' && boss.t > warn() + 0.15) { go('split'); play.on('bossCharge'); }
      else if (boss.mode === 'split') {
        if (free && boss.t < 0.3 && fromCrack(walker.x, walker.y + 4) < WIDE) hurt();
        if (boss.t > 0.55) go('rest');
      } else if (boss.mode === 'rest' && boss.t > (open() ? 0.25 : 0.45)) next();
      else if (soft() && boss.t > WOBBLE - (open() ? 0.3 : 0)) go('rest');
      else if (boss.mode === 'roar' && boss.t > 1.5) next();
      // Never left standing inside it: slid out to the nearer side, or down.
      if (boss.mode !== 'hop' && inside(walker.x, walker.y + 4, 0)) {
        const step = 110 * dt;
        const x = walker.x + (walker.x < boss.x ? -step : step);
        if (walker.y + 4 > boss.y - 5 && fits(walker.x, walker.y + step)) walker.y += step;
        else if (fits(x, walker.y)) walker.x = x;
        else if (fits(walker.x, walker.y + step)) walker.y += step;
      }
    }
    for (const s of boss.bits) { s.t += dt; s.x += s.vx * dt; s.z += s.vz * dt; s.vz -= 260 * dt; }
    boss.bits = boss.bits.filter((s) => s.z > 0 && s.t < 1);
  }

  // Bits of turf and stone thrown up round its foot.
  function chips(n) {
    for (let i = 0; i < n && boss.bits.length < 60; i++) { const way = Math.random() * 2 - 1; boss.bits.push({ x: boss.x + way * HALF, y: boss.y + 2, z: 2, vx: way * 55, vz: 50 + Math.random() * 60, t: 0, green: i % 2 }); }
  }

  // Swung at. It only feels it while it wobbles.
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
      chips(20);
      drop(boss.x, boss.y + 12, WALKER.coins);
      play.on('bossBeaten');
    } else if (before > WALKER.hits / 2 && open()) { go('roar'); boss.shake = 1.2; chips(20); play.on('bossCharge'); }
    else if (boss.taken >= WALKER.each) go('rest');
  }

  // ---------- Drawing ----------
  const LINE = '#2b2230';
  const box = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  const onFloor = (draw) => { ctx.save(); ctx.beginPath(); ctx.rect(16, TOP, W * 16 - 32, END - TOP); ctx.clip(); draw(); ctx.restore(); };

  // Where it is about to come down.
  function drawLand() {
    const k = boss.mode === 'hop' ? 1 : clamp(boss.t / warn(), 0, 1);
    onFloor(() => {
      ctx.fillStyle = `rgba(255, 86, 56, ${0.28 + 0.27 * k})`;
      ctx.beginPath(); ctx.ellipse(boss.to.x, middle(boss.to), LAND.x, LAND.y, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = `rgba(214, 40, 24, ${0.5 + 0.4 * k})`; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(boss.to.x, middle(boss.to), LAND.x * k, LAND.y * k, 0, 0, Math.PI * 2); ctx.stroke();
    });
  }

  // The cracks: first red lanes, then open ground with stone teeth along it.
  function drawCracks() {
    const split = boss.mode === 'split';
    const k = split ? 1 : clamp(boss.t / warn(), 0, 1);
    const fade = split ? clamp((0.55 - boss.t) / 0.2, 0, 1) : 1;
    onFloor(() => {
      ctx.globalAlpha = fade;
      for (const a of boss.lines) {
        ctx.save();
        ctx.translate(boss.at.x, boss.at.y);
        ctx.rotate(a);
        ctx.fillStyle = `rgba(255, 86, 56, ${split ? 0.4 : 0.28 + 0.27 * k})`; ctx.fillRect(0, -WIDE, 320, WIDE * 2);
        ctx.fillStyle = `rgba(214, 40, 24, ${0.45 + 0.4 * k})`; ctx.fillRect(0, -WIDE, 320, 1); ctx.fillRect(0, WIDE - 1, 320, 1);
        // A jagged line that grows along it.
        const thick = split ? 9 : 2;
        for (let x = 14, i = 0; x < (split ? 320 : 14 + 300 * k); x += 6, i++) { const y = [-2, 1, 3, 0, -3, 1][i % 6]; box('#4a3526', x, y - thick / 2, 7, thick); if (split) box('#22160f', x, y - 2, 7, 5); }
        ctx.restore();
      }
      if (split) for (const a of boss.lines) for (let d = 30, i = 0; d < 320; d += 20, i++) tooth(boss.at.x + Math.cos(a) * d, boss.at.y + Math.sin(a) * d + 4, 9 + (i % 3) * 3);
      ctx.globalAlpha = 1;
    });
  }
  // One spike of rock pushed up out of a crack.
  function tooth(px, py, tall) {
    const x = Math.round(px); const h = Math.round(tall * clamp(boss.t / 0.08, 0, 1)); const y = Math.round(py);
    for (let i = 0; i < h; i++) { const w = Math.round((i / tall) * 4); box(LINE, x - w - 1, y - h + i, w * 2 + 3, 1); box('#c8c6bb', x - w, y - h + i, w + 1, 1); box('#8f8d85', x + 1, y - h + i, w, 1); }
  }

  function draw() {
    const dizzy = soft();
    const { image, w, h } = picture(dizzy ? 'stn_walker_dizzy' : 'stn_walker');
    const end = boss.mode === 'gone' ? clamp((boss.t - 0.6) / 1.2, 0, 1) : 0; // settling into the grass
    const rattle = !calm && boss.shake > 0 ? Math.round(Math.sin(boss.clock * 65) * 1.5) : 0;
    // Its shadow stays on the ground while it is in the air.
    ctx.fillStyle = 'rgba(30, 24, 34, 0.28)';
    ctx.beginPath(); ctx.ellipse(boss.x, boss.y - 1, 28 - boss.z * 0.2, 7 - boss.z * 0.05, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    if (end) { ctx.beginPath(); ctx.rect(boss.x - w, boss.y - h * 1.3, w * 2, h * 1.3); ctx.clip(); }
    if (boss.mode !== 'hop' && walker.y < boss.y - 8 && walker.y > boss.y - h && Math.abs(walker.x - boss.x) < w / 2 + 4) ctx.globalAlpha = 0.5; // seen through while the child is behind it
    ctx.translate(Math.round(boss.x) + rattle, Math.round(boss.y - boss.z + end * 9));
    if (dizzy) ctx.rotate(Math.sin(boss.clock * 5) * (calm ? 0.04 : 0.11));
    const crouch = boss.mode === 'aim' ? clamp((boss.t - warn() + 0.35) / 0.35, 0, 1) * 0.12 : boss.mode === 'crack' ? clamp(1 - boss.t / 0.2, 0, 1) * 0.14 : 0;
    ctx.scale(1 + crouch * 0.6, 1 - crouch);
    if (boss.flash > 0) ctx.filter = 'brightness(1.6)';
    ctx.drawImage(image, -w / 2, -h, w, h);
    ctx.filter = 'none';
    ctx.restore();
    if (end) for (let x = -26; x < 27; x += 5) { box('#6f9a42', Math.round(boss.x + x), boss.y - 3 - (x % 2 ? 2 : 0), 2, 6); box('#8cb658', Math.round(boss.x + x + 2), boss.y - 2, 2, 5); }
    const top = Math.max(22, Math.round(boss.y - h));
    if (dizzy) {
      // Stars going round its head, and the arrow to say swing.
      for (let i = 0; i < 3; i++) { const a = (calm ? 0 : boss.clock * 4) + (i * Math.PI * 2) / 3; star(boss.x + Math.cos(a) * 24, top + 6 + Math.sin(a) * 5); }
      const ax = Math.round(boss.x);
      const ay = Math.max(20, top - 13) + (calm ? 0 : Math.round(Math.sin(boss.clock * 8) * 2));
      for (let r = 0; r < 5; r++) box(LINE, ax - 6 + r, ay + r - 1, 13 - r * 2, 3);
      for (let r = 0; r < 5; r++) box('#ffd84a', ax - 5 + r, ay + r, 11 - r * 2, 1);
    }
  }
  function star(px, py) {
    const x = Math.round(px); const y = Math.round(py);
    box(LINE, x - 3, y - 1, 7, 3); box(LINE, x - 1, y - 3, 3, 7); box('#ffd84a', x - 2, y, 5, 1); box('#ffd84a', x, y - 2, 1, 5); box('#fff3b0', x, y, 1, 1);
  }

  function items() {
    const out = [{ y: boss.mode === 'hop' ? 900 : boss.y - 4, draw }];
    if (state.hp > 0 && shown()) out.push({ y: -3, draw: drawLand });
    if (state.hp > 0 && ['crack', 'split'].includes(boss.mode)) out.push({ y: -3, draw: drawCracks });
    return out;
  }
  function drawOver() {
    for (const s of boss.bits) box(s.green ? '#6f9a42' : '#a9a79e', Math.round(s.x), Math.round(s.y - s.z), 2, 2);
  }

  // For the combat button's aim: the way to it and how near it is, or null.
  function aim(reach) {
    if (state.hp <= 0 || boss.mode === 'hop') return null;
    const dx = Math.max(boss.x - HALF - walker.x, 0, walker.x - boss.x - HALF);
    const dy = Math.max(boss.y - DEEP - walker.y, 0, walker.y - boss.y);
    const d = Math.hypot(dx, dy);
    return d <= reach ? { a: Math.atan2(boss.y - 12 - walker.y, boss.x - walker.x), d } : null;
  }
  // Every patch of danger, for the checks in tools/time-machine-checks: [x, y, width, height], and spots along the cracks.
  const track = () => (shown() ? [[boss.to.x - LAND.x, middle(boss.to) - LAND.y, LAND.x * 2, LAND.y * 2]] : []);
  const coal = () => (['crack', 'split'].includes(boss.mode) ? boss.lines.flatMap((a) => Array.from({ length: 24 }, (_, i) => ({ x: boss.at.x + Math.cos(a) * i * 9, y: boss.at.y + Math.sin(a) * i * 9 }))) : []);
  return { update, hit, items, drawOver, aim, debug: () => ({ x: boss.x, y: boss.y, mode: boss.mode, hp: state.hp, t: boss.t, soft: soft(), open: open(), track: track(), coal: coal() }) };
}
