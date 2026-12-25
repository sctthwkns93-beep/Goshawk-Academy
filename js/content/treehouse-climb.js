// Treehouse Climb: the bouncing, the branches and the difficulty, kept apart from the drawing so they
// can be tested (design in the project doc app/arcade-design.md, agreed 25 Dec 2026). The child's
// character bounces up from branch to branch by itself and the child steers left and right. It never
// ends until a fall. The score is the height of the highest branch landed on.
// Distances are in "units" (one pixel of the character); y is the height above the grass.

export const CLIMB = {
  wide: 170,        // the climbing space, the same on every screen so heights compare fairly
  gravity: 560,
  bounce: 250,      // an ordinary bounce rises about 55 units
  spring: 400,      // a mushroom: about 140
  speed: 112,       // steering
  grip: 640,        // how quickly steering takes hold
  half: 5,          // half the width of the feet
  fall: 122,        // falling this far below the highest point reached ends the go
  metre: 20,        // units in a metre
  house: 500,       // a treehouse, with a wide deck to land on, every 25 m
  hardest: 3600,    // the height where it stops getting harder (180 m)
  gap: [27, 44],    // the climb to the next branch: easiest, hardest
  width: [46, 26],  // how wide branches are
  reach: [48, 60],  // how far across the next branch can be
  twigs: [0, 0.3],  // chance of a twig, which snaps after one bounce
  regrow: 3,        // seconds until it grows back, so nobody is ever left with no way up
  slides: [0, 0.28], // chance of a branch that swings from side to side
  spare: [0.5, 0.12], // chance of a second branch beside it
  mushrooms: 0.07,
};
const between = ([a, b], k) => a + (b - a) * k;
export const metres = (y) => Math.floor(y / CLIMB.metre);

// Where the left end of a branch is at a time.
export const branchX = (b, t) => (b.swing ? b.x + Math.sin(t * b.pace + b.phase) * b.swing : b.x);

// random: a function like Math.random, so tests can repeat a climb.
export function newClimb(random = Math.random) {
  const S = CLIMB;
  const d = {
    x: S.wide / 2, y: 0, vx: 0, vy: 0, way: 1, time: 0,
    peak: 0,       // the highest the feet have been
    best: 0,       // the highest branch landed on
    houses: 0,     // treehouses reached
    over: false,
    branches: [],  // { kind: 'branch' | 'twig' | 'house', x, y, w, swing, mushroom, gone }; gone: when a twig snapped
  };
  let nextY = 0;
  let nextHouse = S.house;
  let lastX = S.wide / 2; // the middle of the last branch on the way up
  let lastSpare = null; // the middle of the spare branch beside it, if there was one
  let twigRun = 0;
  let afterHouse = false;

  function grow() {
    const k = Math.min(1, nextY / S.hardest);
    nextY += between(S.gap, k) * (0.85 + random() * 0.15);
    if (nextY > nextHouse - 14) {
      nextY = Math.min(nextY, nextHouse);
      d.branches.push({ kind: 'house', x: S.wide / 2 - 48, w: 96, y: nextY, number: Math.round(nextHouse / S.house) });
      // The house stands on the left of its deck, so the next branch goes up on the right.
      lastX = S.wide / 2 + 14;
      afterHouse = true;
      lastSpare = null;
      nextHouse += S.house;
      twigRun = 0;
      return;
    }
    const w = between(S.width, k);
    // Never straight after a twig: there would be no second chance to time it.
    const swings = twigRun === 0 && nextY > 300 && random() < between(S.slides, k);
    const swing = swings ? 14 + random() * 12 : 0;
    // Close enough to reach, never right above, and never off the edge.
    const far = between(S.reach, k) - swing;
    const edge = w / 2 + swing + 2;
    let side = random() < 0.5 ? -1 : 1;
    const step = 12 + random() * (far - 12);
    if (lastX + side * step < edge || lastX + side * step > S.wide - edge) side = -side;
    let mid = Math.max(edge, Math.min(S.wide - edge, lastX + side * step));
    // After a spare branch, the next one goes between the two, so neither is a dead end.
    if (lastSpare !== null) mid = Math.max(edge, Math.min(S.wide - edge, (lastX + lastSpare) / 2 + (random() - 0.5) * 2 * Math.max(0, far - Math.abs(lastX - lastSpare) / 2)));
    if (afterHouse) mid = Math.min(S.wide - edge, S.wide / 2 + 34 + random() * 14);
    lastSpare = null;
    const twig = !swings && twigRun < 2 && random() < between(S.twigs, k);
    twigRun = twig ? twigRun + 1 : 0;
    const main = { kind: twig ? 'twig' : 'branch', x: mid - w / 2, w, y: nextY };
    if (swings) Object.assign(main, { swing, pace: 1.1 + random() * 0.5, phase: random() * 6 });
    else if (!twig && nextY > 200 && random() < S.mushrooms) main.mushroom = mid + (random() - 0.5) * (w - 20);
    d.branches.push(main);
    if (!swings && !afterHouse && random() < between(S.spare, k)) {
      const x = mid < S.wide / 2 ? S.wide - w - 4 - random() * 20 : 4 + random() * 20;
      const apart = Math.abs(x + w / 2 - mid);
      if (apart > w + 12 && apart < 116) { d.branches.push({ kind: 'branch', x, w, y: nextY - random() * 4 }); lastSpare = x + w / 2; }
    }
    lastX = mid;
    afterHouse = false;
  }
  const fill = () => { while (nextY < d.peak + 420) grow(); };
  fill();

  // Moves on by dt seconds (keep it small). dir: -1, 0 or 1. Returns what happened: 'bounce', 'spring',
  // 'snap', 'house', 'fell'.
  d.step = (dt, dir) => {
    const events = [];
    if (d.over) return events;
    d.time += dt;
    for (const b of d.branches) if (b.gone && d.time - b.gone > S.regrow) b.gone = 0;
    if (dir) d.way = dir;
    const change = S.grip * dt;
    d.vx += Math.max(-change, Math.min(change, dir * S.speed - d.vx));
    d.x = Math.max(S.half + 2, Math.min(S.wide - S.half - 2, d.x + d.vx * dt));
    const feet = d.y;
    d.vy -= S.gravity * dt;
    d.y += d.vy * dt;
    if (d.vy <= 0) {
      let on = null;
      for (const b of d.branches) {
        if (b.gone || feet < b.y || d.y > b.y) continue;
        const x = branchX(b, d.time);
        if (d.x + S.half > x && d.x - S.half < x + b.w && (!on || b.y > on.y)) on = b;
      }
      if (on) {
        d.y = on.y;
        const springy = on.mushroom !== undefined && Math.abs(d.x - on.mushroom) < 11;
        d.vy = springy ? S.spring : S.bounce;
        events.push(springy ? 'spring' : 'bounce');
        if (on.kind === 'twig') { on.gone = d.time; events.push('snap'); }
        if (on.kind === 'house' && on.number > d.houses) { d.houses = on.number; events.push('house'); }
        d.best = Math.max(d.best, on.y);
      } else if (d.y <= 0 && feet >= 0) { d.y = 0; d.vy = S.bounce; events.push('bounce'); } // the grass
    }
    if (d.y > d.peak) {
      d.peak = d.y;
      d.branches = d.branches.filter((b) => b.y > d.peak - 320);
      fill();
    }
    if (d.y < d.peak - S.fall) { d.over = true; events.push('fell'); }
    return events;
  };
  return d;
}
