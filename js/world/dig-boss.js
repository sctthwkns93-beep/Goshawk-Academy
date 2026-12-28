// The Grumpy Steam Engine, the Victorian boss of the Time Machine (project doc app/time-dig-levels.md,
// step 5). It lines itself up with the child, flashes its lamps, then charges down the room into the
// wall. While it is stuck there it can be hit, up to three times, before it reverses back. In the
// second half of the fight it also throws coal, and everything is quicker. One picture: all the
// movement is drawn here in code.
// dig-play.js makes one for a room with a boss ({ hp } kept on room.boss) and shares its helpers.
export const BOSS = { hits: 10, each: 3, coins: 15 };

const HALF = 33; // half its width that hurts or can be hit, in pixels
const DEEP = 30; // and how far up from its wheels
const TOP = 122; // where its wheels stand at the top of the room, and at the wall it runs into
const WALL = 222;

export function createBoss({ ctx, W, walker, fits, picture, calm, play, puff, drop, hurt, state }) {
  const boss = { x: (W * 16) / 2, y: TOP, mode: 'wake', t: 0, flash: 0, shake: 0, taken: 0, clock: 0, smoke: [], coal: [], throwIn: 1.2, puffIn: 0 };
  const angry = () => state.hp <= BOSS.hits / 2;
  const go = (mode) => { boss.mode = mode; boss.t = 0; };
  const near = (x, y, room) => Math.abs(x - boss.x) < HALF + room && y > boss.y - DEEP - room && y < boss.y + room;

  function update(dt, free) {
    boss.t += dt;
    boss.clock += dt;
    boss.flash = Math.max(0, boss.flash - dt);
    boss.shake = Math.max(0, boss.shake - dt);
    if (state.hp > 0) {
      const quick = angry() ? 1.35 : 1;
      if (boss.mode === 'wake' && boss.t > 1.6) go('aim');
      else if (boss.mode === 'aim') {
        // Rolls sideways until it is above the child.
        const to = Math.max(16 + HALF + 7, Math.min(W * 16 - 23 - HALF, walker.x));
        const step = 46 * quick * dt;
        boss.x += Math.max(-step, Math.min(step, to - boss.x));
        if (boss.t > 1.5 / quick && (Math.abs(to - boss.x) < 10 || boss.t > 3.2)) { go('warn'); play.on('bossWarn'); }
      } else if (boss.mode === 'warn' && boss.t > (angry() ? 0.75 : 0.95)) { go('charge'); play.on('bossCharge'); }
      else if (boss.mode === 'charge') {
        boss.y += 175 * quick * dt;
        if (Math.random() < 0.5) puff(boss.x + (Math.random() - 0.5) * 60, boss.y - 2, 1);
        if (boss.y >= WALL) { boss.y = WALL; boss.taken = 0; boss.shake = 0.5; go('stuck'); puff(boss.x, WALL - 2, 10); play.on('bossCrash'); }
      } else if (boss.mode === 'stuck' && boss.t > 3) go('back');
      else if (boss.mode === 'back') {
        boss.y -= 62 * quick * dt;
        if (boss.y <= TOP) { boss.y = TOP; go('aim'); }
      }
      // Coal, lobbed at where the child is standing.
      if (angry() && (boss.mode === 'aim' || boss.mode === 'back')) {
        boss.throwIn -= dt;
        if (boss.throwIn <= 0) {
          boss.throwIn = 1.15;
          boss.coal.push({ x0: boss.x, y0: boss.y - 80, x: walker.x, y: walker.y + 6, t: 0 });
          play.on('bossThrow');
        }
      }
      if (free && boss.mode !== 'stuck' && boss.mode !== 'wake' && near(walker.x, walker.y + 4, 2)) hurt(boss.x, boss.y - 14);
      // Never left standing inside it: slid out to the nearer side.
      if (near(walker.x, walker.y + 4, 0)) {
        const x = walker.x + (walker.x < boss.x ? -1 : 1) * 90 * dt;
        if (fits(x, walker.y)) walker.x = x;
      }
    }
    for (const c of boss.coal) {
      c.t += dt / 1.05;
      if (c.t < 1 || c.done) continue;
      c.done = true;
      puff(c.x, c.y - 3, 5);
      play.on('bossLand');
      if (free && Math.hypot(walker.x - c.x, walker.y + 6 - c.y) < 13) hurt(c.x, c.y);
    }
    boss.coal = boss.coal.filter((c) => !c.done);
    // Chimney smoke, thicker the crosser it gets.
    boss.puffIn -= dt;
    if (boss.puffIn <= 0 && !calm && state.hp > 0) {
      boss.puffIn = 0.12 + 0.35 * (state.hp / BOSS.hits);
      boss.smoke.push({ x: boss.x, y: boss.y - 88, t: 0, r: 3 + Math.random() * 3 });
    }
    for (const s of boss.smoke) { s.t += dt; s.y -= 16 * dt; s.x += 9 * dt; }
    boss.smoke = boss.smoke.filter((s) => s.t < 1.3);
  }

  // Swung at. Only hurts it while it is stuck.
  function hit(power) {
    if (state.hp <= 0) return;
    if (boss.mode !== 'stuck') { play.on('bossClang'); return; }
    state.hp = Math.max(0, state.hp - power);
    boss.taken += 1;
    boss.flash = 0.16;
    boss.shake = 0.25;
    puff(boss.x + (walker.x < boss.x ? -26 : 26), boss.y - 16, 4);
    play.on('bossHit', state.hp);
    if (state.hp <= 0) {
      go('gone');
      boss.coal = [];
      for (let i = 0; i < 6; i++) puff(boss.x + (Math.random() - 0.5) * 70, boss.y - Math.random() * 70, 7);
      drop(boss.x, boss.y - 10, BOSS.coins);
      play.on('bossBeaten');
    } else if (boss.taken >= BOSS.each) go('back');
  }

  const lamp = (x, y, r, a) => {
    const g = ctx.createRadialGradient(x, y, 1, x, y, r);
    g.addColorStop(0, `rgba(255, 244, 170, ${a})`);
    g.addColorStop(1, 'rgba(255, 210, 90, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  };

  function draw() {
    const { image, w, h } = picture('vic_steam_engine');
    const moving = ['aim', 'charge', 'back'].includes(boss.mode);
    const rattle = calm ? 0 : boss.shake > 0 || boss.mode === 'warn' ? Math.round(Math.sin(boss.clock * 70) * 1.5) : 0;
    const bob = calm ? 0 : Math.round(Math.abs(Math.sin(boss.clock * (moving ? 14 : 5))) * (moving ? 1.5 : 1));
    const left = Math.round(boss.x - w / 2) + rattle;
    const top = Math.round(boss.y - h) - bob;
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath(); ctx.ellipse(boss.x, boss.y - 2, 39, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    if (boss.flash > 0) ctx.filter = 'brightness(1.8)';
    ctx.drawImage(image, left, top, w, h);
    ctx.restore();
    // The lamps are its eyes: they flash before a charge.
    if (boss.mode === 'warn' && (calm || Math.floor(boss.t * 9) % 2 === 0)) for (const x of [24, 55.5]) lamp(left + x, top + 34, 19, 0.95);
    if (boss.mode === 'charge') for (const x of [24, 55.5]) lamp(left + x, top + 34, 15, 0.8);
    // Stars going round while it is stuck.
    if (boss.mode === 'stuck') {
      for (let i = 0; i < 4; i++) {
        const a = (calm ? 0 : boss.clock * 4) + (i * Math.PI) / 2;
        const x = Math.round(boss.x + Math.cos(a) * 26);
        const y = Math.round(top + 14 + Math.sin(a) * 6);
        ctx.fillStyle = '#2b2230'; ctx.fillRect(x - 3, y - 1, 7, 3); ctx.fillRect(x - 1, y - 3, 3, 7);
        ctx.fillStyle = '#ffd84a'; ctx.fillRect(x - 2, y, 5, 1); ctx.fillRect(x, y - 2, 1, 5);
      }
    }
  }

  function items() {
    const out = [];
    if (state.hp > 0) out.push({ y: boss.y - 4, draw });
    for (const c of boss.coal) {
      // Its shadow marks where it will land.
      out.push({ y: 0, draw: () => { ctx.fillStyle = `rgba(40, 10, 10, ${0.2 + c.t * 0.35})`; ctx.beginPath(); ctx.ellipse(c.x, c.y, 6 + c.t * 6, 3 + c.t * 2.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#ff6b4a'; ctx.lineWidth = 1; ctx.stroke(); } });
    }
    return out;
  }
  function drawOver() {
    for (const c of boss.coal) {
      const x = Math.round(c.x0 + (c.x - c.x0) * c.t);
      const y = Math.round(c.y0 + (c.y - c.y0) * c.t - Math.sin(Math.PI * c.t) * 34);
      ctx.fillStyle = '#17141c'; ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#4c4857'; ctx.beginPath(); ctx.arc(x, y, 4.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#7d788a'; ctx.fillRect(x - 3, y - 3, 3, 2);
    }
    for (const s of boss.smoke) {
      const k = s.t / 1.3;
      ctx.globalAlpha = (1 - k) * 0.75;
      ctx.fillStyle = angry() ? '#6d6773' : '#b9b5bf';
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r * (1 + k * 1.6), 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // For the combat button's aim: the way to it and how near it is, or null.
  function aim(reach) {
    if (state.hp <= 0) return null;
    const dx = Math.max(boss.x - HALF - walker.x, 0, walker.x - boss.x - HALF);
    const dy = Math.max(boss.y - DEEP - walker.y, 0, walker.y - boss.y);
    const d = Math.hypot(dx, dy);
    return d <= reach ? { a: Math.atan2(boss.y - 14 - walker.y, boss.x - walker.x), d } : null;
  }
  return { update, hit, items, drawOver, aim, debug: () => ({ x: boss.x, y: boss.y, mode: boss.mode, hp: state.hp, t: boss.t, coal: boss.coal.map((c) => ({ x: c.x, y: c.y, t: c.t })) }) };
}
