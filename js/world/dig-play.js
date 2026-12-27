// The action in the Time Dig: breaking things, fighting, coins and hearts (project doc
// app/time-dig-levels.md, step 3). The engine makes one for a room it is given `play` for, and calls
// update, items, drawOver and tap. Tap a thing or an enemy once: the character walks over and keeps
// swinging the feather duster until it is done, or until the child taps somewhere else.
//
// play (from js/screens/world.js): { visit: { hearts, coins }, paused(), on(what, data) }.
// What is broken and who is beaten is kept on the room's own props (gone) and room.foes, so it stays
// that way for the rest of the visit.

const TILE = 16;
const HIT_AT = 0.14; // seconds into a swing when it lands
const SWING = 0.42; // a whole swing
const REACH = 21; // how near an enemy must be, in pixels
const TOUCH = 10; // an enemy this near takes a heart
const SAFE = 1.6; // seconds of safety after losing a heart, and on coming into a room

// hits: swings needed. coins: the fewest and most inside.
export const BREAKABLES = {
  vic_crate: { hits: 2, broken: 'vic_crate_broken', coins: [1, 2] },
  vic_coal: { hits: 2, broken: 'vic_coal_broken', coins: [0, 1] },
  vic_desk: { hits: 3, broken: 'vic_desk_broken', coins: [1, 3] },
};

// How each enemy behaves. sees: how near the child must be before it comes over, in pixels.
export const FOES = {
  soot: { picture: 'vic_soot', hits: 2, speed: 30, sees: 105, hop: 5, coins: [2, 3] },
  ink: { picture: 'vic_ink', hits: 3, speed: 17, sees: 90, hop: 1, coins: [3, 4] },
  mouse: { picture: 'vic_mouse', hits: 2, speed: 68, sees: 120, hop: 0, coins: [2, 4], dashes: true },
};

const between = ([a, b]) => a + Math.floor(Math.random() * (b - a + 1));

export function createDigPlay({ ctx, W, H, walker, walkable, fits, findPath, placed, room, picture, clearTiles, calm, play }) {
  const { visit } = play;
  const foes = room.foes || [];
  for (const f of foes) Object.assign(f, { rest: 0.8 + Math.random(), stun: 0, kx: 0, ky: 0, flash: 0, path: [], think: 0, clock: Math.random() * 6 });
  let target = null; // { prop } or { foe }
  let replan = 0;
  let swing = null; // { t, done, dx, dy }
  let safe = SAFE;
  let coins = [];
  let smoke = [];
  let over = false;
  let flicker = false; // safe because a heart was lost, not from just coming in

  const tileOf = (v) => Math.floor(v / TILE);
  const middle = (t) => t * TILE + TILE / 2;
  const things = placed.filter((p) => BREAKABLES[p.name] && !p.gone);
  for (const p of things) { p.shake = 0; if (p.src.left === undefined) p.src.left = BREAKABLES[p.name].hits; }
  const boxOf = (p) => ({ x: p.px, y: p.py, w: p.def.w, h: p.def.h });

  // ---------- Tapping ----------
  function tap(x, y) {
    if (over) return false;
    // An enemy first, with room to spare for small fingers and because it is moving.
    const foe = foes.map((f) => ({ f, d: Math.hypot(x - f.x, y - (f.y - 6)) })).filter((o) => o.d < 17).sort((a, b) => a.d - b.d)[0];
    if (foe) { target = { foe: foe.f }; replan = 0; return true; }
    const hit = things.filter((p) => !p.gone).filter((p) => { const b = boxOf(p); return x >= b.x - 2 && x < b.x + b.w + 2 && y >= b.y - 2 && y < b.y + b.h + 2; })
      .sort((a, b) => b.sortY - a.sortY)[0];
    if (hit) { target = { prop: hit }; replan = 0; return true; }
    target = null;
    return false;
  }

  // The nearest floor tile beside a thing, and the way there.
  function wayTo(p) {
    const from = { x: tileOf(walker.x), y: tileOf(walker.y) };
    let best = null;
    for (const [tx, ty] of p.tiles) {
      for (const [dx, dy] of [[0, 1], [-1, 0], [1, 0], [0, -1]]) {
        const to = { x: tx + dx, y: ty + dy };
        if (!walkable(to.x, to.y)) continue;
        const path = findPath(from, to);
        if (path && (!best || path.length < best.length)) best = path;
      }
    }
    return best;
  }
  const beside = (p) => p.tiles.some(([tx, ty]) => Math.abs(tileOf(walker.x) - tx) + Math.abs(tileOf(walker.y) - ty) === 1);
  const walk = (path) => { walker.path = path.map((t) => ({ x: middle(t.x), y: middle(t.y) })); };

  function chase(dt) {
    if (!target || swing) return;
    replan -= dt;
    if (target.prop) {
      const p = target.prop;
      if (p.gone) { target = null; return; }
      if (!walker.path.length && beside(p)) { startSwing(p.px + p.def.w / 2, p.py + p.def.h - 8); return; }
      if (walker.path.length || replan > 0) return;
      replan = 0.3;
      const path = wayTo(p);
      if (path && path.length) walk(path); else if (!path) target = null;
      return;
    }
    const f = target.foe;
    if (!foes.includes(f)) { target = null; return; }
    if (Math.hypot(f.x - walker.x, f.y - walker.y) <= REACH) { walker.path = []; startSwing(f.x, f.y); return; }
    if (replan > 0) return;
    replan = 0.18;
    const path = findPath({ x: tileOf(walker.x), y: tileOf(walker.y) }, { x: tileOf(f.x), y: tileOf(f.y) });
    if (path && path.length > 1) walk(path.slice(0, -1));
    else if (path) walker.path = [{ x: f.x, y: f.y }].filter((q) => fits(q.x, q.y));
  }

  function startSwing(x, y) {
    const dx = x - walker.x;
    const dy = y - walker.y;
    walker.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    swing = { t: 0, done: false, a: Math.atan2(dy, dx), at: target };
    play.on('swing');
  }

  function land() {
    const { prop, foe } = swing.at;
    if (prop && !prop.gone) {
      prop.src.left -= 1;
      prop.shake = 0.25;
      puff(prop.px + prop.def.w / 2, prop.py + prop.def.h / 2, 3);
      if (prop.src.left > 0) { play.on('knock'); return; }
      prop.gone = true;
      prop.src.gone = true;
      clearTiles(prop.tiles);
      puff(prop.px + prop.def.w / 2, prop.py + prop.def.h / 2, 7);
      drop(prop.px + prop.def.w / 2, prop.py + prop.def.h - 4, between(BREAKABLES[prop.name].coins));
      play.on('break', prop.name);
      target = null;
    } else if (foe && foes.includes(foe)) {
      const d = Math.hypot(foe.x - walker.x, foe.y - walker.y) || 1;
      if (d > REACH + 8) return; // it got away
      foe.hp -= 1;
      foe.flash = 0.18;
      foe.stun = 0.55;
      foe.path = [];
      foe.kx = ((foe.x - walker.x) / d) * 95;
      foe.ky = ((foe.y - walker.y) / d) * 95;
      if (foe.hp > 0) { play.on('hit', foe.kind); return; }
      foes.splice(foes.indexOf(foe), 1);
      puff(foe.x, foe.y - 4, 12);
      drop(foe.x, foe.y, between(FOES[foe.kind].coins));
      play.on('beaten', foe.kind);
      target = null;
    }
  }

  // ---------- Enemies ----------
  function moveFoe(f, dt) {
    f.clock += dt;
    f.flash = Math.max(0, f.flash - dt);
    if (Math.abs(f.kx) + Math.abs(f.ky) > 4) {
      const x = f.x + f.kx * dt;
      const y = f.y + f.ky * dt;
      if (fits(x, f.y)) f.x = x;
      if (fits(f.x, y)) f.y = y;
      f.kx *= Math.exp(-9 * dt);
      f.ky *= Math.exp(-9 * dt);
    }
    if (f.stun > 0) { f.stun -= dt; return; }
    const kind = FOES[f.kind];
    const away = Math.hypot(walker.x - f.x, walker.y - f.y);
    f.rest -= dt;
    f.think -= dt;
    if (kind.dashes ? f.rest <= 0 && !f.path.length : f.think <= 0) {
      f.think = 0.45;
      const from = { x: tileOf(f.x), y: tileOf(f.y) };
      const after = away < kind.sees && Math.random() < (kind.dashes ? 0.65 : 1);
      if (after || f.rest <= 0) {
        const to = after ? { x: tileOf(walker.x), y: tileOf(walker.y) } : somewhere(from);
        const path = to && findPath(from, to);
        f.path = path ? path.slice(0, kind.dashes ? 5 : after ? 40 : 4).map((t) => ({ x: middle(t.x), y: middle(t.y) })) : [];
        f.rest = kind.dashes ? 1 + Math.random() * 0.9 : 1.5 + Math.random() * 2;
      }
    }
    const next = f.path[0];
    f.going = Boolean(next);
    if (!next) return;
    if (kind.dashes && f.rest > 0) f.rest = Math.max(f.rest, 0.7); // rests after a dash, not during it
    const dx = next.x - f.x;
    const dy = next.y - f.y;
    const d = Math.hypot(dx, dy);
    if (Math.abs(dx) > 2) f.left = dx < 0;
    const step = kind.speed * dt * (kind.hop ? 0.5 + Math.abs(Math.sin(f.clock * 7)) : 1);
    if (d <= step) { f.x = next.x; f.y = next.y; f.path.shift(); } else { f.x += (dx / d) * step; f.y += (dy / d) * step; }
    // Two enemies do not stand in the same place.
    for (const o of foes) {
      const gap = Math.hypot(o.x - f.x, o.y - f.y);
      if (o === f || gap > 13 || gap === 0) continue;
      const x = f.x + ((f.x - o.x) / gap) * 20 * dt;
      const y = f.y + ((f.y - o.y) / gap) * 20 * dt;
      if (fits(x, y)) { f.x = x; f.y = y; }
    }
  }
  function somewhere(from) {
    for (let i = 0; i < 12; i++) {
      const to = { x: from.x + Math.floor(Math.random() * 7) - 3, y: from.y + Math.floor(Math.random() * 7) - 3 };
      // Never into a doorway.
      if (to.x > 1 && to.y > 3 && to.x < W - 2 && to.y < H - 2 && walkable(to.x, to.y)) return to;
    }
    return null;
  }

  function touchFoes() {
    if (safe > 0 || over) return;
    const f = foes.find((o) => o.stun <= 0 && Math.hypot(o.x - walker.x, o.y - walker.y) < TOUCH);
    if (!f) return;
    const d = Math.hypot(f.x - walker.x, f.y - walker.y) || 1;
    f.kx = ((f.x - walker.x) / d) * 130;
    f.ky = ((f.y - walker.y) / d) * 130;
    f.stun = 1.1;
    f.path = [];
    safe = SAFE;
    flicker = true;
    visit.hearts -= 1;
    play.on('hurt');
    if (visit.hearts > 0) return;
    over = true;
    target = null;
    walker.path = [];
    puff(walker.x, walker.y, 10);
    play.on('out');
  }

  // ---------- Coins and smoke ----------
  function drop(x, y, count) {
    for (let i = 0; i < count; i++) coins.push({ x, y, vx: (Math.random() - 0.5) * 60, vy: (Math.random() - 0.5) * 30, z: 0, vz: 70 + Math.random() * 40, t: 0 });
  }
  function puff(x, y, count) {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.random();
      smoke.push({ x, y, vx: Math.cos(a) * (12 + Math.random() * 20), vy: Math.sin(a) * (8 + Math.random() * 14) - 8, r: 2 + Math.random() * 3, t: 0, life: 0.45 + Math.random() * 0.35 });
    }
  }
  function moveCoins(dt) {
    for (const c of coins) {
      c.t += dt;
      c.z += c.vz * dt;
      c.vz -= 320 * dt;
      if (c.z < 0) { c.z = 0; c.vz *= -0.35; c.vx *= 0.4; c.vy *= 0.4; }
      if (c.t < 0.65) {
        if (fits(c.x + c.vx * dt, c.y)) c.x += c.vx * dt;
        if (fits(c.x, c.y + c.vy * dt)) c.y += c.vy * dt;
        continue;
      }
      // Then they fly to the child.
      const d = Math.hypot(walker.x - c.x, walker.y - c.y);
      const step = (60 + (c.t - 0.65) * 420) * dt;
      if (d <= step + 5) { c.got = true; visit.coins += 1; play.on('coin'); } else { c.x += ((walker.x - c.x) / d) * step; c.y += ((walker.y - c.y) / d) * step; }
    }
    coins = coins.filter((c) => !c.got);
  }

  function update(dt) {
    if (play.paused()) return;
    safe = Math.max(0, safe - dt);
    if (swing) {
      swing.t += dt;
      if (!swing.done && swing.t >= HIT_AT) { swing.done = true; land(); }
      if (swing.t >= SWING) swing = null;
    }
    if (!over) chase(dt);
    for (const f of [...foes]) moveFoe(f, dt);
    touchFoes();
    for (const p of things) p.shake = Math.max(0, p.shake - dt);
    moveCoins(dt);
    for (const s of smoke) { s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= Math.exp(-3 * dt); s.vy *= Math.exp(-3 * dt); }
    smoke = smoke.filter((s) => s.t < s.life);
  }

  // ---------- Drawing ----------
  function drawFoe(f) {
    const kind = FOES[f.kind];
    const { image, w, h } = picture(kind.picture);
    const beat = Math.abs(Math.sin(f.clock * (f.going ? 7 : 2.4)));
    const lift = calm || !f.going ? 0 : beat * kind.hop;
    // A squash and stretch as it lands and breathes; the mouse trembles just before it dashes.
    const sq = calm ? 0 : (f.going ? 0.1 : 0.04) * (beat - 0.5);
    const jitter = !calm && kind.dashes && !f.going && f.rest < 0.35 ? Math.round(Math.sin(f.clock * 60)) : 0;
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath(); ctx.ellipse(f.x, f.y + 6, w * 0.36 * (1 - lift * 0.03), 2.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.translate(Math.round(f.x) + jitter, Math.round(f.y + 7 - lift));
    ctx.scale((f.kind === 'mouse' && f.left === false ? -1 : 1) * (1 - sq), 1 + sq);
    if (f.flash > 0) ctx.filter = 'brightness(1.9)';
    ctx.drawImage(image, -w / 2, -h, w, h);
    ctx.restore();
    // Its hearts, once it has been hit.
    if (f.hp < kind.hits) {
      for (let i = 0; i < kind.hits; i++) {
        const x = Math.round(f.x - kind.hits * 2.5 + i * 5);
        ctx.fillStyle = '#2b2230';
        ctx.fillRect(x, Math.round(f.y - h + 1), 5, 4);
        ctx.fillStyle = i < f.hp ? '#ff6b6b' : '#5b5560';
        ctx.fillRect(x + 1, Math.round(f.y - h + 2), 3, 2);
      }
    }
  }

  // The feather duster, sweeping round in front of the character.
  function drawDuster() {
    const k = Math.min(1, swing.t / (SWING * 0.7));
    const a = swing.a - 1.25 + 2.5 * (1 - (1 - k) ** 2);
    ctx.save();
    ctx.translate(Math.round(walker.x), Math.round(walker.y - 1));
    ctx.rotate(a);
    ctx.fillStyle = '#2b2230'; ctx.fillRect(4, -1.5, 10, 3);
    ctx.fillStyle = '#b07a48'; ctx.fillRect(5, -0.5, 8, 1);
    for (const [x, y, r, c] of [[16, 0, 4.4, '#2b2230'], [20, 0, 4, '#2b2230'], [16, -1.4, 2.8, '#8fd3d0'], [16, 1.4, 2.8, '#6fbcb9'], [20, 0, 2.9, '#c9f0ec']]) {
      ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawCoin(c) {
    const x = Math.round(c.x);
    const y = Math.round(c.y - c.z + 4);
    const w = calm ? 5 : [5, 3, 1, 3][Math.floor(c.t * 10) % 4];
    ctx.fillStyle = '#2b2230'; ctx.fillRect(x - (w + 1) / 2 - 0.5, y - 4, w + 2, 7);
    ctx.fillStyle = '#ffc94d'; ctx.fillRect(x - (w - 1) / 2 - 0.5, y - 3, w, 5);
    ctx.fillStyle = '#fff0b0'; ctx.fillRect(x - (w - 1) / 2 - 0.5, y - 3, 1, 5);
  }

  // Everything that stands among the furniture: [{ y, draw }], sorted in by the engine.
  function items() {
    const out = foes.map((f) => ({ y: f.y + 8, draw: () => drawFoe(f) }));
    for (const p of placed) {
      if (!p.gone || !BREAKABLES[p.name]) continue;
      const { image, w, h } = picture(BREAKABLES[p.name].broken);
      // Flat on the floor, so anyone can walk over it.
      out.push({ y: p.sortY - TILE, draw: () => ctx.drawImage(image, Math.round(p.px + p.def.w / 2 - w / 2), Math.round(p.py + p.def.h - h), w, h) });
    }
    if (target) {
      const at = target.foe ? { x: target.foe.x, y: target.foe.y + 6, r: 11 } : { x: target.prop.px + target.prop.def.w / 2, y: target.prop.py + target.prop.def.h - 2, r: target.prop.def.w / 2 + 2 };
      out.push({ y: -1, draw: () => { ctx.strokeStyle = '#ffd84a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(at.x, at.y, at.r, at.r * 0.42, 0, 0, Math.PI * 2); ctx.stroke(); } });
    }
    for (const c of coins) out.push({ y: c.y + 8, draw: () => drawCoin(c) });
    if (swing) out.push({ y: walker.y + 8 + (walker.dir === 'up' ? -0.5 : 0.5), draw: drawDuster });
    return out;
  }
  function drawOver() {
    for (const s of smoke) {
      const k = s.t / s.life;
      ctx.globalAlpha = (1 - k) * 0.85;
      ctx.fillStyle = k < 0.35 ? '#ffffff' : '#d8d3de';
      ctx.beginPath(); ctx.arc(Math.round(s.x), Math.round(s.y), s.r * (1 + k * 1.3), 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  return {
    update, items, drawOver, tap,
    cancel() { target = null; },
    // The character flickers while it is safe after losing a heart (not on just coming in).
    hidden: () => !calm && flicker && safe > 0 && Math.floor(safe * 12) % 2 === 0,
    busy: () => Boolean(target || swing),
    over: () => over,
    debug: () => ({ foes: foes.map((f) => ({ kind: f.kind, x: f.x, y: f.y, hp: f.hp })), things: things.filter((p) => !p.gone).map((p) => ({ name: p.name, x: p.px + p.def.w / 2, y: p.py + p.def.h / 2 })), coins: coins.length, hearts: visit.hearts, purse: visit.coins }),
  };
}
