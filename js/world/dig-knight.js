// The Clanking Knight, the Tudor boss of the Time Machine (project doc app/time-dig-levels.md, "TUDORS"):
// an empty suit of armour on a hobby horse. He trots about, then points himself at the child. A lane on
// the floor shows where he will charge. He cannot turn, so he runs into the wall and sits there dizzy: then
// he can be hit, twice each time. Each hit knocks a piece of armour off. Halfway he is down to his
// nightshirt: quicker, wobblier, and he mostly charges twice before he is dizzy. At the end he runs away.
// He aims at wherever the child stands, right up to the walls, so there is always somewhere to get away
// to but never somewhere to hide (Scott, 28 Dec 2026).
// Tried against the other two with the same automated player (29 Dec 2026): a little harder than
// the Steam Engine. Three hits each time made him far too easy, and more charges too hard.
// The same shape as createBoss in dig-boss.js, which dig-play.js can swap it for.
export const KNIGHT = { hits: 11, each: 2, coins: 18 };

const HALF = 21; // half his width that hurts or can be hit, in pixels
const DEEP = 24; // and how far up from his wheel
const BARE = 5; // hits left when the last of his armour goes
const AGAIN = 0.75; // how often he charges a second time without his armour
const FALL = 1.6; // seconds a loose piece of armour lasts
// His armour, in the order it comes off: the piece that flies, and the part of the picture that then
// shows the nightshirt underneath, in game pixels. (His two pictures line up exactly.)
const PIECES = [
  ['shoulder', [[12, 22, 18, 21]]],
  ['shoulder', [[47, 22, 17, 22]]],
  ['breastplate', [[24, 30, 25, 19]]],
  ['glove', [[36, 46, 28, 14]]],
  ['glove', [[0, 31, 64, 57]]],
  ['helmet', [[0, 0, 64, 88]]],
];

export function createKnight({ ctx, W, H, walker, fits, picture, calm, play, puff, drop, hurt, state }) {
  const LOW = { x: 16 + HALF + 2, y: 84 }; // how far he can go each way
  const HIGH = { x: W * 16 - 18 - HALF, y: H * 16 - 18 };
  const boss = { x: (W * 16) / 2, y: 118, mode: 'wake', t: 0, flash: 0, shake: 0, taken: 0, clock: 0, runs: 0, dx: 0, dy: 1, far: 0, to: null, bits: [], straw: [] };
  const bare = () => state.hp <= BARE;
  const go = (mode) => { boss.mode = mode; boss.t = 0; };
  const dizzy = () => boss.mode === 'stuck'; // he can be hit
  const near = (x, y, room) => Math.abs(x - boss.x) < HALF + room && y > boss.y - DEEP - room && y < boss.y + room;
  const clamp = (v, low, high) => Math.max(low, Math.min(high, v));

  // How far he can go from here, that way, before he meets a wall.
  function run(dx, dy) {
    const along = (from, d, low, high) => (Math.abs(d) < 0.01 ? Infinity : ((d > 0 ? high : low) - from) / d);
    return Math.max(0, Math.min(along(boss.x, dx, LOW.x, HIGH.x), along(boss.y, dy, LOW.y, HIGH.y)));
  }
  // Points himself at the child. From then on he does not turn.
  function point() {
    const dx = walker.x - boss.x;
    const dy = walker.y + 14 - boss.y;
    const d = Math.hypot(dx, dy) || 1;
    boss.dx = d > 1 ? dx / d : 0;
    boss.dy = d > 1 ? dy / d : 1;
    boss.far = run(boss.dx, boss.dy);
    go('warn');
    play.on('bossWarn');
  }
  // Somewhere to trot to: the side of the hall away from the child, so there is room for a run up.
  function wander() {
    const left = walker.x > (W * 16) / 2;
    boss.to = { x: left ? 62 + Math.random() * 24 : W * 16 - 62 - Math.random() * 24, y: 112 + Math.random() * 62 };
    go('trot');
  }
  function fling(name, x, y, way) {
    boss.bits.push({ name, x, y, z: 0, up: boss.y - y, vx: way * (45 + Math.random() * 45), vy: Math.random() * 24, vz: 90 + Math.random() * 60, a: 0, spin: way * (5 + Math.random() * 5), t: 0 });
  }

  function update(dt, free) {
    boss.t += dt;
    boss.clock += dt;
    boss.flash = Math.max(0, boss.flash - dt);
    boss.shake = Math.max(0, boss.shake - dt);
    if (state.hp > 0) {
      const quick = bare() ? 1.25 : 1;
      if (boss.mode === 'wake' && boss.t > 1.6) wander();
      else if (boss.mode === 'trot') {
        const dx = boss.to.x - boss.x;
        const dy = boss.to.y - boss.y;
        const d = Math.hypot(dx, dy);
        const step = 62 * quick * dt;
        if (d > step) { boss.x += (dx / d) * step; boss.y += (dy / d) * step; }
        if (d <= step || boss.t > 1.7) { boss.runs = bare() && Math.random() < AGAIN ? 2 : 1; point(); }
      } else if (boss.mode === 'warn' && boss.t > (bare() ? 0.84 : 0.92)) { go('charge'); play.on('bossCharge'); }
      else if (boss.mode === 'charge') {
        const step = Math.min(boss.far, 182 * quick * dt);
        boss.x += boss.dx * step;
        boss.y += boss.dy * step;
        boss.far -= step;
        if (Math.random() < 0.5) puff(boss.x - boss.dx * 8 + (Math.random() - 0.5) * 16, boss.y - 1, 1);
        if (boss.far <= 0.01) {
          boss.runs -= 1;
          boss.shake = 0.5;
          puff(boss.x + boss.dx * 16, boss.y - 6, 9);
          play.on('bossCrash');
          if (boss.runs > 0) go('bounce'); else { boss.taken = 0; go('stuck'); }
        }
      } else if (boss.mode === 'bounce' && boss.t > 0.45) point();
      else if (dizzy() && boss.t > 3) wander();
      else if (boss.mode === 'burst' && boss.t > 1.4) wander();
      // Only a charge hurts.
      if (free && boss.mode === 'charge' && near(walker.x, walker.y + 4, 2)) hurt();
      // Never left standing inside him: slid out to the nearer side, or up or down from a corner.
      if (near(walker.x, walker.y + 4, 0)) {
        const step = 90 * dt;
        const x = walker.x + (walker.x < boss.x ? -step : step);
        const y = walker.y + (walker.y + 4 < boss.y - DEEP / 2 ? -step : step);
        if (fits(x, walker.y)) walker.x = x; else if (fits(walker.x, y)) walker.y = y;
      }
    }
    for (const b of boss.bits) {
      b.t += dt;
      b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.vz -= 300 * dt; b.a += b.spin * dt;
      if (b.x < 26 || b.x > W * 16 - 26) { b.x = clamp(b.x, 26, W * 16 - 26); b.vx *= -0.7; } // off the walls
      if (b.z < -b.up) { b.z = -b.up; b.vz *= -0.4; b.vx *= 0.5; b.vy *= 0.5; b.spin *= 0.4; }
    }
    boss.bits = boss.bits.filter((b) => b.t < FALL);
    for (const s of boss.straw) { s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 130 * dt; }
    boss.straw = boss.straw.filter((s) => s.t < 0.7);
  }

  // Swung at. Only hurts him while he is dizzy.
  function hit(power) {
    if (state.hp <= 0) return;
    if (!dizzy()) { play.on('bossClang'); return; }
    const before = state.hp;
    state.hp = Math.max(0, state.hp - power);
    boss.taken += 1;
    boss.flash = 0.16;
    boss.shake = 0.25;
    const way = walker.x < boss.x ? -1 : 1;
    puff(boss.x + way * 18, boss.y - 18, 4);
    for (let n = before; n > state.hp; n--) {
      const piece = PIECES[KNIGHT.hits - n];
      if (piece) fling(piece[0], boss.x + way * 14, boss.y - (piece[0] === 'helmet' ? 60 : 40), way);
      else for (let i = 0; i < 9; i++) boss.straw.push({ x: boss.x, y: boss.y - 45, vx: (Math.random() - 0.5) * 110, vy: -30 - Math.random() * 60, t: 0, w: 2 + Math.floor(Math.random() * 3) }); // stuffing
    }
    play.on('bossHit', state.hp);
    if (state.hp <= 0) {
      go('gone');
      for (let i = 0; i < 5; i++) puff(boss.x + (Math.random() - 0.5) * 50, boss.y - Math.random() * 60, 5);
      boss.dx = boss.x < (W * 16) / 2 ? 1 : -1; // he runs away across the hall
      drop(boss.x, boss.y - 10, KNIGHT.coins);
      play.on('bossBeaten');
    } else if (before > BARE && state.hp <= BARE) { go('burst'); boss.shake = 0.6; puff(boss.x, boss.y - 40, 12); play.on('bossCrash'); }
    else if (boss.taken >= KNIGHT.each) wander();
  }

  // The Knight with what is left of his armour, made once for each number of pieces gone.
  const looks = [];
  function look() {
    const gone = Math.min(PIECES.length, KNIGHT.hits - state.hp);
    if (looks[gone]) return looks[gone];
    const full = picture('tud_knight');
    const under = picture('tud_knight_bare');
    if (!gone || gone === PIECES.length) { looks[gone] = gone ? under.image : full.image; return looks[gone]; }
    const c = document.createElement('canvas');
    c.width = full.image.width;
    c.height = full.image.height;
    const g = c.getContext('2d');
    g.drawImage(full.image, 0, 0);
    const k = full.image.width / full.w;
    for (const [, parts] of PIECES.slice(0, gone)) for (const p of parts) { const [x, y, w, h] = p.map((n) => Math.round(n * k)); g.clearRect(x, y, w, h); g.drawImage(under.image, x, y, w, h, x, y, w, h); }
    looks[gone] = c;
    return c;
  }

  function draw() {
    const { w, h } = picture('tud_knight');
    const away = boss.mode === 'gone';
    const fast = boss.mode === 'charge' || away;
    const moving = fast || boss.mode === 'trot';
    const rattle = calm ? 0 : boss.shake > 0 || boss.mode === 'warn' ? Math.round(Math.sin(boss.clock * 70) * 1.5) : 0;
    const bob = calm || !moving ? 0 : Math.round(Math.abs(Math.sin(boss.clock * (fast ? 18 : 9))) * (fast ? 3 : 4));
    // He leans the way he goes, rocks when he is dizzy, and wobbles without his armour.
    let lean = 0;
    if (!calm) lean = fast ? boss.dx * 0.16 : dizzy() ? Math.sin(boss.clock * 5) * 0.09 : boss.mode === 'warn' ? -boss.dx * 0.1 : 0;
    if (!calm && bare() && moving) lean += Math.sin(boss.clock * 13) * 0.08;
    const x = boss.x + (away ? boss.dx * boss.t * 150 : 0);
    ctx.save();
    if (away) ctx.globalAlpha = clamp((1.5 - boss.t) * 2, 0, 1);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath(); ctx.ellipse(x, boss.y - 1, 24, 5, 0, 0, Math.PI * 2); ctx.fill();
    // Seen through while the child is behind him, so they never lose themselves.
    if (!away && walker.y < boss.y - DEEP + 4 && walker.y > boss.y - 88 && Math.abs(walker.x - boss.x) < 22) ctx.globalAlpha = 0.55;
    ctx.translate(Math.round(x) + rattle, Math.round(boss.y) - bob);
    ctx.rotate(lean);
    if (boss.flash > 0) ctx.filter = 'brightness(1.8)';
    ctx.drawImage(look(), -Math.round(w / 2), -h, w, h);
    ctx.restore();
    if (!dizzy()) return;
    // Dizzy: stars going round his head, and an arrow above, so it is plain that now is the time to swing.
    const top = Math.max(26, Math.round(boss.y) - 78);
    for (let i = 0; i < 4; i++) {
      const a = (calm ? 0 : boss.clock * 3.4) + (i * Math.PI) / 2;
      const sx = Math.round(boss.x + 4 + Math.cos(a) * 17);
      const sy = Math.round(top + 10 + Math.sin(a) * 5);
      ctx.fillStyle = '#2b2230'; ctx.fillRect(sx - 3, sy - 1, 7, 3); ctx.fillRect(sx - 1, sy - 3, 3, 7);
      ctx.fillStyle = '#ffd84a'; ctx.fillRect(sx - 2, sy, 5, 1); ctx.fillRect(sx, sy - 2, 1, 5);
    }
    const ax = Math.round(boss.x) + 4;
    const ay = top - 12 + (calm ? 0 : Math.round(Math.sin(boss.clock * 8) * 2));
    for (let r = 0; r < 5; r++) { ctx.fillStyle = '#2b2230'; ctx.fillRect(ax - 6 + r, ay + r - 1, 13 - r * 2, 3); }
    for (let r = 0; r < 5; r++) { ctx.fillStyle = '#ffd84a'; ctx.fillRect(ax - 5 + r, ay + r, 11 - r * 2, 1); }
  }

  // The lane he is about to charge down, with arrows running along it.
  function drawLane() {
    const k = Math.min(1, boss.t / 0.3);
    ctx.save();
    ctx.beginPath(); ctx.rect(16, 48, (W - 2) * 16, (H - 4) * 16); ctx.clip(); // only on the floor
    ctx.translate(boss.x, boss.y - 10);
    ctx.rotate(Math.atan2(boss.dy, boss.dx));
    const long = boss.far + 24;
    const side = Math.round(Math.abs(boss.dy) * (HALF + 2) + Math.abs(boss.dx) * 14); // just as wide as he can hurt
    ctx.fillStyle = `rgba(255, 107, 74, ${0.26 * k})`; ctx.fillRect(0, -side, long, side * 2);
    ctx.fillStyle = `rgba(255, 107, 74, ${0.85 * k})`; ctx.fillRect(0, -side, long, 1); ctx.fillRect(0, side - 1, long, 1);
    ctx.strokeStyle = `rgba(255, 244, 214, ${0.9 * k})`;
    ctx.lineWidth = 3;
    for (let x = 14 + (calm ? 0 : (boss.clock * 60) % 26); x < long - 6; x += 26) { ctx.beginPath(); ctx.moveTo(x - 6, -8); ctx.lineTo(x + 2, 0); ctx.lineTo(x - 6, 8); ctx.stroke(); }
    ctx.restore();
  }

  function items() {
    const out = [];
    if (state.hp > 0 || boss.t < 1.5) out.push({ y: boss.y - 4, draw });
    if (state.hp > 0 && boss.mode === 'warn') out.push({ y: 0, draw: drawLane });
    return out;
  }
  function drawOver() {
    for (const b of boss.bits) {
      const { image, w, h } = picture(`tud_${b.name}`);
      ctx.save();
      ctx.globalAlpha = Math.min(1, (FALL - b.t) * 3);
      ctx.translate(Math.round(b.x), Math.round(b.y - b.z - h / 2));
      if (!calm) ctx.rotate(b.a);
      ctx.drawImage(image, -w / 2, -h / 2, w, h);
      ctx.restore();
    }
    for (const s of boss.straw) { ctx.fillStyle = '#8a6426'; ctx.fillRect(Math.round(s.x), Math.round(s.y) + 1, s.w, 1); ctx.fillStyle = '#f0cf72'; ctx.fillRect(Math.round(s.x), Math.round(s.y), s.w, 1); }
  }

  // For the combat button's aim: the way to him and how near he is, or null.
  function aim(reach) {
    if (state.hp <= 0) return null;
    const dx = Math.max(boss.x - HALF - walker.x, 0, walker.x - boss.x - HALF);
    const dy = Math.max(boss.y - DEEP - walker.y, 0, walker.y - boss.y);
    const d = Math.hypot(dx, dy);
    return d <= reach ? { a: Math.atan2(boss.y - 14 - walker.y, boss.x - walker.x), d } : null;
  }
  return { update, hit, items, drawOver, aim, debug: () => ({ x: boss.x, y: boss.y, mode: boss.mode, hp: state.hp, t: boss.t, soft: dizzy(), dx: boss.dx, dy: boss.dy, coal: [] }) };
}
