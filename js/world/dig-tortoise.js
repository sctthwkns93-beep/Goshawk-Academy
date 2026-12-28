// The Tortoise, the Roman boss of the Time Dig (project doc app/time-dig-levels.md, "2. Romans"): a wall
// of marching shields. It marches after the child and swings only clang, until it stops for a rest and
// the soldiers lift the roof to peep out. Then it can be hit, up to three times, and each hit sends a
// shield spinning off. Halfway the whole roof bursts off: it is quicker, and throws spears, with a
// shadow where each will land. At the end the soldiers run away, and nobody is hurt.
// The same shape as createBoss in dig-boss.js, which dig-play.js can swap it for.
export const TORTOISE = { hits: 12, each: 3, coins: 20 };

const HALF = 40; // half its width that hurts or can be hit, in pixels
const DEEP = 26; // and how far up from its feet
const ROOF = 44; // the roof of shields starts this far up the picture
// The outermost ring of floor is safe (Scott, 28 Dec 2026): the Tortoise never steps on it and no spear
// lands there, so a child who runs to a wall can always get their breath back.
const RING = 32; // the inside edge of that ring at the left and right, in pixels
const FLIGHT = 1.1; // seconds a spear is in the air
const STUCK = 0.8; // and stands in the ground afterwards
// The five soldiers in the open picture: where the head and the legs of each are, [left, width],
// and how far the feet are above the bottom of the picture.
const SOLDIERS = [[[7, 14], [0, 12, 4]], [[21, 17], [22, 15, 1]], [[38, 20], [38, 20, 0]], [[59, 17], [60, 16, 1]], [[76, 14], [84, 12, 4]]];

export function createTortoise({ ctx, W, H, walker, fits, picture, calm, play, puff, drop, hurt, state }) {
  const half = TORTOISE.hits / 2;
  const boss = { x: (W * 16) / 2, y: 118, mode: 'wake', t: 0, flash: 0, shake: 0, taken: 0, clock: 0, lift: 0, open: state.hp <= half, spears: [], bits: [], runners: [], throwIn: 1, pause: 0 };
  const go = (mode) => { boss.mode = mode; boss.t = 0; };
  const soft = () => boss.mode === 'rest'; // it can be hit
  const near = (x, y, room) => Math.abs(x - boss.x) < HALF + room && y > boss.y - DEEP - room && y < boss.y + room;
  const clamp = (v, low, high) => Math.max(low, Math.min(high, v));

  function throwAt(x, y) {
    boss.spears.push({ x0: boss.x + (x < boss.x ? -20 : 20), y0: boss.y - 44, x: clamp(x, RING + 13, W * 16 - RING - 13), y: clamp(y, 84, H * 16 - RING - 7), t: 0 });
  }
  // A shield spinning off.
  function fling(x, y, way) {
    boss.bits.push({ x, y: Math.max(y, 84), z: 0, vx: way * (55 + Math.random() * 50), vy: (Math.random() - 0.6) * 40, vz: 120 + Math.random() * 60, a: 0, spin: way * (6 + Math.random() * 5), t: 0 });
  }

  function march(dt) {
    const speed = (boss.open ? 47 : 34) * dt;
    const dx = clamp(walker.x, RING + 48, W * 16 - RING - 48) - boss.x;
    const dy = clamp(walker.y + 12, 96, H * 16 - RING) - boss.y;
    const d = Math.hypot(dx, dy);
    if (d <= speed) return;
    boss.x += (dx / d) * speed;
    boss.y += (dy / d) * speed;
  }

  function update(dt, free) {
    boss.t += dt;
    boss.clock += dt;
    boss.flash = Math.max(0, boss.flash - dt);
    boss.shake = Math.max(0, boss.shake - dt);
    const up = soft() && !boss.open ? 1 : 0;
    boss.lift += clamp(up - boss.lift, -dt * 5, dt * 5);
    if (state.hp > 0) {
      if (boss.mode === 'wake' && boss.t > 1.6) go('march');
      else if (boss.mode === 'march') {
        boss.pause = Math.max(0, boss.pause - dt);
        if (!boss.pause) march(dt);
        if (boss.open) {
          boss.throwIn -= dt;
          if (boss.throwIn <= 0) { boss.throwIn = 1.2; throwAt(walker.x, walker.y + 6); play.on('bossThrow'); }
        }
        if (boss.t > (boss.open ? 3 : 3.4)) { go('halt'); play.on('bossWarn'); }
      } else if (boss.mode === 'halt' && boss.t > 0.6) {
        boss.taken = 0;
        go('rest');
        // One last throw before they have to stop for breath: at the child and to both sides.
        if (boss.open) { for (const off of [-46, 0, 46]) throwAt(walker.x + off, walker.y + 6); play.on('bossThrow'); }
      } else if (soft() && boss.t > 3.2) go('close');
      else if (boss.mode === 'close' && boss.t > 1) { boss.throwIn = 0.9; go('march'); }
      else if (boss.mode === 'burst' && boss.t > 1.6) { boss.throwIn = 0.9; go('march'); }
      if (free && boss.mode === 'march' && near(walker.x, walker.y + 4, 1)) { hurt(); boss.pause = 1.1; } // then it stands still, so a cornered child can get away
      // Never left standing inside it: slid out to the nearer side, or up or down from a corner.
      if (near(walker.x, walker.y + 4, 0)) {
        const step = 90 * dt;
        const x = walker.x + (walker.x < boss.x ? -step : step);
        const y = walker.y + (walker.y + 4 < boss.y - DEEP / 2 ? -step : step);
        if (fits(x, walker.y)) walker.x = x; else if (fits(walker.x, y)) walker.y = y;
      }
    }
    for (const s of boss.spears) {
      const before = s.t;
      s.t += dt;
      if (before >= FLIGHT || s.t < FLIGHT) continue;
      puff(s.x, s.y - 1, 3);
      play.on('bossLand');
      if (free && state.hp > 0 && Math.hypot(walker.x - s.x, walker.y + 6 - s.y) < 12) hurt();
    }
    boss.spears = boss.spears.filter((s) => s.t < FLIGHT + STUCK);
    for (const b of boss.bits) {
      b.t += dt;
      b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.vz -= 300 * dt; b.a += b.spin * dt;
      if (b.x < 26 || b.x > W * 16 - 26) { b.x = clamp(b.x, 26, W * 16 - 26); b.vx *= -0.7; } // off the walls
      if (b.z < 0) { b.z = 0; b.vz *= -0.4; b.vx *= 0.5; b.vy *= 0.5; b.spin *= 0.5; }
    }
    boss.bits = boss.bits.filter((b) => b.t < 1.5);
    for (const r of boss.runners) { r.t += dt; if (r.t > r.wait) { r.x += r.vx * dt; r.y += r.vy * dt; } }
    boss.runners = boss.runners.filter((r) => r.t < 2.1);
  }

  // Swung at. Only hurts it while the soldiers are resting.
  function hit(power) {
    if (state.hp <= 0) return;
    if (!soft()) { play.on('bossClang'); return; }
    state.hp = Math.max(0, state.hp - power);
    boss.taken += 1;
    boss.flash = 0.16;
    boss.shake = 0.25;
    const way = walker.x < boss.x ? -1 : 1;
    puff(boss.x + way * 30, boss.y - 18, 4);
    fling(boss.x + way * 28, boss.y - 14, way);
    play.on('bossHit', state.hp);
    if (state.hp <= 0) {
      go('gone');
      boss.spears = [];
      for (let i = 0; i < 6; i++) { fling(boss.x - 40 + i * 16, boss.y - 12, i < 3 ? -1 : 1); puff(boss.x + (Math.random() - 0.5) * 84, boss.y - Math.random() * 45, 5); }
      boss.runners = SOLDIERS.map((_, i) => ({ i, x: boss.x - 40 + i * 20, y: boss.y, vx: [-105, -80, 25, 80, 105][i], vy: [12, -45, -85, -45, 12][i], wait: 0.25 + (i % 3) * 0.12, t: 0 }));
      drop(boss.x, boss.y - 10, TORTOISE.coins);
      play.on('bossBeaten');
    } else if (!boss.open && state.hp <= half) {
      boss.open = true;
      go('burst');
      boss.shake = 0.6;
      for (let i = 0; i < 7; i++) fling(boss.x - 42 + i * 14, boss.y - 46, i < 3 ? -1 : i > 3 ? 1 : way);
      puff(boss.x, boss.y - 50, 12);
      play.on('bossCrash');
    } else if (boss.taken >= TORTOISE.each) go('close');
  }

  function draw() {
    const shut = picture('rom_tortoise');
    const bare = picture('rom_tortoise_open');
    const walking = boss.mode === 'march';
    const rattle = calm ? 0 : boss.shake > 0 || boss.mode === 'halt' ? Math.round(Math.sin(boss.clock * 70) * 1.5) : 0;
    const bob = calm ? 0 : Math.round(Math.abs(Math.sin(boss.clock * (walking ? (boss.open ? 11 : 7) : 3))) * (walking ? 2 : 1));
    const x = Math.round(boss.x - shut.w / 2) + rattle;
    const foot = Math.round(boss.y);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath(); ctx.ellipse(boss.x, boss.y - 2, 47, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    // Seen through while the child is behind it, so they never lose themselves.
    if (walker.y < boss.y - DEEP + 4 && walker.y > boss.y - 88 && Math.abs(walker.x - boss.x) < 50) ctx.globalAlpha = 0.55;
    if (boss.flash > 0) ctx.filter = 'brightness(1.8)';
    if (boss.open || boss.lift > 0) ctx.drawImage(bare.image, x, foot - bare.h - bob, bare.w, bare.h);
    else ctx.drawImage(shut.image, x, foot - shut.h - bob, shut.w, shut.h);
    // The roof, held up over the soldiers' heads while they peep out.
    if (!boss.open && boss.lift > 0) {
      const tall = shut.h - ROOF;
      ctx.drawImage(shut.image, 0, 0, shut.image.width, (shut.image.height * tall) / shut.h, x, foot - shut.h - bob - Math.round(boss.lift * 17), shut.w, tall);
    }
    ctx.restore();
    // Out of breath: drops of sweat, so it is plain that now is the time to swing.
    if (soft()) {
      const top = foot - (boss.open ? 66 : 92);
      for (let i = 0; i < 4; i++) {
        const k = calm ? 0.4 : (boss.clock * 1.4 + i * 0.27) % 1;
        const side = i % 2 ? 1 : -1;
        const sx = Math.round(boss.x + side * (34 + k * 14));
        const sy = Math.round(top + 12 + (i > 1 ? 9 : 0) - Math.sin(k * Math.PI) * 7);
        ctx.fillStyle = '#2b2230'; ctx.fillRect(sx - 2, sy - 2, 5, 6);
        ctx.fillStyle = '#7fd4f2'; ctx.fillRect(sx - 1, sy - 1, 3, 4);
        ctx.fillStyle = '#e4f8fb'; ctx.fillRect(sx - 1, sy, 1, 2);
      }
      ctx.fillStyle = '#ffd84a'; // and an arrow above
      const ay = top - 9 + (calm ? 0 : Math.round(Math.sin(boss.clock * 8) * 2));
      for (let r = 0; r < 5; r++) { ctx.fillStyle = '#2b2230'; ctx.fillRect(boss.x - 6 + r, ay + r - 1, 13 - r * 2, 3); }
      for (let r = 0; r < 5; r++) { ctx.fillStyle = '#ffd84a'; ctx.fillRect(boss.x - 5 + r, ay + r, 11 - r * 2, 1); }
    }
  }

  // One soldier running off: his head and his legs from the picture.
  function drawRunner(r) {
    const { image, w, h } = picture('rom_tortoise_open');
    const k = image.width / w;
    const [[hx, hw], [lx, lw, up]] = SOLDIERS[r.i];
    const bob = calm ? 0 : Math.round(Math.abs(Math.sin(r.t * 16 + r.i)) * 3);
    const y = Math.round(r.y) - bob;
    ctx.globalAlpha = Math.min(1, (2.1 - r.t) * 3);
    ctx.drawImage(image, lx * k, (h - 7 - up) * k, lw * k, 7 * k, Math.round(r.x - lw / 2), y - 7, lw, 7);
    ctx.fillStyle = '#2b2230'; ctx.fillRect(Math.round(r.x) - 6, y - 15, 12, 10);
    ctx.fillStyle = '#b13a2f'; ctx.fillRect(Math.round(r.x) - 5, y - 15, 10, 9);
    ctx.drawImage(image, hx * k, 0, hw * k, 19 * k, Math.round(r.x - hw / 2), y - 32, hw, 19);
    ctx.globalAlpha = 1;
  }

  function drawSpear(x, y, a) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.rotate(a);
    ctx.fillStyle = '#2b2230'; ctx.fillRect(-25, -2, 26, 4); // its point is at 0, 0
    ctx.fillStyle = '#a5693a'; ctx.fillRect(-24, -1, 17, 2);
    ctx.fillStyle = '#cfd8e2'; ctx.fillRect(-7, -1, 7, 2);
    ctx.fillStyle = '#8f9aa8'; ctx.fillRect(-9, -2, 3, 4);
    ctx.restore();
  }

  function items() {
    const out = [];
    if (state.hp > 0) out.push({ y: boss.y - 4, draw });
    for (const r of boss.runners) out.push({ y: r.y, draw: () => drawRunner(r) });
    for (const s of boss.spears) {
      const k = s.t / FLIGHT;
      if (k >= 1) { out.push({ y: s.y, draw: () => drawSpear(s.x, s.y, 1.25) }); continue; }
      // Its shadow marks where it will land.
      out.push({ y: 0, draw: () => { ctx.fillStyle = `rgba(40, 10, 10, ${0.2 + k * 0.35})`; ctx.beginPath(); ctx.ellipse(s.x, s.y, 6 + k * 6, 3 + k * 2.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#ff6b4a'; ctx.lineWidth = 1; ctx.stroke(); } });
    }
    return out;
  }
  function drawOver() {
    for (const s of boss.spears) {
      const k = s.t / FLIGHT;
      if (k >= 1) continue;
      const at = (n) => [s.x0 + (s.x - s.x0) * n, s.y0 + (s.y - s.y0) * n - Math.sin(Math.PI * n) * 46];
      const [x, y] = at(k);
      const [nx, ny] = at(k + 0.02);
      drawSpear(x, y, Math.atan2(ny - y, nx - x));
    }
    const { image, w, h } = picture('rom_shield');
    for (const b of boss.bits) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, (1.5 - b.t) * 3);
      ctx.translate(Math.round(b.x), Math.round(b.y - b.z - h / 2));
      if (!calm) ctx.rotate(b.a);
      ctx.drawImage(image, -w / 2, -h / 2, w, h);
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
  return { update, hit, items, drawOver, aim, debug: () => ({ x: boss.x, y: boss.y, mode: boss.mode, hp: state.hp, t: boss.t, soft: soft(), open: boss.open, coal: boss.spears.filter((s) => s.t < FLIGHT).map((s) => ({ x: s.x, y: s.y, t: s.t / FLIGHT })) }) };
}
