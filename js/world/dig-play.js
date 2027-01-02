// The action in the Time Machine: breaking things, fighting, coins and hearts (project doc
// app/time-dig-levels.md, step 3). The engine makes one for a room it is given `play` for, and calls
// update, items and drawOver. Children move by touch as everywhere else, and swing their weapon
// with a button (Scott, 27 Dec 2026): swing(). It helps a little with aiming: it turns to an enemy or a
// thing close by, the one in front first.
//
// play (from js/screens/world.js): { visit: { hearts, coins }, weapon (js/content/dig-weapons.js),
// paused(), on(what, data) }.
// What is broken and who is beaten is kept on the room's own props (gone) and room.foes, so it stays
// that way for the rest of the visit.
// room.way: the way down to the next floor, { x, y, open }. It is hidden under a thing or carried by an
// enemy (way: true on either) until that is broken or beaten; then standing on it goes down.

import { BOSSES } from './dig-bosses.js';
import { pieceOf } from '../content/time-machine.js';

const TILE = 16;
const HIT_AT = 0.14; // seconds into a swing when it lands
const SWING = 0.34; // a whole swing
const REACH = 27; // how near an enemy must be, in pixels
const ARM = 15; // and how near the edge of a thing to break
const WIDE = 1.35; // how far to each side a swing lands, in radians
const TOUCH = 10; // an enemy this near takes a heart
const SAFE = 1.6; // seconds of safety after losing a heart, and on coming into a room

// hits: swings needed. coins: the fewest and most inside.
export const BREAKABLES = {
  vic_crate: { hits: 2, broken: 'vic_crate_broken', coins: [1, 2] },
  vic_coal: { hits: 2, broken: 'vic_coal_broken', coins: [0, 1] },
  vic_desk: { hits: 3, broken: 'vic_desk_broken', coins: [1, 3] },
  tud_sack: { hits: 1, broken: 'tud_sack_broken', coins: [0, 1] },
  tud_stool: { hits: 2, broken: 'tud_stool_broken', coins: [1, 2] },
  tud_barrel: { hits: 3, broken: 'tud_barrel_broken', coins: [1, 3] },
  vik_rope: { hits: 1, broken: 'vik_rope_broken', coins: [0, 1] },
  vik_logs: { hits: 2, broken: 'vik_logs_broken', coins: [1, 2] },
  vik_rack: { hits: 3, broken: 'vik_rack_broken', coins: [1, 3] },
  sax_sheaf: { hits: 1, broken: 'sax_sheaf_broken', coins: [0, 1] },
  sax_fence: { hits: 2, broken: 'sax_fence_broken', coins: [1, 2] },
  sax_churn: { hits: 3, broken: 'sax_churn_broken', coins: [1, 3] },
  rom_pot: { hits: 1, broken: 'rom_pot_broken', coins: [0, 1] },
  rom_crate: { hits: 2, broken: 'rom_crate_broken', coins: [1, 2] },
  rom_rubble: { hits: 3, broken: 'rom_rubble_broken', coins: [1, 3] },
  grk_grapes: { hits: 1, broken: 'grk_grapes_broken', coins: [0, 1] },
  grk_pots: { hits: 2, broken: 'grk_pots_broken', coins: [1, 2] },
  grk_rubble: { hits: 3, broken: 'grk_rubble_broken', coins: [1, 3] },
  egy_basket: { hits: 1, broken: 'egy_basket_broken', coins: [0, 1] },
  egy_jars: { hits: 2, broken: 'egy_jars_broken', coins: [1, 2] },
  egy_block: { hits: 3, broken: 'egy_block_broken', coins: [1, 3] },
  stn_basket: { hits: 1, broken: 'stn_basket_broken', coins: [0, 1] },
  stn_pots: { hits: 2, broken: 'stn_pots_broken', coins: [1, 2] },
  stn_logs: { hits: 3, broken: 'stn_logs_broken', coins: [1, 3] },
  ice_pile: { hits: 1, broken: 'ice_pile_broken', coins: [0, 1] },
  ice_block: { hits: 2, broken: 'ice_block_broken', coins: [1, 2] },
  ice_rocks: { hits: 3, broken: 'ice_rocks_broken', coins: [1, 3] },
  din_fern: { hits: 1, broken: 'din_fern_broken', coins: [0, 1] },
  din_logs: { hits: 2, broken: 'din_logs_broken', coins: [1, 2] },
  din_fossil: { hits: 3, broken: 'din_fossil_broken', coins: [1, 3] },
};

// How each enemy behaves. sees: how near the child must be before it comes over, in pixels.
// dashes: rests, then runs. turns: its picture faces left, so it is flipped to go right.
// stomps: kicks up dust each time it lands.
export const FOES = {
  soot: { picture: 'vic_soot', hits: 2, speed: 30, sees: 105, hop: 5, coins: [2, 3] },
  ink: { picture: 'vic_ink', hits: 3, speed: 17, sees: 90, hop: 1, coins: [3, 4] },
  mouse: { picture: 'vic_mouse', hits: 2, speed: 68, sees: 120, hop: 0, coins: [2, 4], dashes: true, turns: true },
  goose: { picture: 'tud_goose', hits: 2, speed: 69, sees: 122, hop: 3, coins: [2, 4], dashes: true },
  cabbage: { picture: 'tud_cabbage', hits: 3, speed: 27, sees: 105, hop: 11, coins: [3, 4], stomps: true },
  gauntlet: { picture: 'tud_gauntlet', hits: 3, speed: 24, sees: 100, hop: 2, coins: [3, 5] },
  herring: { picture: 'vik_herring', hits: 2, speed: 38, sees: 112, hop: 10, coins: [2, 4], turns: true, stomps: true },
  puffin: { picture: 'vik_puffin', hits: 3, speed: 25, sees: 100, hop: 2, coins: [3, 4] },
  ram: { picture: 'vik_ram', hits: 3, speed: 70, sees: 124, hop: 2, coins: [3, 5], dashes: true },
  piglet: { picture: 'sax_piglet', hits: 2, speed: 70, sees: 124, hop: 3, coins: [2, 4], dashes: true },
  hive: { picture: 'sax_hive', hits: 3, speed: 25, sees: 100, hop: 3, coins: [3, 4] },
  book: { picture: 'sax_book', hits: 3, speed: 37, sees: 112, hop: 11, coins: [3, 5] },
  shield: { picture: 'rom_shield', hits: 2, speed: 70, sees: 125, hop: 2, coins: [2, 4], dashes: true },
  sandal: { picture: 'rom_sandal', hits: 3, speed: 34, sees: 110, hop: 9, coins: [3, 4], turns: true, stomps: true },
  statue: { picture: 'rom_statue', hits: 4, speed: 18, sees: 95, hop: 1, coins: [3, 5] },
  owl: { picture: 'grk_owl', hits: 2, speed: 73, sees: 128, hop: 6, coins: [3, 4], dashes: true },
  olive: { picture: 'grk_olive', hits: 3, speed: 36, sees: 114, hop: 11, coins: [3, 5], stomps: true },
  octopus: { picture: 'grk_octopus', hits: 4, speed: 20, sees: 100, hop: 2, coins: [4, 5] },
  scarab: { picture: 'egy_scarab', hits: 2, speed: 75, sees: 130, hop: 1, coins: [3, 4], dashes: true },
  snake: { picture: 'egy_snake', hits: 3, speed: 38, sees: 116, hop: 9, coins: [3, 5], turns: true, stomps: true },
  mummy: { picture: 'egy_mummy', hits: 4, speed: 22, sees: 104, hop: 3, coins: [4, 5] },
  goat: { picture: 'stn_goat', hits: 3, speed: 76, sees: 132, hop: 3, coins: [3, 5], dashes: true },
  runaway: { picture: 'stn_runner', hits: 3, speed: 41, sees: 118, hop: 8, coins: [3, 5], stomps: true },
  boulder: { picture: 'stn_boulder', hits: 4, speed: 26, sees: 108, hop: 1, coins: [4, 5] },
  roller: { picture: 'ice_roller', hits: 3, speed: 78, sees: 134, hop: 1, coins: [3, 5], dashes: true },
  imp: { picture: 'ice_imp', hits: 3, speed: 43, sees: 120, hop: 10, coins: [3, 5], stomps: true },
  mammoth: { picture: 'ice_mammoth', hits: 5, speed: 27, sees: 110, hop: 2, coins: [4, 6], stomps: true },
  dragonfly: { picture: 'din_dragonfly', hits: 3, speed: 80, sees: 136, hop: 7, coins: [3, 5], dashes: true },
  pterosaur: { picture: 'din_ptero', hits: 3, speed: 45, sees: 122, hop: 12, coins: [3, 5] },
  trike: { picture: 'din_trike', hits: 5, speed: 30, sees: 114, hop: 3, coins: [4, 6], stomps: true },
};

const between = ([a, b]) => a + Math.floor(Math.random() * (b - a + 1));

// The very small chance of a heart from a broken thing (Scott, 27 Dec 2026). It can give one more than the usual five.
const HEART_CHANCE = 1 / 30;
// A small pixel heart: rows of [left, width].
const HEART_ROWS = [[[1, 3], [5, 3]], [[0, 9]], [[0, 9]], [[0, 9]], [[1, 7]], [[2, 5]], [[3, 3]], [[4, 1]]];

export function createDigPlay({ ctx, W, H, walker, walkable, fits, findPath, placed, room, picture, weaponImage, lidImage, clearTiles, calm, play }) {
  const { visit } = play;
  const { power } = play.weapon; // how many hits a swing counts for
  const foes = room.foes || [];
  for (const f of foes) Object.assign(f, { rest: 0.8 + Math.random(), stun: 0, kx: 0, ky: 0, flash: 0, path: [], think: 0, clock: Math.random() * 6 });
  let swing = null; // { t, done, a: which way, prop: the thing aimed at }
  let safe = SAFE;
  let coins = [];
  let smoke = [];
  let feather = null; // the boss's golden feather, on its way to the child
  let shield = 0; // how much longer the dustbin lid is shown, after it blocks a hit
  let over = false;
  let ready = false; // the way down works once the child has been clear of it
  let leaving = false;
  let flicker = false; // safe because a heart was lost, not from just coming in

  const boss = room.boss ? BOSSES[room.boss.era].make({ ctx, W, H, walker, fits, picture, calm,
    // When it is beaten, the feather comes out where the coins did.
    play: { ...play, on(what, data) { if (what === 'bossBeaten') { const c = coins[coins.length - 1]; if (c) feather = { x: c.x, y: c.y, z: 10, vz: 130, t: 0 }; } play.on(what, data); } },
    puff: (...a) => puff(...a), drop: (...a) => drop(...a), hurt: (...a) => hurt(...a), state: room.boss }) : null;

  const tileOf = (v) => Math.floor(v / TILE);
  const middle = (t) => t * TILE + TILE / 2;
  const things = placed.filter((p) => BREAKABLES[p.name] && !p.gone);
  for (const p of things) { p.shake = 0; if (p.src.left === undefined) p.src.left = BREAKABLES[p.name].hits; }
  const boxOf = (p) => ({ x: p.px, y: p.py, w: p.def.w, h: p.def.h });

  // ---------- Swinging ----------
  const FACING = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 };
  const turn = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

  function startSwing() {
    if (swing || over || play.paused()) return;
    const ahead = FACING[walker.dir];
    // Close things and enemies, with the way to each. Enemies come before things, and whatever is in
    // front comes before anything at the side or behind.
    const near = [];
    for (const f of foes) {
      const d = Math.hypot(f.x - walker.x, f.y - walker.y);
      if (d <= REACH) near.push({ a: Math.atan2(f.y - walker.y, f.x - walker.x), d });
    }
    for (const p of things) {
      if (p.gone) continue;
      const b = boxOf(p);
      const dx = Math.max(b.x - walker.x, 0, walker.x - (b.x + b.w));
      const dy = Math.max(b.y - walker.y, 0, walker.y - (b.y + b.h));
      const d = Math.hypot(dx, dy);
      if (d <= ARM) near.push({ a: Math.atan2(b.y + b.h / 2 - walker.y, b.x + b.w / 2 - walker.x), d: d + 40, prop: p });
    }
    const big = boss && boss.aim(ARM + 5);
    if (big) near.push({ ...big, d: big.d + 5, boss: true });
    for (const n of near) if (turn(n.a, ahead) > 1.1) n.d += 30;
    near.sort((a, b) => a.d - b.d);
    const aim = near[0] || { a: ahead };
    const dx = Math.cos(aim.a);
    const dy = Math.sin(aim.a);
    walker.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    swing = { t: 0, done: false, a: aim.a, prop: aim.prop || null, boss: Boolean(aim.boss) };
    play.on('swing');
  }

  // Every enemy in the way of the swing is hit, and the thing it was aimed at.
  function land() {
    for (const f of [...foes]) {
      const d = Math.hypot(f.x - walker.x, f.y - walker.y) || 1;
      if (d <= REACH + 4 && turn(Math.atan2(f.y - walker.y, f.x - walker.x), swing.a) <= WIDE) hitFoe(f, d);
    }
    if (swing.prop && !swing.prop.gone) hitThing(swing.prop);
    if (swing.boss && boss.aim(ARM + 12)) boss.hit(1); // whatever the weapon (Scott, 28 Dec 2026)
  }

  // The way down appears on the nearest open floor that the child can reach.
  function openWay(x, y) {
    const from = { x: tileOf(walker.x), y: tileOf(walker.y) };
    let best = null;
    for (let ty = 4; ty < H - 2; ty++) {
      for (let tx = 2; tx < W - 2; tx++) {
        const d = Math.hypot(middle(tx) - x, middle(ty) - y);
        if ((!best || d < best.d) && walkable(tx, ty) && ((tx === from.x && ty === from.y) || findPath(from, { x: tx, y: ty }))) best = { x: middle(tx), y: middle(ty), d };
      }
    }
    if (!best) best = { x: middle(6), y: middle(7) };
    Object.assign(room.way, { x: best.x, y: best.y, open: true });
    ready = false;
    puff(best.x, best.y, 14);
    play.on('way');
  }
  function stepDown() {
    if (!room.way || !room.way.open || leaving || over) return;
    const d = Math.hypot(walker.x - room.way.x, walker.y - room.way.y);
    if (d > 13) ready = true;
    if (!ready || d > 8) return;
    leaving = true;
    walker.path = [];
    play.on('down');
  }

  function hitThing(p) {
    p.src.left -= power;
    p.shake = 0.25;
    puff(p.px + p.def.w / 2, p.py + p.def.h / 2, 3);
    if (p.src.left > 0) { play.on('knock'); return; }
    p.gone = true;
    p.src.gone = true;
    clearTiles(p.tiles);
    const x = p.px + p.def.w / 2;
    const y = p.py + p.def.h - 4;
    puff(x, y - 6, 7);
    drop(x, y, between(BREAKABLES[p.name].coins));
    if (visit.hearts < visit.limit && !coins.some((c) => c.heart) && Math.random() < HEART_CHANCE) coins.push({ heart: true, x, y, vx: 0, vy: 0, z: 0, vz: 115, t: -0.2 });
    // A fact note was hidden inside (js/data/dig-visit.js).
    if (p.src.note) { coins.push({ note: p.src.note, x, y, vx: 0, vy: 0, z: 0, vz: 115, t: -0.35 }); delete p.src.note; }
    play.on('break', p.name);
    if (p.src.way) { p.src.hole = true; openWay(x, y - 4); }
  }

  function hitFoe(foe, d) {
    foe.hp -= power;
    foe.flash = 0.18;
    foe.stun = 0.55;
    foe.path = [];
    foe.kx = ((foe.x - walker.x) / d) * 95;
    foe.ky = ((foe.y - walker.y) / d) * 95;
    if (foe.hp > 0) { play.on('hit', foe.kind); return; }
    foes.splice(foes.indexOf(foe), 1);
    puff(foe.x, foe.y - 4, 12);
    drop(foe.x, foe.y, between(FOES[foe.kind].coins) + (room.bonus || 0));
    play.on('beaten', foe.kind);
    if (foe.way) openWay(foe.x, foe.y);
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
    if (kind.stomps && !calm && Math.floor((f.clock * 7) / Math.PI) !== Math.floor(((f.clock - dt) * 7) / Math.PI)) puff(f.x, f.y + 5, 2);
    const step = kind.speed * (f.quick || 1) * dt * (kind.hop ? 0.5 + Math.abs(Math.sin(f.clock * 7)) : 1);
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
    hurt();
  }

  // A heart is lost (never while the child is still safe from the last time).
  function hurt() {
    if (safe > 0 || over) return;
    safe = SAFE;
    // The dustbin lid takes the first hit of a run, but not a boss's.
    if (visit.lid && !boss) {
      visit.lid = false;
      shield = 0.7;
      flicker = false;
      puff(walker.x, walker.y - 4, 6);
      play.on('blocked');
      return;
    }
    visit.bun = false; // the bun's extra life is the first to go
    flicker = true;
    visit.hearts -= 1;
    play.on('hurt');
    if (visit.hearts > 0) return;
    over = true;
    walker.path = [];
    puff(walker.x, walker.y, 10);
    play.on('out');
  }

  // ---------- Coins and smoke ----------
  function drop(x, y, count) {
    for (let i = 0; i < count; i++) coins.push({ x, y, vx: (Math.random() - 0.5) * 60, vy: (Math.random() - 0.5) * 30, z: 0, vz: 70 + Math.random() * 40, t: 0 });
  }
  // The boss drops its golden feather along with its coins (Scott, 28 Dec 2026). It hangs where
  // it can be seen, then flies to the child before the prize pop-up opens.
  function moveFeather(dt) {
    const f = feather;
    if (!f) return;
    f.t += dt;
    f.z += f.vz * dt;
    f.vz -= 220 * dt;
    if (f.z < 8) { f.z = 8; f.vz = 0; }
    if (f.t < 1.2) return;
    const d = Math.hypot(walker.x - f.x, walker.y - f.y);
    const step = (80 + (f.t - 1.2) * 500) * dt;
    if (d <= step + 5) { feather = null; play.on('feather'); return; }
    f.x += ((walker.x - f.x) / d) * step;
    f.y += ((walker.y - f.y) / d) * step;
  }
  // Drawn over the smoke, so it is never lost in it.
  function drawFeather() {
    const { image, w, h } = picture('gold_feather');
    const x = feather.x;
    const y = feather.y - feather.z - (calm ? 0 : Math.sin(feather.t * 6) * 2) - h / 2;
    const glow = ctx.createRadialGradient(x, y, 2, x, y, 20);
    glow.addColorStop(0, 'rgba(255, 224, 120, 0.85)');
    glow.addColorStop(1, 'rgba(255, 224, 120, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, y, 20, 0, Math.PI * 2); ctx.fill();
    ctx.drawImage(image, Math.round(x - w * 0.75), Math.round(y - h * 0.75), w * 1.5, h * 1.5);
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
      if (d <= step + 5) { c.got = true; if (c.note) play.on('note', c.note); else if (c.heart) takeHeart(); else { visit.coins += 1; play.on('coin'); } } else { c.x += ((walker.x - c.x) / d) * step; c.y += ((walker.y - c.y) / d) * step; }
    }
    coins = coins.filter((c) => !c.got);
  }

  function takeHeart() {
    visit.hearts = Math.min(visit.limit, visit.hearts + 1);
    play.on('heart');
  }

  // Leaving the room: anything still on its way to the child is theirs.
  function leave() {
    if (over) return;
    for (const c of coins) { if (c.note) visit.notes.push(c.note); else if (c.heart) takeHeart(); else visit.coins += 1; }
    coins = [];
  }

  function update(dt) {
    if (play.paused()) return;
    safe = Math.max(0, safe - dt);
    shield = Math.max(0, shield - dt);
    if (swing) {
      swing.t += dt;
      if (!swing.done && swing.t >= HIT_AT) { swing.done = true; land(); }
      if (swing.t >= SWING) swing = null;
    }
    for (const f of [...foes]) moveFoe(f, dt);
    touchFoes();
    stepDown();
    if (boss) boss.update(dt, safe <= 0 && !over);
    for (const p of things) p.shake = Math.max(0, p.shake - dt);
    moveCoins(dt);
    moveFeather(dt);
    for (const s of smoke) { s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= Math.exp(-3 * dt); s.vy *= Math.exp(-3 * dt); }
    smoke = smoke.filter((s) => s.t < s.life);
  }

  // ---------- Drawing ----------
  function drawFoe(f) {
    const kind = FOES[f.kind];
    const { image, w, h } = picture(kind.picture);
    const beat = Math.abs(Math.sin(f.clock * (f.going ? 7 : 2.4)));
    const lift = calm || !f.going ? 0 : beat * kind.hop;
    // A squash and stretch as it lands and breathes; one that dashes trembles just before it goes.
    const sq = calm ? 0 : (f.going ? 0.1 : 0.04) * (beat - 0.5);
    const jitter = !calm && kind.dashes && !f.going && f.rest < 0.35 ? Math.round(Math.sin(f.clock * 60)) : 0;
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath(); ctx.ellipse(f.x, f.y + 6, w * 0.36 * (1 - lift * 0.03), 2.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.translate(Math.round(f.x) + jitter, Math.round(f.y + 7 - lift));
    ctx.scale((kind.turns && f.left === false ? -1 : 1) * (1 - sq), 1 + sq);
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

  // The weapon, sweeping round in front of the character. Its picture points up to the right with the
  // handle in the bottom left corner, so it is turned an extra eighth of a circle.
  function drawWeapon() {
    const k = Math.min(1, swing.t / (SWING * 0.7));
    const a = swing.a - 1.25 + 2.5 * (1 - (1 - k) ** 2);
    const { size } = play.weapon;
    ctx.save();
    ctx.translate(Math.round(walker.x), Math.round(walker.y - 1));
    ctx.rotate(a + Math.PI / 4);
    ctx.drawImage(weaponImage, 1, -size - 1, size, size);
    ctx.restore();
  }

  // The dustbin lid held up in front of the child.
  function drawLid() {
    const x = Math.round(walker.x);
    const y = Math.round(walker.y);
    ctx.drawImage(lidImage, x - 10, y - 10, 20, 20);
  }

  // The open hatch, flat on the floor, with a glow so it is easy to spot.
  function drawWay() {
    const { image, w, h } = picture('dig_hatch');
    const { x, y } = room.way;
    const glow = ctx.createRadialGradient(x, y, 4, x, y, 26);
    glow.addColorStop(0, `rgba(143, 245, 230, ${calm ? 0.4 : 0.35 + 0.2 * Math.sin(performance.now() / 350)})`);
    glow.addColorStop(1, 'rgba(143, 245, 230, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 26, y - 26, 52, 52);
    ctx.drawImage(image, x - w / 2, y - 24, w, h); // the middle of its opening is where the child stands
  }

  function drawHeart(c) {
    const x = Math.round(c.x) - 4;
    const y = Math.round(c.y - c.z) - 8;
    const fill = (colour, grow) => {
      ctx.fillStyle = colour;
      HEART_ROWS.forEach((row, i) => { for (const [left, width] of row) ctx.fillRect(x + left - grow, y + i - grow, width + grow * 2, 1 + grow * 2); });
    };
    fill('#1d1b2a', 1);
    fill('#ff5a5a', 0);
    ctx.fillStyle = '#ffd0d0';
    ctx.fillRect(x + 1, y + 1, 2, 2);
  }
  function drawCoin(c) {
    if (c.heart) { drawHeart(c); return; }
    if (c.note) {
      const { image, w, h } = picture(pieceOf('scroll'));
      ctx.drawImage(image, Math.round(c.x - w / 2), Math.round(c.y - c.z - h + 4), w, h);
      return;
    }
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
      if (!p.gone || !BREAKABLES[p.name] || p.src.hole) continue;
      const { image, w, h } = picture(BREAKABLES[p.name].broken);
      // Flat on the floor, so anyone can walk over it.
      out.push({ y: p.sortY - TILE, draw: () => ctx.drawImage(image, Math.round(p.px + p.def.w / 2 - w / 2), Math.round(p.py + p.def.h - h), w, h) });
    }
    if (room.way && room.way.open) out.push({ y: -1, draw: drawWay });
    if (boss) out.push(...boss.items());
    for (const c of coins) out.push({ y: c.y + 8, draw: () => drawCoin(c) });
    if (shield) out.push({ y: walker.y + 8.6, draw: drawLid });
    if (swing) out.push({ y: walker.y + 8 + (walker.dir === 'up' ? -0.5 : 0.5), draw: drawWeapon });
    return out;
  }
  function drawOver() {
    if (boss) boss.drawOver();
    for (const s of smoke) {
      const k = s.t / s.life;
      ctx.globalAlpha = (1 - k) * 0.85;
      ctx.fillStyle = k < 0.35 ? '#ffffff' : '#d8d3de';
      ctx.beginPath(); ctx.arc(Math.round(s.x), Math.round(s.y), s.r * (1 + k * 1.3), 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (feather) drawFeather();
  }

  return {
    update, items, drawOver, leave, swing: startSwing,
    // The character flickers while it is safe after losing a heart (not on just coming in).
    hidden: () => !calm && flicker && safe > 0 && Math.floor(safe * 12) % 2 === 0,
    over: () => over,
    debug: () => ({ way: room.way && { ...room.way }, boss: boss && boss.debug(), foes: foes.map((f) => ({ kind: f.kind, x: f.x, y: f.y, hp: f.hp, way: Boolean(f.way) })), things: things.filter((p) => !p.gone).map((p) => ({ name: p.name, x: p.px + p.def.w / 2, y: p.py + p.def.h / 2, tile: p.tiles[0], note: Boolean(p.src.note), way: Boolean(p.src.way) })), coins: coins.length, hearts: visit.hearts, purse: visit.coins }),
  };
}
