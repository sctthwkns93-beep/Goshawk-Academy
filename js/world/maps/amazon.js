// Makes the land for a trip: a new one on every visit (Scott), as the floors of the Time Machine are.
// Written for the Amazon and shared with the Sahara, so the notes speak of the jungle. In the desert the river is a
// sea of dunes, the stream a rocky ridge, the bridges places to climb it, the mud soft sand and the ants scorpions.
// Each has the big river along one side, a stream to cross by one of two rope bridges, clearings joined by
// winding trails, a mission hidden on the far side, and mud, marching ants and spare supplies.
// Nothing here draws, so it can be tested on its own. Project doc: app/geography-trips.md.
import { AMAZON_PROPS } from '../amazon.js';
import { SAHARA_PROPS } from '../sahara.js';
import { ANIMALS } from '../../content/amazon.js';
import { ANIMALS as DESERT_ANIMALS } from '../../content/sahara.js';

// What is different about each place.
// missions: [picture, rows it needs behind it, tiles to each side]. big: tall things on the thick ground, [chance
// up to, pictures, half its width, rows tall, room round it, shelter under it]. low: what fills the gaps, [chance up
// to, picture], and lowKeep: how many of the gaps. den: where the marching ants (or scorpions) come from.
// glades: how open the land is. places, apart: how many places each animal has, and the tiles between any two.
const LOOKS = {
  amazon: {
    props: AMAZON_PROPS, animals: ANIMALS, water: true,
    missions: { camera: ['amz_lost_camera', 1, 1], waterfall: ['amz_waterfall', 7, 4], kapok: ['amz_kapok', 8, 4] },
    big: [[0.72, ['amz_tree_a', 'amz_tree_b'], 2, 6, 3.3, true], [1, ['amz_palm'], 1, 5, 2.6, false]],
    low: [[0.44, 'amz_bush'], [0.88, 'amz_fern'], [0.95, 'amz_flowers'], [1, 'amz_boulder']],
    loose: ['amz_boulder', 'amz_stump', 'amz_flowers', 'amz_log', 'amz_fern'], den: 'amz_ant_mound', plants: /bush|fern|flowers|boulder/,
    ride: 'amz_canoe', rideTall: 2, glades: 13, places: 3, apart: 5,
  },
  sahara: {
    props: SAHARA_PROPS, animals: DESERT_ANIMALS, water: false,
    missions: { oasis: ['sah_oasis', 6, 4], paintings: ['sah_paintings', 5, 4], whale: ['sah_whale', 3, 4] },
    big: [[0.45, ['sah_acacia'], 2, 4, 5.5, true], [0.6, ['sah_palm', 'sah_palms'], 2, 5, 5.5, false], [1, ['sah_cliff_a', 'sah_cliff_b'], 1, 3, 4, false]],
    low: [[0.35, 'sah_shrub'], [0.7, 'sah_grass'], [1, 'sah_boulders']], lowKeep: 0.4,
    loose: ['sah_boulders', 'sah_shrub', 'sah_grass'], den: 'sah_skull', plants: /shrub|grass|boulders/,
    ride: 'sah_truck', rideTall: 3, glades: 34, places: 2, apart: 4,
  },
};

export const W = 48; // about two screens each way
export const H = 32;
export const SQUARE = 8; // tiles to a grid square, so the map is 6 squares by 4
const TILE = 16;
const tiles = (px) => Math.ceil(px / TILE);
const key = (x, y) => `${x},${y}`;
const AROUND = [[1, 0], [-1, 0], [0, 1], [0, -1]];

// The marks round a compass stone: for each point of the compass, a place on open ground 3 to 7 tiles away
// that is really that way. clear: tiles a mark may stand on. points: 4 or 8. Returns [{ dir, x, y }], dir from 0
// (north) round to 7 (north-west).
export function marksRound(clear, x, y, points) {
  const out = [];
  for (let dir = 0; dir < 8; dir += 8 / points) {
    const way = (dir * Math.PI) / 4;
    let best = null;
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx, dy);
        if (d < 3 || d > 7 || !clear.has(key(x + dx, y + dy))) continue;
        const off = Math.abs(Math.atan2(Math.sin(Math.atan2(dx, -dy) - way), Math.cos(Math.atan2(dx, -dy) - way)));
        const score = off * 30 + Math.abs(d - 4);
        if (off < 0.17 && (!best || score < best.score)) best = { dir, x: x + dx, y: y + dy, score };
      }
    }
    if (best) out.push({ dir, x: best.x, y: best.y });
  }
  return out;
}
export const MARKS = 3; // the fewest to choose between
// Can a trail with this many marks still to find go on from here?
export function trailFrom(clear, x, y, points, legs, known = new Map()) {
  const k = `${x},${y},${legs}`;
  if (!known.has(k)) {
    const marks = marksRound(clear, x, y, points);
    known.set(k, marks.length >= MARKS && (legs === 1 || marks.some((m) => trailFrom(clear, m.x, m.y, points, legs - 1, known))));
  }
  return known.get(k);
}

export function makeLand({ place = 'amazon', mission, points = 8, legs = 1, roll = Math.random }) {
  for (let go = 0; go < 400; go++) {
    const made = attempt(LOOKS[place], mission, points, legs, roll);
    if (made) return { ...made, tries: go + 1 };
  }
  throw new Error('No land could be made');
}

function attempt(look, mission, points, legs, roll) {
  const { props: PROPS, animals: CREATURES } = look;
  const int = (a, b) => a + Math.floor(roll() * (b - a + 1));
  const between = (a, b) => a + roll() * (b - a);
  const pick = (list) => list[Math.floor(roll() * list.length)];
  const shuffled = (list) => { const o = [...list]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(roll() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
  const inside = (x, y, edge = 0) => x >= edge && y >= edge && x < W - edge && y < H - edge;
  const kind = Array.from({ length: H }, () => Array(W).fill('t'));

  // ---------- The river and the stream ----------
  // Worked out as if the river were on the left: u is how far inland, v is along the bank.
  const side = pick(['left', 'right', 'top', 'bottom']);
  const upright = side === 'left' || side === 'right';
  const U = upright ? W : H;
  const V = upright ? H : W;
  const place = (u, v) => ({ left: [u, v], right: [W - 1 - u, v], top: [v, u], bottom: [v, H - 1 - u] }[side]);
  const wave = (a, b) => { const p = between(0, 7); const q = between(0, 7); const s = between(0.1, 0.16); return (t) => a * Math.sin(t * s + p) + b * Math.sin(t * s * 2.3 + q); };
  const bend = wave(1.4, 0.7);
  const bank = (v) => Math.round((upright ? 7 : 6) + bend(v));
  for (let v = 0; v < V; v++) for (let u = 0; u < bank(v); u++) { const [x, y] = place(u, v); kind[y][x] = 'w'; }

  const middle = V * between(0.36, 0.64);
  const wander = wave(3, 1.2);
  const crossings = [Math.round(U * between(0.3, 0.42)), Math.round(U * between(0.62, 0.8))];
  const line = [];
  for (let u = 0; u < U; u++) {
    const near = crossings.find((c) => Math.abs(u - c - 0.5) < 3.5); // straight at each bridge
    line.push(Math.round(middle + wander(near === undefined ? u : near)));
  }
  for (let u = 0; u < U; u++) {
    const from = Math.min(line[u], line[Math.max(0, u - 1)]);
    const to = Math.max(line[u], line[Math.max(0, u - 1)]) + 1;
    for (let v = from; v <= to; v++) { const [x, y] = place(u, v); if (inside(x, y)) kind[y][x] = 'w'; }
  }
  const bridges = crossings.map((u) => {
    const cells = [[u, line[u]], [u + 1, line[u]], [u, line[u] + 1], [u + 1, line[u] + 1]].map(([a, b]) => place(a, b));
    for (const [x, y] of cells) kind[y][x] = 'b';
    return { x: Math.min(...cells.map((c) => c[0])), y: Math.min(...cells.map((c) => c[1])), w: 2, h: 2, up: upright, ends: [place(u, line[u] - 2), place(u, line[u] + 3)] };
  });
  const sideOf = (x, y) => { // which side of the stream: 0 or 1
    const [u, v] = { left: [x, y], right: [W - 1 - x, y], top: [y, x], bottom: [H - 1 - y, x] }[side];
    return v < line[Math.max(0, Math.min(U - 1, u))] ? 0 : 1;
  };

  // ---------- Where things are ----------
  const water = (x, y) => kind[y][x] === 'w' || kind[y][x] === 'b';
  const dryFor = (x, y, r) => { for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (!inside(x + dx, y + dy, 1) || water(x + dx, y + dy)) return false; return true; };
  // The canoe lands on one side of the stream, and the mission is a long way off on the other.
  const home = roll() < 0.5 ? 0 : 1;
  const [lo, hi] = home ? [Math.max(...line) + 5, V - 6] : [5, Math.min(...line) - 5];
  if (hi < lo) return null;
  const landing = int(lo, hi);
  const [sx, sy] = place(bank(landing) + 2, landing);
  const [goalPicture, tall, half] = look.missions[mission]; // tall: how much room it needs behind it
  const spots = [];
  for (let y = tall + 2; y < H - 6; y++) {
    for (let x = half + 3; x < W - half - 3; x++) {
      if (sideOf(x, y) === home || Math.hypot(x - sx, y - sy) < 19) continue;
      let fits = dryFor(x, y + 2, 3);
      for (let dy = -tall; fits && dy <= 0; dy++) for (let dx = -half; fits && dx <= half; dx++) if (water(x + dx, y + dy)) fits = false;
      if (fits) spots.push([x, y]);
    }
  }
  if (!spots.length) return null;
  const [gx, gy] = pick(spots); // the middle of its foot
  // No trail runs behind the mission, where it could not be seen.
  const kept = new Set();
  if (tall > 1) for (let dy = -tall; dy <= 0; dy++) for (let dx = -half; dx <= half; dx++) kept.add(key(gx + dx, gy + dy));

  const clearings = [{ x: sx, y: sy, r: 3.2 }, { x: gx, y: gy + 2, r: 3.4 }];
  // A lookout on the river bank, for spotting dolphins.
  for (let n = 0; n < 40; n++) {
    const v = int(5, V - 6);
    if (Math.abs(v - landing) < 9 || line.slice(0, 14).some((l) => Math.abs(l - v) < 6)) continue;
    const [x, y] = place(bank(v) + 2, v);
    if (!inside(x, y, 4) || kept.has(key(x, y)) || Math.hypot(x - gx, y - gy) < 9) continue;
    clearings.push({ x, y, r: 3 });
    break;
  }
  for (let n = 0; n < 500 && clearings.length < 9; n++) {
    const c = { x: int(4, W - 5), y: int(4, H - 5), r: between(2, 3.4) };
    if (!dryFor(c.x, c.y, 3) || kept.has(key(c.x, c.y)) || clearings.some((o) => Math.hypot(o.x - c.x, o.y - c.y) < 8)) continue;
    clearings.push(c);
  }
  if (clearings.length < 6) return null;
  for (const c of clearings) {
    for (let y = Math.floor(c.y - c.r); y <= c.y + c.r; y++) {
      for (let x = Math.floor(c.x - c.r); x <= c.x + c.r; x++) {
        if (inside(x, y, 1) && !water(x, y) && !kept.has(key(x, y)) && Math.hypot(x - c.x, (y - c.y) * 1.15) <= c.r + roll() * 0.5) kind[y][x] = 'g';
      }
    }
  }

  // ---------- Trails ----------
  // The cheapest way over bumpy ground, so trails wind, and join up with trails already there.
  const bumps = Array.from({ length: H }, () => Array.from({ length: W }, () => 1 + 11 * roll() ** 2));
  function trail(a, b) {
    const best = new Map([[key(...a), 0]]);
    const came = new Map();
    const open = [[0, a[0], a[1]]];
    while (open.length) {
      let i = 0;
      for (let j = 1; j < open.length; j++) if (open[j][0] < open[i][0]) i = j;
      const [d, x, y] = open.splice(i, 1)[0];
      if (d > best.get(key(x, y))) continue;
      if (x === b[0] && y === b[1]) break;
      for (const [dx, dy] of AROUND) {
        const [nx, ny] = [x + dx, y + dy];
        if (!inside(nx, ny, 2) || !inside(nx + 1, ny + 1, 2) || water(nx, ny) || kept.has(key(nx, ny))) continue;
        const cost = d + (kind[ny][nx] === 'p' ? 0.8 : bumps[ny][nx]);
        if (cost < (best.get(key(nx, ny)) ?? Infinity)) { best.set(key(nx, ny), cost); came.set(key(nx, ny), [x, y]); open.push([cost, nx, ny]); }
      }
    }
    if (!came.has(key(...b)) && key(...a) !== key(...b)) return false;
    for (let at = b; at; at = came.get(key(...at))) {
      for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
        const [x, y] = [at[0] + dx, at[1] + dy];
        if (!water(x, y) && !kept.has(key(x, y))) kind[y][x] = 'p';
      }
    }
    return true;
  }
  for (const half2 of [0, 1]) {
    const ends = bridges.map((b) => b.ends[half2]);
    if (ends.some(([x, y]) => !inside(x, y, 3) || water(x, y) || kept.has(key(x, y)))) return null;
    const stops = [...clearings.filter((c) => sideOf(c.x, c.y) === half2).map((c) => [c.x, c.y]), ...ends];
    const joined = [stops.shift()];
    while (stops.length) {
      let close = null;
      for (const a of joined) for (const b of stops) { const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (!close || d < close.d) close = { a, b, d }; }
      if (!trail(close.a, close.b)) return null;
      joined.push(close.b);
      stops.splice(stops.indexOf(close.b), 1);
    }
    for (let n = 0; n < 2 && joined.length > 3; n++) trail(pick(joined), pick(joined)); // loops
  }
  for (const b of bridges) { // the ground at both ends of a bridge, as wide as it is
    for (let n = -2; n <= 3; n++) for (const k of [0, 1]) { const [x, y] = b.up ? [b.x + k, b.y + n] : [b.x + n, b.y + k]; if (inside(x, y, 1) && !water(x, y)) kind[y][x] = 'p'; }
  }

  // Wide glades beside the trails.
  for (let n = 0; n < look.glades; n++) {
    const c = { x: int(3, W - 4), y: int(3, H - 4), r: between(1.4, 2.8) };
    for (let y = Math.floor(c.y - c.r); y <= c.y + c.r; y++) for (let x = Math.floor(c.x - c.r); x <= c.x + c.r; x++) if (inside(x, y, 2) && kind[y][x] === 't' && !kept.has(key(x, y)) && Math.hypot(x - c.x, y - c.y) <= c.r) kind[y][x] = 'g';
  }

  const isOpen = (x, y) => inside(x, y) && 'gpb'.includes(kind[y][x]);
  // Every tile that can be walked to, and how far it is. shut: tiles not to use.
  function reach(from, shut = null) {
    const far = new Map([[key(...from), 0]]);
    const queue = [from];
    for (let i = 0; i < queue.length; i++) {
      const [x, y] = queue[i];
      for (const [dx, dy] of AROUND) {
        const k = key(x + dx, y + dy);
        if (far.has(k) || !isOpen(x + dx, y + dy) || (shut && shut.has(k))) continue;
        far.set(k, far.get(key(x, y)) + 1);
        queue.push([x + dx, y + dy]);
      }
    }
    return far;
  }
  const far = reach([sx, sy]);
  const goal = [gx, gy + 1];
  const steps = far.get(key(...goal));
  if (steps === undefined || steps < 28 || steps > 75) return null;
  // Glades that cannot be reached grow over.
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if ('gp'.includes(kind[y][x]) && !far.has(key(x, y))) kind[y][x] = 't';
  const openTiles = [];
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if ('gp'.includes(kind[y][x])) openTiles.push([x, y]);

  // ---------- Things ----------
  const props = [];
  const blocked = new Set();
  const shelter = []; // dry places in front of and beside each big tree
  // cx: the tile its middle is over; foot: the row it stands on. half2: over the join between cx and the next tile.
  const put = (name, cx, foot, over = 0) => {
    const { w, h } = PROPS[name];
    const [tw, th] = [tiles(w), tiles(h)];
    const x = cx - Math.floor(tw / 2);
    const p = { name, x, y: foot + 1 - th, ox: cx * TILE + 8 + over - (x * TILE + (tw * TILE) / 2) };
    props.push(p);
    return p;
  };
  const hidden = new Set(); // open ground behind a tree
  // How much open ground a tall thing would hide, from the row above its foot up. Nothing but a little is allowed.
  const hides = (x, y, r, tall2) => { const out = []; for (let dy = 2; dy < tall2; dy++) for (let dx = -r; dx <= r; dx++) if (isOpen(x + dx, y - dy)) out.push(key(x + dx, y - dy)); return out; };

  const m = put(goalPicture, gx, gy);
  m.goal = true;
  if (mission === 'camera') for (const dx of [-1, 0, 1]) blocked.add(key(gx + dx, gy));
  // Whatever stands on open ground must not cut anything off, and never stands near the landing, the mission or a bridge.
  const busy = (x, y, d) => [[sx, sy], [gx, gy + 1], ...bridges.map((b) => [b.x + 1, b.y + 1])].some(([ax, ay]) => Math.hypot(ax - x, ay - y) < d);

  // Trees on the thick ground, tall ones only where they do not hide a trail.
  const feet = [];
  const thick = shuffled(Array.from({ length: W * H }, (_, i) => [i % W, Math.floor(i / W)])).filter(([x, y]) => kind[y][x] === 't' && !kept.has(key(x, y)));
  // Those next to open ground go first, so there is always shelter close by.
  const byEdge = ([x, y]) => (isOpen(x, y + 1) || isOpen(x - 1, y) || isOpen(x + 1, y) ? 0 : 1);
  thick.sort((a, b) => byEdge(a) - byEdge(b));
  // Never in front of the mission.
  const byClimb = (x, y) => !look.water && bridges.some((b) => Math.hypot(b.x + 0.5 - x, b.y + 0.5 - y) < 3.5); // nor, in the desert, by a place to climb
  const inFront = (x, y, r, tall2) => y > gy && y - tall2 < gy && Math.abs(x - gx) <= r + half;
  for (const [x, y] of thick) {
    if (byClimb(x, y)) continue;
    if (feet.some(([fx, fy, d]) => Math.hypot((fx - x) * 0.85, (fy - y) * 1.25) < d)) continue;
    const r = roll();
    const [, pictures, radius, tall2, room, big] = look.big.find(([upTo]) => r < upTo);
    const lost = hides(x, y, radius, tall2);
    if (lost.length > 2 || inFront(x, y, radius, tall2)) continue;
    if (water(x, Math.min(H - 1, y + 1)) && !big) continue;
    lost.forEach((k) => hidden.add(k));
    feet.push([x, y, room]);
    put(pictures.length > 1 ? pick(pictures) : pictures[0], x, y);
    if (big) {
      for (const [dx, dy] of [[0, 1], [-1, 1], [1, 1], [-1, 0], [1, 0], [-2, 0], [2, 0]]) if (isOpen(x + dx, y + dy)) shelter.push([x + dx, y + dy, x, y]);
    }
  }
  if (mission === 'kapok') for (let dx = -2; dx <= 2; dx++) if (isOpen(gx + dx, gy + 1)) shelter.push([gx + dx, gy + 1, gx, gy]);
  // Bushes and ferns fill the gaps between them.
  const low = [];
  // Some close in at either side of the mission too.
  const sides = [...kept].map((k) => k.split(',').map(Number)).filter(([x, y]) => Math.abs(x - gx) >= half - (mission === 'waterfall' ? 1 : 0) && y < gy - 1);
  for (const [x, y] of [...sides, ...thick]) {
    if (byClimb(x, y)) continue;
    if (feet.some(([fx, fy]) => Math.abs(fx - x) < 2 && Math.abs(fy - y) < 1) || low.some(([lx, ly]) => Math.abs(lx - x) < 2 && Math.abs(ly - y) < 1.2) || inFront(x, y, 1, 2)) continue;
    low.push([x, y]);
    if (look.lowKeep && roll() > look.lowKeep) continue;
    const r = roll();
    put(look.low.find(([upTo]) => r < upTo)[1], x, y);
  }

  // Marching ants: lines from one side of a trail to the other, from their mound.
  const ants = [];
  for (const [x, y] of shuffled(openTiles)) {
    if (ants.length === 2) break;
    if (busy(x, y, 5) || ants.some((a) => Math.hypot(a.at[0] - x, a.at[1] - y) < 12)) continue;
    const flat = roll() < 0.5;
    const [dx, dy] = flat ? [1, 0] : [0, 1];
    let a = 0; let b = 0;
    while (a > -9 && isOpen(x + dx * (a - 1), y + dy * (a - 1))) a--;
    while (b < 9 && isOpen(x + dx * (b + 1), y + dy * (b + 1))) b++;
    if (b - a < 1 || b - a > 5) continue;
    const ends = [[x + dx * (a - 1), y + dy * (a - 1)], [x + dx * (b + 1), y + dy * (b + 1)]];
    if (ends.some(([ex, ey]) => !inside(ex, ey, 1) || kind[ey][ex] !== 't' || kept.has(key(ex, ey)))) continue;
    if (Array.from({ length: b - a + 1 }, (_, i) => key(x + dx * (a + i), y + dy * (a + i))).some((k) => hidden.has(k))) continue;
    if (roll() < 0.5) ends.reverse();
    ants.push({ at: [x, y], from: ends[0], to: ends[1], start: roll() * 7 });
    // The mound, in place of whatever plant was there.
    for (let i = props.length - 1; i >= 0; i--) if (look.plants.test(props[i].name)) { const p = props[i]; if (Math.abs(p.x + 1 - ends[0][0]) <= 1 && Math.abs(p.y + 1 - ends[0][1]) <= 1) props.splice(i, 1); }
    put(look.den, ends[0][0], ends[0][1]);
  }
  if (!ants.length) return null;

  // Spare supplies, spread out and well away from the canoe.
  const supplies = [];
  for (const [x, y] of shuffled(openTiles)) {
    if (supplies.length === 2) break;
    if (far.get(key(x, y)) < 12 || busy(x, y, 4) || hidden.has(key(x, y)) || supplies.some((s) => Math.hypot(s.x - x, s.y - y) < 11) || ants.some((a) => Math.hypot(a.at[0] - x, a.at[1] - y) < 4)) continue;
    supplies.push({ x, y, gone: false });
  }
  if (supplies.length < 2) return null;

  // Things on open ground, only where there is room to walk all the way round.
  const roomRound = (x, y, r) => { for (let dy = -1; dy <= 1; dy++) for (let dx = -r - 1; dx <= r + 1; dx++) if (!isOpen(x + dx, y + dy) || blocked.has(key(x + dx, y + dy))) return false; return true; };
  const taken = (x, y) => supplies.some((s) => Math.hypot(s.x - x, s.y - y) < 3) || ants.some((a) => Math.hypot(a.at[0] - x, a.at[1] - y) < 4);
  let loose = 0;
  for (const [x, y] of shuffled(openTiles)) {
    if (loose === 8) break;
    const name = pick(look.loose);
    const r = name === 'amz_log' ? 1 : 0;
    if (kind[y][x] === 'p' || busy(x, y, 5) || taken(x, y) || !roomRound(x, y, r)) continue;
    put(name, x, y);
    for (let dx = -r; dx <= r; dx++) blocked.add(key(x + dx, y));
    loose += 1;
  }

  // Deep mud. There is always a way round it. The bridges start broken, so that is true on each side of the
  // stream by itself: from the landing to both bridges, and from either bridge to the mission.
  const spans = bridges.flatMap((b) => [key(b.x, b.y), key(b.x + 1, b.y), key(b.x, b.y + 1), key(b.x + 1, b.y + 1)]);
  const across = 1 - home;
  const mustHome = [...bridges.map((b) => b.ends[home]), ...supplies.filter((s) => sideOf(s.x, s.y) === home).map((s) => [s.x, s.y])];
  const mustFar = [bridges[1].ends[across], goal, ...supplies.filter((s) => sideOf(s.x, s.y) !== home).map((s) => [s.x, s.y])];
  const passable = (shut) => { const a = reach([sx, sy], shut); if (mustHome.some((t) => !a.has(key(...t)))) return false; const b = reach(bridges[0].ends[across], shut); return mustFar.every((t) => b.has(key(...t))); };
  if (!passable(new Set([...spans, ...blocked]))) return null;
  const mud = new Set();
  let pools = 0;
  const lands = [[sx, sy]];
  const muds = []; // its shape, for painting and for wading into
  for (const [x, y] of shuffled(openTiles)) {
    if (pools === 4) break;
    if (busy(x, y, 5.5) || taken(x, y) || hidden.has(key(x, y)) || lands.some(([ax, ay]) => Math.hypot(ax - x, ay - y) < 7)) continue;
    const pool = [];
    const [rx, ry] = [between(1.2, 2.2), between(0.9, 1.5)];
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if ((dx / rx) ** 2 + (dy / ry) ** 2 <= 1 && isOpen(x + dx, y + dy) && kind[y + dy][x + dx] !== 'b' && !blocked.has(key(x + dx, y + dy))) pool.push(key(x + dx, y + dy));
    if (pool.length < 3) continue;
    if (!passable(new Set([...spans, ...mud, ...pool, ...blocked]))) continue;
    pool.forEach((k) => mud.add(k));
    muds.push({ x, y, rx, ry });
    lands.push([x, y]);
    pools += 1;
  }
  if (pools < 2) return null;
  const nearSide = reach([sx, sy], new Set([...spans, ...mud, ...blocked])); // before any bridge is mended

  // ---------- Animals ----------
  // Five kinds, or six with the rare jaguar, and a second of some. Each has up to three places of its own to
  // turn up in. At least three kinds live on the landing's side of the stream, enough to earn the clue.
  // A branch beside the trunk that no nearer tree hangs over.
  const perches = shuffled([...new Set(shelter.map(([, , fx, fy]) => key(fx, fy)))].map((k) => k.split(',').map(Number)))
    .filter(([x, y]) => y > 4 && Math.hypot(x - gx, y - gy) > 5 && !feet.some(([ox, oy]) => oy > y && oy - y < 6 && Math.abs(ox - x) < 4))
    .flatMap(([x, y]) => { const near = [[0, 1], [-1, 1], [1, 1]].find(([dx, dy]) => isOpen(x + dx, y + dy)); return near ? [{ x: x + near[0], y: y + near[1], tree: [x, y], side: roll() < 0.5 ? -1 : 1 }] : []; });
  const wetBy = (x, y, r) => { for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (inside(x + dx, y + dy) && kind[y + dy][x + dx] === 'w') return true; return false; };
  const gettable = reach([sx, sy], blocked);
  const ground = shuffled(openTiles).filter(([x, y]) => gettable.has(key(x, y)) && !hidden.has(key(x, y)) && !blocked.has(key(x, y)) && !mud.has(key(x, y)) && !busy(x, y, 5) && !taken(x, y) && roomRound(x, y, 0)).map(([x, y]) => ({ x, y }));
  // In the river, near enough to a bank that can be walked to.
  const [cx, cy] = place(bank(landing) - (upright ? 3 : 2), landing); // the canoe
  const swims = shuffled(Array.from({ length: W * H }, (_, i) => [i % W, Math.floor(i / W)])).filter(([x, y]) => {
    if (Math.hypot(x - cx, y - cy) < 9) return false;
    for (let dy = -2; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (!inside(x + dx, y + dy) || kind[y + dy][x + dx] !== 'w') return false;
    return openTiles.some(([ox, oy]) => Math.hypot(ox - x, oy - y) < 3.4);
  }).map(([x, y]) => ({ x, y }));
  const homes = { tree: perches, ground, wet: ground.filter((p) => wetBy(p.x, p.y, 3)), river: swims, far: ground.filter((p) => sideOf(p.x, p.y) !== home && Math.hypot(p.x - sx, p.y - sy) > 15) };
  const animals = [];
  const watched = (p) => openTiles.some(([x, y]) => Math.hypot(x - p.x, y - p.y) < 3.4 && nearSide.has(key(x, y)));
  const lairs = [];
  const settle = (name) => {
    const places = [];
    for (const p of homes[CREATURES[name].home]) {
      if (places.length === look.places) break;
      if (lairs.some((l) => Math.hypot(l.x - p.x, l.y - p.y) < look.apart)) continue;
      // Its other places are not far off, on the same side of the stream.
      if (places.length && (sideOf(p.x, p.y) !== sideOf(places[0].x, places[0].y) || Math.hypot(p.x - places[0].x, p.y - places[0].y) > 22)) continue;
      places.push(p);
      lairs.push(p);
    }
    if (places.length) animals.push({ kind: name, places, at: 0 });
    return places.length > 0;
  };
  const common = shuffled(Object.keys(CREATURES).filter((a) => !CREATURES[a].rare));
  const chosen = [];
  for (const name of common) if (chosen.length < 5 && settle(name)) chosen.push(name);
  if (roll() < 0.25) settle(Object.keys(CREATURES).find((a) => CREATURES[a].rare));
  for (const name of shuffled(chosen).slice(0, 2)) settle(name);
  if (new Set(animals.filter((a) => a.places.every((p) => (CREATURES[a.kind].water ? watched(p) : nearSide.has(key(p.x, p.y))))).map((a) => a.kind)).size < 3) return null;

  // On the water: the canoe, lilies, and reeds along the banks.
  put(look.ride, cx, cy, 0);
  const allWater = (x, y, w, h) => { for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) if (!inside(x + dx, y + dy) || kind[y + dy][x + dx] !== 'w') return false; return true; };
  const floating = [[cx, cy], ...animals.filter((a) => CREATURES[a.kind].water).flatMap((a) => a.places.map((p) => [p.x, p.y]))];
  const river = shuffled(Array.from({ length: W * H }, (_, i) => [i % W, Math.floor(i / W)])).filter(([x, y]) => kind[y][x] === 'w');
  let giants = 0; let pads = 0;
  for (const [x, y] of look.water ? river : []) {
    if (floating.some(([fx, fy]) => Math.hypot(fx - x, fy - y) < 7)) continue;
    if (giants < 2 && allWater(x - 2, y - 3, 5, 4)) { put('amz_giant_lily', x, y); giants += 1; floating.push([x, y]); } else if (pads < 6 && allWater(x - 1, y - 1, 3, 2)) { put('amz_lilies', x, y); pads += 1; floating.push([x, y]); }
  }
  let reeds = 0;
  for (const [x, y] of look.water ? thick : []) {
    if (reeds === 12) break;
    if (!AROUND.some(([dx, dy]) => inside(x + dx, y + dy) && kind[y + dy][x + dx] === 'w') || low.some(([lx, ly]) => Math.hypot(lx - x, ly - y) < 1.5) || isOpen(x, y - 1)) continue;
    low.push([x, y]);
    put('amz_reeds', x, y);
    reeds += 1;
  }
  // A tent by the landing, if there is thick jungle behind it to stand against.
  const canoe = { x: cx - 2, y: cy + 1 - look.rideTall, w: 4, h: look.rideTall };
  // It reaches the bank, so a child at the water's edge is beside it.
  if (side === 'left') canoe.w = bank(landing) - canoe.x;
  if (side === 'right') { const edge = W - bank(landing); canoe.w = canoe.x + canoe.w - edge; canoe.x = edge; }
  if (side === 'top') canoe.h = bank(landing) - canoe.y;
  if (side === 'bottom') { const edge = H - bank(landing); canoe.h = canoe.y + canoe.h - edge; canoe.y = edge; }

  // A pocket left behind the lost camera cannot be walked to.
  const walked = reach([sx, sy], blocked);
  for (const [x, y] of openTiles) if (!walked.has(key(x, y))) blocked.add(key(x, y));
  // The compass stone: somewhere on the landing's side of the stream.
  const nearAnts = (x, y) => ants.some(({ from, to }) => x >= Math.min(from[0], to[0]) - 1 && x <= Math.max(from[0], to[0]) + 1 && y >= Math.min(from[1], to[1]) - 1 && y <= Math.max(from[1], to[1]) + 1);
  const clear = new Set(openTiles.filter(([x, y]) => nearSide.has(key(x, y)) && !hidden.has(key(x, y)) && !blocked.has(key(x, y)) && !mud.has(key(x, y)) && !nearAnts(x, y) && !supplies.some((s) => Math.hypot(s.x - x, s.y - y) < 1.5) && Math.hypot(x - sx, y - sy) > 2.5
    && !bridges.some((b) => Math.hypot(b.x + 1 - x, b.y + 1 - y) < 3)).map(([x, y]) => key(x, y)));
  const known = new Map();
  const stone = shuffled(openTiles).find(([x, y]) => clear.has(key(x, y)) && Math.hypot(x - sx, y - sy) > 6 && trailFrom(clear, x, y, points, legs, known));
  if (!stone) return null;
  // A last look: with either bridge mended by itself, the mission can be walked to without mud.
  const spanOf = (b) => [key(b.x, b.y), key(b.x + 1, b.y), key(b.x, b.y + 1), key(b.x + 1, b.y + 1)];
  if (bridges.some((_, n) => !reach([sx, sy], new Set([...spanOf(bridges[1 - n]), ...mud, ...blocked])).has(key(...goal)))) return null;
  // Both bridges are broken until they are mended, so everything needed for that is on this side.
  for (const b of bridges) { b.mended = false; b.stand = { x: b.ends[home][0], y: b.ends[home][1] }; }

  const grid = kind.map((row, y) => row.map((k, x) => ('gpb'.includes(k) && !blocked.has(key(x, y)) ? '.' : '#')).join(''));
  const byAnts = (x, y) => ants.some(({ from, to }) => x >= Math.min(from[0], to[0]) - 2 && x <= Math.max(from[0], to[0]) + 2 && y >= Math.min(from[1], to[1]) - 2 && y <= Math.max(from[1], to[1]) + 2);
  // Three explorer's notes for the questions at the end (js/content/trip-quiz.js): two beside the trails before
  // the stream, and one near the mission. In plain sight, with no mud on the way, and clear of everything else.
  const walk = reach(goal, new Set([...spans, ...mud, ...blocked]));
  const things = [[sx, sy], stone, ...bridges.map((b) => [b.x + 1, b.y + 1]), ...supplies.map((s) => [s.x, s.y])];
  const lying = shuffled(openTiles).filter(([x, y]) => kind[y][x] === 'p' && !hidden.has(key(x, y)) && !blocked.has(key(x, y)) && !mud.has(key(x, y)) && !byAnts(x, y) && things.every(([ax, ay]) => Math.hypot(ax - x, ay - y) >= 4));
  const notes = [];
  for (const [x, y] of lying) if (notes.length < 2 && nearSide.get(key(x, y)) <= 40 && notes.every((n) => Math.hypot(n.x - x, n.y - y) >= 9)) notes.push({ x, y });
  if (notes.length < 2) return null;
  const last = lying.find(([x, y]) => { const d = walk.get(key(x, y)); return d >= 6 && d <= 16 && Math.hypot(x - goal[0], y - goal[1]) >= 5; });
  if (!last) return null;
  notes.push({ x: last[0], y: last[1] });
  // The ridge: rocks all the way along it but for the places to climb. It is not water, so it is marked 'r'.
  if (!look.water) {
    for (let u = 0; u < U; u++) {
      for (let v = 0; v < V; v++) { const [x, y] = place(u, v); if (kind[y][x] === 'w' && u >= bank(v)) kind[y][x] = 'r'; }
    }
    for (let u = 0; u < U - 1; u += 2) {
      if (crossings.some((c) => u + 1 >= c && u <= c + 1)) { u = crossings.find((c) => u + 1 >= c && u <= c + 1); continue; } // carries on just after it
      const cells = [[u, line[u]], [u, line[u] + 1], [u + 1, line[u + 1]], [u + 1, line[u + 1] + 1]];
      if (u + 1 < bank(line[u])) continue;
      const at = cells.map(([a, b]) => place(a, b));
      const [xs, ys] = [at.map((c) => c[0]), at.map((c) => c[1])];
      // Just below a place to climb sideways, something lower, so that the ladder can be seen.
      const under = !upright && crossings.some((c) => (side === 'top' ? u === c + 2 : u < c && u >= c - 3));
      put(under ? 'sah_boulders' : pick(['sah_cliff_a', 'sah_cliff_b']), Math.floor((Math.min(...xs) + Math.max(...xs)) / 2), Math.max(...ys), (Math.min(...xs) + Math.max(...xs)) % 2 ? 8 : 0);
    }
  }
  const dryPlaces = shelter.filter(([x, y]) => grid[y][x] === '.' && !mud.has(key(x, y)) && !byAnts(x, y));
  return {
    notes,
    animals, clear, points, legs, stone: { x: stone[0], y: stone[1] },
    W, H, side, kind, mud, muds, bridges, props, grid, ants, supplies, shelter: dryPlaces, steps, canoe,
    start: { x: sx, y: sy, dir: { left: 'right', right: 'left', top: 'down', bottom: 'up' }[side] },
    goal: { x: gx, y: gy, square: [Math.floor(gx / SQUARE), H / SQUARE - 1 - Math.floor(gy / SQUARE)] },
    seed: Math.floor(roll() * 100000),
  };
}
