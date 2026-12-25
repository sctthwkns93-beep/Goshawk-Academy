// Lost Property: the running, jumping and levels, kept apart from the drawing so they can be tested
// (design in the project doc app/arcade-design.md, agreed 25 Dec 2026). The child's character
// explores the school, finds every lost item and takes them all to the office. No game over: a slip
// goes back to the last checkpoint. Time is the only score, and each level has its own.
// Distances are in "units" (one pixel of the character). x goes right; y is the height above the
// floor, so up is bigger.

export const LOST = {
  speed: 92,        // running
  grip: 900,        // how quickly running starts and stops on the ground...
  airGrip: 620,     // ...and in the air
  gravity: 620,
  jump: 238,        // a full jump rises about 45 units
  cut: 0.45,        // letting go of jump early keeps this much of the rise, for small hops
  fall: 300,        // fastest fall
  early: 0.13,      // a jump pressed this many seconds before landing still counts
  late: 0.1,        // so does one this many seconds after running off an edge
  slip: 0.8,        // seconds from a slip to standing at the checkpoint
  safe: 1.3,        // seconds nothing can be bumped after that
  half: 4,          // half the width of the feet
  tall: 22,         // the height that can be bumped or can grab
};

// A level:
//   floor: [from, to] stretches of ground. Between them is a pit to jump over.
//   tops: things to stand on, { kind, x, w, y } (y: the height of the top). They can be jumped up
//     through and walked past, so nobody ever gets stuck. slide: [to x, seconds there and back].
//   items: { kind, x, y } (y: the middle of the item).
//   flags: checkpoints, by x. The start is one too.
//   movers: things that bump. robot: rolls between two places. ball: bounces between them.
export const LEVELS = [
  {
    key: 'corridors', name: 'The corridors', look: 'corridor', start: 34, office: 1690, end: 1740,
    floor: [[0, 300], [336, 610], [704, 1040], [1164, 1440], [1492, 1740]],
    tops: [
      { kind: 'bench', x: 104, w: 38, y: 14 },
      { kind: 'desk', x: 166, w: 38, y: 24 },
      { kind: 'shelf', x: 222, w: 44, y: 56 },
      { kind: 'desk', x: 430, w: 38, y: 24 },
      { kind: 'shelf', x: 484, w: 38, y: 54 },
      { kind: 'shelf', x: 546, w: 42, y: 84 },
      { kind: 'trolley', x: 612, w: 34, y: 10, slide: [668, 4.4] },
      { kind: 'desk', x: 756, w: 38, y: 24 },
      { kind: 'lockers', x: 806, w: 56, y: 52 },
      { kind: 'shelf', x: 890, w: 40, y: 80 },
      { kind: 'shelf', x: 962, w: 44, y: 80 },
      { kind: 'crates', x: 1064, w: 28, y: 14 },
      { kind: 'crates', x: 1118, w: 28, y: 32 },
      { kind: 'lockers', x: 1254, w: 42, y: 36 },
      { kind: 'shelf', x: 1318, w: 44, y: 68 },
      { kind: 'shelf', x: 1242, w: 48, y: 98 },
      { kind: 'bench', x: 1516, w: 38, y: 14 },
      { kind: 'lockers', x: 1570, w: 42, y: 46 },
    ],
    items: [
      { kind: 'bottle', x: 185, y: 34 },
      { kind: 'lunchbox', x: 244, y: 64 },
      { kind: 'cap', x: 567, y: 93 },
      { kind: 'book', x: 657, y: 46 },
      { kind: 'pencils', x: 984, y: 88 },
      { kind: 'scarf', x: 940, y: 8 },
      { kind: 'umbrella', x: 1132, y: 66 },
      { kind: 'jumper', x: 1262, y: 107 },
    ],
    flags: [360, 726, 1188, 1504],
    movers: [
      { kind: 'robot', from: 410, to: 560, time: 6.4 },
      { kind: 'bounce', from: 880, to: 1010, time: 5.6 },
      { kind: 'robot', from: 1236, to: 1406, time: 5.2 },
    ],
  },
];
export const levelOf = (key) => LEVELS.find((l) => l.key === key) || LEVELS[0];

// Things that bump: half the width and the height of the part that counts, a little smaller than
// the picture, so near misses count as misses.
export const BUMPS = { robot: [7, 8], bounce: [4, 9] };
const BOUNCE_HIGH = 34;

// There and back again: 0 to 1 to 0, over this many seconds.
const sway = (t, seconds) => { const p = (t / seconds) % 1; return p < 0.5 ? p * 2 : 2 - p * 2; };

// Where a mover is at a time, which way it is going, and how high.
export function moverAt(m, t) {
  const p = sway(t, m.time);
  return {
    x: m.from + (m.to - m.from) * p,
    y: m.kind === 'bounce' ? Math.abs(Math.sin(t * 3.4)) * BOUNCE_HIGH : 0,
    way: (t / m.time) % 1 < 0.5 ? 1 : -1,
  };
}
export const topX = (p, t) => (p.slide ? p.x + (p.slide[0] - p.x) * sway(t, p.slide[1]) : p.x);

export function newLost(level) {
  const S = LOST;
  const d = {
    level, x: level.start, y: 0, vx: 0, vy: 0, way: 1,
    time: 0,          // seconds since the child first moved: the score
    world: 0,         // seconds for the things that move
    going: false, done: false, slips: 0, slipT: 0, safe: 0, flag: -1,
    on: null,         // what the feet are on: 'floor', one of tops, or null in the air
    items: level.items.map((i) => ({ ...i, got: false })),
  };
  let wish = 0; // time left on a jump pressed just before landing
  let late = 0; // time left to jump after running off an edge
  let rising = false; // in a jump that can still be cut short
  let shut = false; // already told that the office is shut, this visit

  d.left = () => d.items.filter((i) => !i.got).length;
  d.on = 'floor';

  const overFloor = (x) => level.floor.some(([a, b]) => x + S.half > a && x - S.half < b);

  // Press jump. Let go with d.release().
  d.jump = () => { if (!d.done) { wish = S.early; d.going = true; } };
  d.release = () => { if (rising && d.vy > 0) d.vy *= S.cut; rising = false; };

  // Moves on by dt seconds (keep it small). dir: -1, 0 or 1. Returns what happened: 'jump', 'land',
  // 'item', 'flag', 'slip', 'back' (standing at the checkpoint again), 'shut', 'done'.
  d.step = (dt, dir) => {
    const events = [];
    if (d.done) return events;
    if (dir) d.going = true;
    const before = d.world;
    d.world += dt;
    if (d.going) d.time += dt;
    if (d.slipT > 0) {
      d.slipT -= dt;
      if (d.slipT <= 0) {
        d.x = d.flag < 0 ? level.start : level.flags[d.flag];
        Object.assign(d, { y: 0, vx: 0, vy: 0, on: 'floor', way: 1, slipT: 0, safe: S.safe });
        wish = 0; late = 0; rising = false;
        events.push('back');
      }
      return events;
    }
    d.safe = Math.max(0, d.safe - dt);
    wish = Math.max(0, wish - dt);
    late = d.on ? S.late : Math.max(0, late - dt);

    // Along.
    if (dir) d.way = dir;
    const want = dir * S.speed;
    const change = (d.on ? S.grip : S.airGrip) * dt;
    d.vx += Math.max(-change, Math.min(change, want - d.vx));
    if (d.on && d.on.slide) d.x += topX(d.on, d.world) - topX(d.on, before); // carried along
    d.x = Math.max(8, Math.min(level.end - 8, d.x + d.vx * dt));

    // Up and down.
    if (wish > 0 && late > 0) {
      wish = 0; late = 0; rising = true;
      d.vy = S.jump;
      d.on = null;
      events.push('jump');
    }
    const wasOn = d.on;
    const feet = d.y;
    d.vy = Math.max(-S.fall, d.vy - S.gravity * dt);
    d.y += d.vy * dt;
    d.on = null;
    if (d.vy <= 0) {
      rising = false;
      let best = null;
      for (const p of level.tops) {
        const px = topX(p, d.world);
        if (d.x + S.half > px && d.x - S.half < px + p.w && feet >= p.y - 0.01 && d.y <= p.y && (!best || p.y > best.y)) best = p;
      }
      if (best) { d.y = best.y; d.on = best; } else if (feet >= -0.01 && d.y <= 0 && overFloor(d.x)) { d.y = 0; d.on = 'floor'; }
      if (d.on) { d.vy = 0; if (!wasOn) events.push('land'); }
    }

    // Slips: into a pit, or bumped.
    let slipped = d.y < -20;
    if (!slipped && d.safe <= 0) {
      for (const m of level.movers) {
        const at = moverAt(m, d.world), [half, tall] = BUMPS[m.kind];
        if (Math.abs(at.x - d.x) < half + S.half && d.y < at.y + tall && d.y + S.tall > at.y) slipped = true;
      }
    }
    if (slipped) {
      d.slips += 1;
      d.slipT = S.slip;
      d.on = null;
      events.push('slip');
      return events;
    }

    for (const i of d.items) {
      if (!i.got && Math.abs(i.x - d.x) < S.half + 8 && i.y > d.y - 5 && i.y < d.y + S.tall + 6) { i.got = true; events.push('item'); }
    }
    level.flags.forEach((x, n) => { if (n > d.flag && d.on === 'floor' && d.x >= x - 6) { d.flag = n; events.push('flag'); } });

    // The office opens once everything is found.
    const near = Math.abs(d.x - level.office) < 14 && d.on === 'floor';
    if (near && !d.left()) { d.done = true; events.push('done'); } else if (near && !shut) { shut = true; events.push('shut'); }
    if (Math.abs(d.x - level.office) > 60) shut = false;
    return events;
  };
  return d;
}
