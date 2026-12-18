// Classmates and the school cat for a room (room.npcs, see maps/atrium.js).
// They are only for fun: they never block the goshawk, give no rewards and save nothing.
// Classmates walk a slow loop and tell a two part joke when tapped. The cat naps on the floor
// (room.npcs spot, or on a bench if a bench is given), wanders now and then, and sometimes follows the goshawk for a while.
// A robot vacuum (kind 'robot', trophy room) trundles round its route like a classmate, drawn in code.
import { TILE } from './sprites.js';

const KID = { w: 16, h: 32, frames: 6, order: ['right', 'up', 'left', 'down'] };
const KID_SPEED = 26; // pixels per second, slower than the goshawk
const CAT_SPEED = 36;
const ROBOT_SPEED = 18;
const KID_STEP_MS = 150;
const KID_IDLE_MS = 260;
const CAT_STEP_MS = 140;
const BUBBLE_MS = 6000;

// Sheet rows (see tools/bake-npc-art.py).
const KID_ROW = (look, moving) => look * 64 + (moving ? 32 : 0);
const CAT_WALK_Y = { right: 128, left: 144 };
const CAT_NAP_Y = 160;
const NAP_FRAMES = 12;
// Where the napping cat sits on a bench, from the bench's top left tile.
// On the floor (spot) the 16 high nap frame sits on the bottom of its tile.
const NAP_DX = -8; // the bench is 2 tiles wide, so its centre is 16 across; minus half the 48 wide frame
const NAP_DY = -7;

const rand = (a, b) => a + Math.random() * (b - a);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

export function createNpcs(room, { image, walkable, findPath }) {
  const tileOf = (n) => ({ x: Math.floor(n.x / TILE), y: Math.floor(n.y / TILE) });
  const centre = (t) => ({ x: t.x * TILE + TILE / 2, y: t.y * TILE + TILE / 2 });
  const list = (image ? room.npcs || [] : []).map((d, i) => {
    if (d.kind === 'cat') return makeCat(d);
    const route = (d.route || []).filter((t) => walkable(t.x, t.y));
    const first = centre(route[(i * 2) % Math.max(route.length, 1)] || d.route[0]);
    return {
      kind: d.kind === 'robot' ? 'robot' : 'kid', id: d.id, name: d.name, colour: d.colour, look: d.look || 0, jokes: d.jokes || [],
      route, stop: route.length ? (i * 2) % route.length : 0,
      x: first.x, y: first.y, dir: 'down', path: [], wait: rand(500, 3000), clock: 0, moving: false,
      hold: 0, joke: { i: -1, step: 0, at: 0 },
    };
  });

  function makeCat(d) {
    return {
      kind: 'cat', id: d.id, name: d.name, colour: d.colour, bench: d.bench, spot: d.spot || null,
      drop: d.drop || d.spot || { x: d.bench.x, y: d.bench.y + 1 },
      wander: (d.wander || []).filter((t) => walkable(t.x, t.y)),
      state: 'nap', timer: rand(25000, 50000), wanders: 0, x: 0, y: 0, dir: 'right', path: [], wait: 0,
      clock: 0, moving: false, hold: 0, followFor: 0, retarget: 0,
    };
  }

  let bubble = null; // { npc, lines, name, colour, until }

  function goTo(n, tile) {
    const from = tileOf(n);
    if (!walkable(tile.x, tile.y) || !walkable(from.x, from.y)) { n.path = []; return false; }
    const path = findPath(from, tile);
    n.path = path ? path.map(centre) : [];
    return n.path.length > 0;
  }

  // Walk along n.path at the given speed. Returns true while still moving.
  function step(n, dt, speed) {
    let move = speed * dt;
    n.moving = n.path.length > 0;
    while (move > 0 && n.path.length) {
      const next = n.path[0];
      const dx = next.x - n.x;
      const dy = next.y - n.y;
      if (n.kind === 'cat') {
        if (dx) n.dir = dx > 0 ? 'right' : 'left';
      } else if (Math.abs(dx) > Math.abs(dy)) n.dir = dx > 0 ? 'right' : 'left';
      else if (dy) n.dir = dy > 0 ? 'down' : 'up';
      const dist = Math.hypot(dx, dy);
      if (dist <= move) {
        n.x = next.x; n.y = next.y; n.path.shift(); move -= dist;
      } else {
        n.x += (dx / dist) * move; n.y += (dy / dist) * move; move = 0;
      }
    }
    n.moving = n.path.length > 0;
  }

  function faceTowards(n, p) {
    const dx = p.x - n.x;
    const dy = p.y - n.y;
    if (n.kind === 'cat') n.dir = dx >= 0 ? 'right' : 'left';
    else if (Math.abs(dx) > Math.abs(dy)) n.dir = dx > 0 ? 'right' : 'left';
    else n.dir = dy > 0 ? 'down' : 'up';
  }

  function updateKid(n, dt, player) {
    n.clock += dt * 1000;
    if (n.hold > 0) { n.hold -= dt * 1000; n.moving = false; faceTowards(n, player); return; }
    if (n.path.length) { step(n, dt, n.kind === 'robot' ? ROBOT_SPEED : KID_SPEED); return; }
    n.moving = false;
    n.wait -= dt * 1000;
    if (n.wait > 0 || n.route.length < 2) return;
    n.stop = (n.stop + 1) % n.route.length;
    if (!goTo(n, n.route[n.stop])) n.wait = 2000;
    else n.wait = n.kind === 'robot' ? rand(800, 2500) : rand(3000, 8000); // the pause once it arrives
  }

  function sitDown(n) {
    n.state = 'nap'; n.timer = rand(40000, 80000); n.wanders = 0; n.path = []; n.moving = false;
  }

  function updateCat(n, dt, player) {
    n.clock += dt * 1000;
    if (n.hold > 0) { n.hold -= dt * 1000; n.moving = false; faceTowards(n, player); return; }
    if (n.state === 'nap') {
      n.timer -= dt * 1000;
      if (n.timer <= 0) {
        // Get up and have a wander.
        const c = centre(n.drop);
        n.x = c.x; n.y = c.y; n.state = 'wander'; n.wait = rand(800, 2000); n.wanders = 0;
      }
      return;
    }
    const p = tileOf(player);
    if (n.state === 'follow') {
      n.followFor -= dt * 1000;
      n.retarget -= dt * 1000;
      if (n.followFor <= 0) { n.state = 'wander'; n.wait = rand(1500, 3000); n.path = []; return; }
      if (n.retarget <= 0 && !n.path.length) {
        n.retarget = 1200;
        const here = tileOf(n);
        // A tile close to the goshawk, but not the one it stands on.
        const near = [];
        for (let dx = -2; dx <= 2; dx++) for (let dy = -2; dy <= 2; dy++) {
          const t = { x: p.x + dx, y: p.y + dy };
          const d = Math.max(Math.abs(dx), Math.abs(dy));
          if (d >= 1 && walkable(t.x, t.y)) near.push(t);
        }
        const far = near.filter((t) => Math.hypot(t.x - here.x, t.y - here.y) > 1.5);
        if (far.length) goTo(n, pick(far));
      }
      if (n.path.length) step(n, dt, CAT_SPEED + 8); else n.moving = false;
      return;
    }
    // wander
    if (n.path.length) { step(n, dt, CAT_SPEED); return; }
    n.moving = false;
    n.wait -= dt * 1000;
    if (n.wait > 0) return;
    const dToPlayer = Math.hypot(p.x - tileOf(n).x, p.y - tileOf(n).y);
    if (n.homing) {
      // Arrived back at the nap spot: curl up and nap.
      const at = tileOf(n);
      if (at.x === n.drop.x && at.y === n.drop.y) { n.homing = false; sitDown(n); return; }
      if (!goTo(n, n.drop)) { n.homing = false; sitDown(n); }
      return;
    }
    if (dToPlayer < 8 && Math.random() < 0.3) {
      n.state = 'follow'; n.followFor = rand(10000, 16000); n.retarget = 0; return;
    }
    n.wanders += 1;
    if (n.wanders > 3 + Math.floor(Math.random() * 3) || !n.wander.length) { n.homing = true; n.wait = 0; return; }
    goTo(n, pick(n.wander));
    n.wait = rand(2500, 6000);
  }

  function update(dt, player) {
    for (const n of list) (n.kind === 'cat' ? updateCat : updateKid)(n, dt, player);
    if (bubble && performance.now() > bubble.until) bubble = null;
  }

  // Where a napping cat is drawn (top left of its 48 x 16 frame).
  const napAt = (n) => {
    if (n.spot) return { x: n.spot.x * TILE + TILE / 2 - 24, y: (n.spot.y + 1) * TILE - 15 };
    const w = n.bench.w || 2;
    const h = n.bench.h || 1;
    // Centred along the seat; on a two tile tall bench the cat lies across the middle of the seat.
    return { x: n.bench.x * TILE + (w * TILE) / 2 - 24 + (w === 1 ? 2 : 0), y: n.bench.y * TILE + NAP_DY + (h - 1) * 12 + (h > 1 ? 3 : 0) };
  };

  function drawKid(n, ctx) {
    const row = KID.order.indexOf(n.dir);
    const frame = Math.floor(n.clock / (n.moving ? KID_STEP_MS : KID_IDLE_MS)) % KID.frames;
    const sx = (row * KID.frames + frame) * KID.w;
    const x = Math.round(n.x - KID.w / 2);
    const y = Math.round(n.y + TILE / 2 - KID.h);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath();
    ctx.ellipse(n.x, n.y + 6, 5, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.drawImage(image, sx, KID_ROW(n.look, n.moving), KID.w, KID.h, x, y, KID.w, KID.h);
  }

  // The robot vacuum: a round grey disc with a bumper, a blinking light and a spinning brush.
  function drawRobot(n, ctx, now) {
    const x = Math.round(n.x);
    const y = Math.round(n.y + 3);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath(); ctx.ellipse(x, y + 3, 7, 2.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2b2230';
    ctx.beginPath(); ctx.ellipse(x, y - 1, 7, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c9ced6';
    ctx.beginPath(); ctx.ellipse(x, y - 2, 6, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8ebef';
    ctx.fillRect(x - 3, y - 4, 4, 1);
    ctx.fillStyle = '#5b6170';
    ctx.fillRect(x - 6, y, 12, 1);
    ctx.fillStyle = Math.floor(now / 500) % 2 ? '#4cd97b' : '#2e8a4c';
    ctx.fillRect(x + 1, y - 3, 2, 1);
    if (n.moving) {
      const a = now / 60;
      ctx.fillStyle = '#8a92a4';
      ctx.fillRect(Math.round(x - 6 + Math.cos(a)), Math.round(y + 1 + Math.sin(a)), 2, 1);
      ctx.fillRect(Math.round(x + 5 - Math.cos(a)), Math.round(y + 1 - Math.sin(a)), 2, 1);
    }
  }

  function drawCat(n, ctx, now) {
    if (n.state === 'nap') {
      const at = napAt(n);
      const f = Math.floor(now / 220) % NAP_FRAMES;
      ctx.drawImage(image, f * 48, CAT_NAP_Y, 48, 16, at.x, at.y, 48, 16);
      return;
    }
    const f = n.moving ? Math.floor(n.clock / CAT_STEP_MS) % 4 : 0;
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.beginPath();
    ctx.ellipse(n.x, n.y + 6, 5, 1.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.drawImage(image, f * 16, CAT_WALK_Y[n.dir] || CAT_WALK_Y.right, 16, 16, Math.round(n.x - 8), Math.round(n.y + TILE / 2 - 14), 16, 16);
  }

  // Things to draw among the props, sorted by the feet.
  function drawables() {
    return list.map((n) => ({
      y: n.kind === 'cat' && n.state === 'nap' ? (n.spot ? n.spot.y + 1 : n.bench.y + (n.bench.h || 1)) * TILE + 1 : n.y + TILE / 2,
      draw: (ctx, now) => (n.kind === 'cat' ? drawCat(n, ctx, now) : n.kind === 'robot' ? drawRobot(n, ctx, now) : drawKid(n, ctx)),
    }));
  }

  // The box a finger can hit, in world pixels (a little generous for small fingers).
  function box(n) {
    if (n.kind === 'cat') {
      if (n.state === 'nap') { const a = napAt(n); return { x: a.x + 8, y: a.y, w: 32, h: 16 }; }
      return { x: n.x - 9, y: n.y + TILE / 2 - 16, w: 18, h: 16 };
    }
    if (n.kind === 'robot') return { x: n.x - 8, y: n.y - 4, w: 16, h: 12 };
    return { x: n.x - 9, y: n.y + TILE / 2 - 34, w: 18, h: 36 };
  }

  // A tap at a world position. Returns true when it landed on someone.
  function tap(wx, wy, player, now = performance.now()) {
    for (const n of list) {
      const b = box(n);
      if (wx < b.x - 3 || wx > b.x + b.w + 3 || wy < b.y - 3 || wy > b.y + b.h + 3) continue;
      let lines;
      if (n.kind === 'cat') {
        lines = n.state === 'nap' ? ['Zzz...'] : [pick(['Meow!', 'Purr...', 'Mew!'])];
        if (n.state !== 'nap') { n.hold = 2500; faceTowards(n, player); }
      } else if (n.jokes.length) {
        // First tap: the question. Tap again soon: the answer. Later: a new joke.
        const j = n.joke;
        if (j.step === 0 && j.i >= 0 && n.jokes[j.i][1] !== undefined && now - j.at < BUBBLE_MS + 2000) {
          j.step = 1;
        } else {
          j.i = (j.i + 1 + Math.floor(Math.random() * 3)) % n.jokes.length;
          j.step = 0;
        }
        j.at = now;
        lines = [n.jokes[j.i][j.step]];
        n.hold = BUBBLE_MS;
        faceTowards(n, player);
      } else continue;
      const head = n.kind === 'cat' ? (n.state === 'nap' ? napAt(n).y : n.y + TILE / 2 - 16) : n.kind === 'robot' ? n.y - 4 : n.y + TILE / 2 - KID.h;
      bubble = { npc: n, lines, name: n.name, colour: n.colour, until: now + BUBBLE_MS, headY: head };
      return true;
    }
    return false;
  }

  // The speech bubble to draw: where its tail points (world pixels) and what it says.
  function currentBubble() {
    if (!bubble) return null;
    const n = bubble.npc;
    const x = n.kind === 'cat' && n.state === 'nap' ? napAt(n).x + 24 : n.x;
    const headY = n.kind === 'cat' ? (n.state === 'nap' ? napAt(n).y : n.y + TILE / 2 - 16) : n.kind === 'robot' ? n.y - 4 : n.y + TILE / 2 - KID.h;
    return { x, y: headY - 2, lines: bubble.lines, name: bubble.name, colour: bubble.colour, left: bubble.until - performance.now() };
  }

  return {
    update, drawables, tap, currentBubble,
    // For tests.
    debug: () => list.map((n) => ({ id: n.id, kind: n.kind, state: n.state, x: Math.floor(n.x / TILE), y: Math.floor(n.y / TILE), moving: n.moving })),
    count: () => list.length,
  };
}
