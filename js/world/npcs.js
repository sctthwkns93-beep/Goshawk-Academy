// Classmates and the school cat for a room (room.npcs, see maps/atrium.js).
// They are only for fun: they never block the goshawk, give no rewards and save nothing.
// Classmates walk a slow loop and tell a two part joke when tapped. The cat naps on the floor
// (room.npcs spot, or on a bench if a bench is given), wanders now and then, and sometimes follows the goshawk for a while.
// A robot vacuum (kind 'robot', trophy room) trundles round its route like a classmate, drawn in code.
// Dorm pets (kind 'pet', species cat or dog) run over to greet the child on arrival, then wander and
// nap like the school cat. Tapping one calls onPet (feed and play); care(id, what) makes it eat or play.
// The budgie (on its perch) and the fish (in their tank) stay in their place (d.place, tiles) and are
// drawn here over the perch and tank props: they flutter or dart about on arrival and when played with.
import { TILE } from './sprites.js';
import { PROP_AT } from './atlas.js';
import { lineFor } from '../data/said.js';
import { GUINEA, GUINEA_STEP, GUINEA_COLOURS } from './guinea-art.js';
import { petColour, petSheet, budgiePaint, BUDGIE } from './pet-colours.js';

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
const NAP_DY = -7;
// Dorm pets: the dog's rows, nap frame sizes, and how long eating and playing last.
const DOG_WALK_Y = { right: 176, left: 192 };
const DOG_NAP_Y = 208;
const NAP_W = { cat: 48, dog: 24 };
const EAT_MS = 3500;
const PLAY_MS = 2600;
const ENTER_MS = 1900; // a new pet's entrance in the dorm shop (d.enter)
const sideOnly = (n) => n.kind === 'cat' || n.kind === 'pet';

const rand = (a, b) => a + Math.random() * (b - a);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

// Draws a small picture kept as rows of letters, one pixel each. flip: facing left.
function drawPixels(ctx, rows, colours, x, y, flip) {
  rows.forEach((row, j) => [...row].forEach((ch, i) => {
    if (!colours[ch]) return;
    ctx.fillStyle = colours[ch];
    ctx.fillRect(x + (flip ? row.length - 1 - i : i), y + j, 1, 1);
  }));
}

export function createNpcs(room, { image, propsImage, walkable, findPath, onPet }) {
  const tileOf = (n) => ({ x: Math.floor(n.x / TILE), y: Math.floor(n.y / TILE) });
  const centre = (t) => ({ x: t.x * TILE + TILE / 2, y: t.y * TILE + TILE / 2 });
  const list = (image ? room.npcs || [] : []).map((d, i) => {
    if (d.kind === 'cat') return makeCat(d);
    if (d.kind === 'pet') return makePet(d);
    const route = (d.route || []).filter((t) => walkable(t.x, t.y));
    const first = centre(route[(i * 2) % Math.max(route.length, 1)] || d.route[0]);
    return {
      kind: d.kind === 'robot' ? 'robot' : 'kid', id: d.id, name: d.name, colour: d.colour, look: d.look || 0, jokes: d.jokes || [], special: d.special || null,
      route, stop: route.length ? (i * 2) % route.length : 0,
      x: first.x, y: first.y, dir: 'down', path: [], wait: rand(500, 3000), clock: 0, moving: false,
      hold: 0, joke: { entry: null, step: 0, at: 0 },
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

  // A dorm pet starts on its nap tile and runs over to greet the child straight away.
  function makePet(d) {
    if (d.place) {
      // Budgie, fish or guinea pig: fixed in place, greeting with a flutter, a dart or a hop.
      return {
        kind: 'pet', species: d.species, id: d.id, name: d.name, colour: d.colour, fixed: true, place: d.place,
        x: d.place.x * TILE + TILE, y: d.place.y * TILE + TILE * 1.5, state: 'idle', clock: 0, moving: false,
        hearts: d.enter ? 0 : 2200, hop: d.enter ? 0 : 1800, enter: d.enter ? ENTER_MS : 0, eat: 0, hold: 0, path: [], dir: 'right',
      };
    }
    const c = centre(d.from || d.spot); // from: where a new pet runs in from
    return {
      kind: 'pet', first: Boolean(d.enter), species: d.species, id: d.id, name: d.name, sheet: petSheet(image, d.species, d.colour), spot: d.spot, drop: d.drop || d.spot, eatAt: d.eatAt,
      wander: (d.wander || []).filter((t) => walkable(t.x, t.y)), bowls: d.bowls || null,
      state: d.stay ? 'wander' : 'greet', timer: 0, // stay: already at home, not running to meet anyone (the tour)
      wanders: 0, x: c.x, y: c.y, dir: 'right', path: [], wait: rand(200, 700),
      clock: 0, moving: false, hold: 0, followFor: 0, retarget: 0, hearts: 0, hop: 0, eat: 0,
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
      if (sideOnly(n)) {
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
    if (sideOnly(n)) n.dir = dx >= 0 ? 'right' : 'left';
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
        const c = centre(n.guest || n.drop);
        n.guest = null;
        n.x = c.x; n.y = c.y; n.state = 'wander'; n.wait = rand(800, 2000); n.wanders = 0;
      }
      return;
    }
    if (n.state === 'visit') {
      if (n.path.length) { step(n, dt, CAT_SPEED + 24); return; }
      sitDown(n);
      n.guest = n.visiting;
      n.timer = Infinity; // until the child gets up (goHome)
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

  // A tile next to the child that the pet is not already on.
  function besidePlayer(n, p) {
    const here = tileOf(n);
    const near = [];
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
      const t = { x: p.x + dx, y: p.y + dy };
      if ((dx || dy) && walkable(t.x, t.y)) near.push(t);
    }
    near.sort((a, b) => Math.hypot(a.x - here.x, a.y - here.y) - Math.hypot(b.x - here.x, b.y - here.y));
    // Not where another cat or dog already is, or is on its way to, so two never stand as one.
    const taken = list.filter((o) => o !== n && sideOnly(o) && !o.fixed).map((o) => tileOf(o.path && o.path.length ? o.path[o.path.length - 1] : o));
    return near.find((t) => !taken.some((o) => o.x === t.x && o.y === t.y)) || near[0] || null;
  }

  function updatePet(n, dt, player) {
    const ms = dt * 1000;
    n.clock += ms;
    if (n.hearts > 0) n.hearts -= ms;
    if (n.enter > 0) { n.enter -= ms; if (n.enter <= 0) { n.hop = PLAY_MS; n.hearts = 3200; } return; }
    if (n.fixed) { if (n.hop > 0) n.hop -= ms; if (n.eat > 0) { n.eat -= ms; if (n.eat <= 0) n.hearts = 1600; } return; }
    if (n.hop > 0) { n.hop -= ms; n.moving = false; if (n.hop <= 0) { n.state = 'wander'; n.wait = rand(1500, 3000); } return; }
    if (n.state === 'eat') {
      if (n.path.length) { step(n, dt, CAT_SPEED + 10); return; }
      n.moving = false;
      if (n.bowls) faceTowards(n, centre({ x: n.bowls.x + 1, y: n.bowls.y }));
      n.eat -= ms;
      if (n.eat <= 0) { n.hearts = 1600; n.state = 'wander'; n.wait = rand(1500, 3000); }
      return;
    }
    if (n.state === 'greet') {
      if (n.wait > 0) { n.wait -= ms; return; }
      const p = tileOf(player);
      const at = tileOf(n);
      if (Math.max(Math.abs(p.x - at.x), Math.abs(p.y - at.y)) <= 1 && !n.path.length) {
        n.moving = false; faceTowards(n, player); n.hold = 2500; n.hearts = 2000;
        if (n.first) { n.first = false; n.hold = 0; n.state = 'play'; n.hop = PLAY_MS; n.hearts = 3200; return; } // so pleased to be home
        n.state = 'wander'; n.wait = rand(2000, 4000); return;
      }
      if (n.path.length) { step(n, dt, CAT_SPEED + 14); return; }
      const t = besidePlayer(n, p);
      if (!t || !goTo(n, t)) { n.state = 'wander'; n.wait = 1000; }
      return;
    }
    updateCat(n, dt, player);
  }

  // Feed (walk to the bowls and eat) or play (hop about with hearts). From the care pop-up.
  function care(id, what, player) {
    const n = list.find((k) => k.kind === 'pet' && k.id === id);
    if (!n) return;
    if (n.fixed) { if (what === 'feed') n.eat = EAT_MS; else { n.hop = PLAY_MS; n.hearts = PLAY_MS; } return; }
    if (n.state === 'nap') { const c = centre(n.drop); n.x = c.x; n.y = c.y; }
    n.hold = 0; n.homing = false; n.path = [];
    if (what === 'feed' && n.bowls) {
      n.state = 'eat'; n.eat = EAT_MS;
      goTo(n, n.eatAt || n.bowls);
    } else {
      n.state = 'play'; n.hop = PLAY_MS; n.hearts = PLAY_MS; faceTowards(n, player);
    }
  }

  // The cat comes to nap on this tile, beside a child on a bench. False if she cannot get there.
  function callCat(tile) {
    const n = list.find((k) => k.kind === 'cat');
    if (!n) return false;
    if (n.state === 'nap') { const c = centre(n.guest || n.drop); n.x = c.x; n.y = c.y; }
    n.guest = null; n.hold = 0; n.homing = false;
    const here = tileOf(n);
    if (!goTo(n, tile) && (here.x !== tile.x || here.y !== tile.y)) { n.state = 'wander'; n.wait = 1000; return false; }
    n.state = 'visit'; n.visiting = tile;
    return true;
  }

  // The child has got up: she stays a little longer, then goes off as usual.
  function catFree() {
    const n = list.find((k) => k.kind === 'cat');
    if (!n) return;
    if (n.state === 'visit') { n.state = 'wander'; n.path = []; n.wait = rand(800, 2000); } else if (n.guest) n.timer = rand(4000, 9000);
  }

  function update(dt, player) {
    for (const n of list) (n.kind === 'cat' ? updateCat : n.kind === 'pet' ? updatePet : updateKid)(n, dt, player);
    if (bubble && performance.now() > bubble.until) bubble = null;
  }

  // Where a napping cat is drawn (top left of its 48 x 16 frame).
  const napAt = (n) => {
    const half = (NAP_W[n.species] || 48) / 2;
    const spot = n.guest || n.spot;
    if (spot) return { x: spot.x * TILE + TILE / 2 - half, y: (spot.y + 1) * TILE - 15 };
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

  // Little pink hearts rising over a happy pet.
  function drawHearts(n, ctx, now, topY) {
    if (n.hearts <= 0) return;
    ctx.fillStyle = '#ff6f9c';
    for (let i = 0; i < 3; i++) {
      const t = ((now / 900) + i / 3) % 1;
      const x = Math.round(n.x - 5 + i * 5 + Math.sin(now / 200 + i) * 1.5);
      const y = Math.round(topY - 2 - t * 12);
      ctx.globalAlpha = 1 - t;
      ctx.fillRect(x, y, 1, 1); ctx.fillRect(x + 2, y, 1, 1);
      ctx.fillRect(x - 1, y + 1, 5, 1); ctx.fillRect(x, y + 2, 3, 1); ctx.fillRect(x + 1, y + 3, 1, 1);
    }
    ctx.globalAlpha = 1;
  }

  // Where a fixed pet's prop sits (the same sum as the engine uses for props), in world pixels.
  function fixedAt(n) {
    if (n.species === 'guinea') return { x: n.place.x * TILE + 2, y: n.place.y * TILE + 4, w: 44, h: 28 };
    if (n.species === 'fish') return { x: n.place.x * TILE, y: n.place.y * TILE, w: 32, h: 32 };
    return { x: n.place.x * TILE + 2, y: n.place.y * TILE + 4, w: 12, h: 28 };
  }

  // The budgie with its wings up, 12 x 8 like BUDGIE.
  const BUDGIE_UP = ['....kkk.....', '...kyyyk....', 'kk.kyykyo...', 'kgkgyyyk....', '.kgggggGk...', '..kgGgggk...', '...kgggk....', '....kGk.....'];

  // One fish in the child's colour, 7 x 4, swimming to and fro in the window of the tank. The tiny
  // orange one in the pack's own art stays as its friend.
  const SWIMMER = ['b..bbb.', 'bbbllkb', 'bbbbbbb', 'b..ddd.'];
  function drawSwimmer(n, ctx, now, a, quick) {
    const [b, l, d] = petColour('fish', n.colour).fish;
    const t = (now / (quick ? 1300 : 5200)) % 2;
    const back = t > 1;
    const x = a.x + 7 + Math.round((back ? 2 - t : t) * 11);
    drawPixels(ctx, SWIMMER, { b, l, d, k: '#2b2230' }, x, a.y + 21 + (Math.sin(now / 500) > 0 ? 1 : 0), back);
  }

  // The low front of the guinea pig's pen, over its feet.
  function penFront(ctx, a) {
    ctx.fillStyle = '#2b2230'; ctx.fillRect(a.x, a.y + 23, 44, 4);
    ctx.fillStyle = '#5ab4e0'; ctx.fillRect(a.x + 1, a.y + 24, 42, 2);
    ctx.fillStyle = '#9ad6f2'; ctx.fillRect(a.x + 1, a.y + 24, 42, 1);
  }

  // The guinea pig potters up and down its pen, sits for a while each end, and hops when it is happy.
  const PEN_MS = 9000;
  function drawGuinea(n, ctx, now, a) {
    if (n.enter > 0) {
      // Coming home: a nose at the door of the little house, then out it trots.
      const k = 1 - n.enter / ENTER_MS;
      const out = k < 0.35 ? 0 : (k - 0.35) / 0.65;
      ctx.save();
      ctx.beginPath(); ctx.rect(a.x + 7, a.y, 40, 28); ctx.clip();
      drawPixels(ctx, Math.floor(now / 110) % 2 ? GUINEA_STEP : GUINEA, { ...GUINEA_COLOURS, ...petColour('guinea', n.colour).paint }, a.x - 3 + Math.round(out * 17), a.y + 15);
      ctx.restore();
      penFront(ctx, a);
      return;
    }
    const t = (now % PEN_MS) / PEN_MS;
    // 0 to 1 and back: still, walk right, still, walk left.
    const k = t < 0.3 ? 0 : t < 0.5 ? (t - 0.3) / 0.2 : t < 0.8 ? 1 : 1 - (t - 0.8) / 0.2;
    const eating = n.eat > 0;
    const walking = !eating && n.hop <= 0 && ((t >= 0.3 && t < 0.5) || t >= 0.8);
    const x = a.x + (eating ? 25 : 14 + Math.round(k * 14));
    const lift = n.hop > 0 ? Math.round(Math.abs(Math.sin(now / 110)) * 4) : 0;
    const y = a.y + 15 - lift + (eating && Math.floor(now / 220) % 2 ? 1 : 0);
    drawPixels(ctx, walking && Math.floor(now / 140) % 2 ? GUINEA_STEP : GUINEA, { ...GUINEA_COLOURS, ...petColour('guinea', n.colour).paint }, x, y, !eating && t >= 0.8);
    penFront(ctx, a);
    drawHearts({ ...n, x: x + 6 }, ctx, now, y - 2);
  }

  function drawFixed(n, ctx, now) {
    const a = fixedAt(n);
    if (n.species === 'guinea') { drawGuinea(n, ctx, now, a); return; }
    if (n.species === 'fish') {
      // The pack's tank animation, faster when the fish are excited.
      const quick = n.hop > 0 || n.eat > 0;
      const t = PROP_AT[`fish_tank_${Math.floor(now / (quick ? 70 : 170)) % 8}`];
      if (t && propsImage) ctx.drawImage(propsImage, t.sx, t.sy, t.w, t.h, a.x, a.y, t.w, t.h);
      if (n.enter > 0) {
        // Coming home: the fish drops in at the top of the tank with a splash.
        const k = 1 - n.enter / ENTER_MS;
        if (k < 0.45) {
          const [b, l, d] = petColour('fish', n.colour).fish;
          const f = k / 0.45;
          drawPixels(ctx, SWIMMER, { b, l, d, k: '#2b2230' }, a.x + 6 + Math.round(f * 6), a.y - 26 + Math.round(f * f * 26));
        } else if (k < 0.8) {
          const f = (k - 0.45) / 0.35;
          ctx.fillStyle = '#95e3e3';
          for (let i = 0; i < 9; i++) {
            const s = (i - 4) / 4;
            ctx.fillRect(Math.round(a.x + 16 + s * 14 * f), Math.round(a.y + 6 - Math.sin(Math.PI * f) * (16 - Math.abs(s) * 7) + f * 4), 2, 2);
          }
          drawSwimmer(n, ctx, now, a, true);
        } else drawSwimmer(n, ctx, now, a, true);
        return;
      }
      drawSwimmer(n, ctx, now, a, quick);
      if (n.eat > 0) {
        // Food flakes drifting down from the top of the tank.
        ctx.fillStyle = '#e8b062';
        for (let i = 0; i < 5; i++) ctx.fillRect(a.x + 7 + i * 4, a.y + 16 + Math.floor(((now / 60) + i * 7) % 12), 1, 1);
      }
      if (n.hop > 0) {
        // Bubbles rising.
        ctx.fillStyle = 'rgba(220, 245, 255, 0.85)';
        for (let i = 0; i < 4; i++) ctx.fillRect(a.x + 6 + i * 6, a.y + 28 - Math.floor(((now / 45) + i * 9) % 14), 1, 1);
      }
      drawHearts({ ...n, x: a.x + 16 }, ctx, now, a.y + 10);
      return;
    }
    if (n.enter > 0) {
      // Coming home: flying down to its perch in a swooping curve.
      const f = n.enter / ENTER_MS;
      const x = a.x - Math.round(f * 62);
      const y = a.y - 4 - Math.round(Math.sin(f * Math.PI * 0.6) * 44 + Math.sin(f * 14) * 4 * f);
      drawPixels(ctx, Math.floor(now / 80) % 2 ? BUDGIE_UP : BUDGIE, budgiePaint(n.colour), x, y);
      return;
    }
    const flutter = n.hop > 0;
    const up = flutter && Math.floor(now / 90) % 2 === 0;
    const lift = flutter ? Math.round(Math.abs(Math.sin(now / 130)) * 4) : 0;
    const peck = n.eat > 0 && Math.floor(now / 260) % 2 === 0 ? 1 : 0;
    if (n.eat > 0) { ctx.fillStyle = '#c89a52'; ctx.fillRect(a.x + 8, a.y + 5, 1, 1); ctx.fillRect(a.x + 10, a.y + 5, 1, 1); }
    drawPixels(ctx, up ? BUDGIE_UP : BUDGIE, budgiePaint(n.colour), a.x, a.y - 4 - lift + peck);
    drawHearts({ ...n, x: a.x + 6 }, ctx, now, a.y - 6 - lift);
  }

  function drawPet(n, ctx, now) {
    if (n.fixed) return drawFixed(n, ctx, now);
    const dog = n.species === 'dog';
    if (n.state === 'nap') {
      const at = napAt(n);
      if (dog) ctx.drawImage(n.sheet, (Math.floor(now / 900) % 2) * 24, DOG_NAP_Y, 24, 16, at.x, at.y, 24, 16);
      else ctx.drawImage(n.sheet, (Math.floor(now / 220) % NAP_FRAMES) * 48, CAT_NAP_Y, 48, 16, at.x, at.y, 48, 16);
      return;
    }
    const eating = n.state === 'eat' && !n.path.length;
    const f = n.moving ? Math.floor(n.clock / CAT_STEP_MS) % 4 : eating ? (Math.floor(now / 250) % 2) * 2 : 0;
    const lift = n.hop > 0 ? Math.round(Math.abs(Math.sin(now / 120)) * 4) : 0;
    const dip = eating ? 1 : 0;
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.beginPath();
    ctx.ellipse(n.x, n.y + 6, dog ? 6 : 5, 1.6, 0, 0, Math.PI * 2);
    ctx.fill();
    const rows = dog ? DOG_WALK_Y : CAT_WALK_Y;
    const top = Math.round(n.y + TILE / 2 - (dog ? 16 : 14) - lift + dip);
    ctx.drawImage(n.sheet, f * 16, rows[n.dir] || rows.right, 16, 16, Math.round(n.x - 8), top, 16, 16);
    drawHearts(n, ctx, now, top);
  }

  // Things to draw among the props, sorted by the feet.
  function drawables() {
    return list.map((n) => ({
      y: n.fixed ? fixedAt(n).y + fixedAt(n).h + 1 : sideOnly(n) && n.state === 'nap' ? (n.guest ? n.guest.y + 1 : n.spot ? n.spot.y + 1 : n.bench.y + (n.bench.h || 1)) * TILE + 1 : n.y + TILE / 2,
      draw: (ctx, now) => (n.kind === 'cat' ? drawCat(n, ctx, now) : n.kind === 'pet' ? drawPet(n, ctx, now) : n.kind === 'robot' ? drawRobot(n, ctx, now) : drawKid(n, ctx)),
    }));
  }

  // The box a finger can hit, in world pixels (a little generous for small fingers).
  function box(n) {
    if (n.fixed) { const a = fixedAt(n); return { x: a.x, y: a.y - 6, w: a.w, h: a.h + 6 }; }
    if (sideOnly(n)) {
      if (n.state === 'nap') { const a = napAt(n); const w = NAP_W[n.species] || 48; return { x: a.x + (w > 24 ? 8 : 0), y: a.y, w: w > 24 ? 32 : 24, h: 16 }; }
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
      if (n.kind === 'pet') {
        if (onPet) onPet({ id: n.id, species: n.species, name: n.name });
        return true;
      }
      let lines;
      if (n.kind === 'cat') {
        lines = n.state === 'nap' ? ['Zzz...'] : [pick(['Meow!', 'Purr...', 'Mew!'])];
        if (n.state !== 'nap') { n.hold = 2500; faceTowards(n, player); }
      } else if (n.jokes.length) {
        // First tap: the question. Tap again soon: the answer. Later: a new joke.
        const j = n.joke;
        if (j.step === 0 && j.entry && j.entry[1] !== undefined && now - j.at < BUBBLE_MS + 2000) {
          j.step = 1;
        } else {
          j.entry = lineFor(n.id, n.jokes, n.special, (e) => e[0]);
          j.step = 0;
        }
        j.at = now;
        lines = [j.entry[j.step]];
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
    update, drawables, tap, currentBubble, callCat, catFree,
    // For tests.
    care,
    debug: () => list.map((n) => ({ id: n.id, kind: n.kind, state: n.state, x: Math.floor(n.x / TILE), y: Math.floor(n.y / TILE), moving: n.moving })),
    count: () => list.length,
  };
}
