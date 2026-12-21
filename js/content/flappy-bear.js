// Flappy Bear: the flying itself, kept apart from the drawing so it can be tested (design in
// app/arcade-design.md, agreed 21 Dec 2026). A bear holding a balloon drifts down; each tap lifts it.
// Distances are in "units": the sky is always 160 units tall, so every screen size plays the same.

export const BEAR = {
  height: 160,
  ground: 146, // the bear lands on this
  x: 34, // how far across the bear flies
  gravity: 250,
  lift: -80, // speed after a tap (up is negative)
  maxFall: 120,
  trunk: 9, // half the width of a tree or beehive that can be bumped
  spacing: 92, // from one tree to the next
  gap: [88, 62], // first and last gap size
  speed: [38, 58], // first and last flying speed
  sway: [22, 40], // most a gap moves up or down from the one before
  hardestAt: 40, // the score by which it is as hard as it gets
};

// The parts of the bear that can bump, from the middle of its body: [left, right, top, bottom].
// A little smaller than the picture, so near misses count as misses.
export const BODY = [-5, 5, -6, 7];
export const BALLOON = [-1, 7, -23, -13];

export function newFlight(rng = Math.random) {
  const S = BEAR;
  const f = { y: 78, vy: 0, dist: 0, score: 0, over: null, trees: [], hard: 0 };
  const mix = ([a, b]) => a + (b - a) * f.hard;
  let nextX = S.x + 120;

  function addTree() {
    const gap = mix(S.gap);
    const low = 16 + gap / 2, high = S.ground - 12 - gap / 2;
    const last = f.trees.length ? f.trees[f.trees.length - 1].mid : 80;
    // Never too far up or down from the one before, so there is always a way through.
    const mid = Math.max(low, Math.min(high, last + (rng() * 2 - 1) * mix(S.sway)));
    f.trees.push({ x: nextX, mid, top: mid - gap / 2, bottom: mid + gap / 2, passed: false, look: Math.floor(rng() * 1000) });
    nextX += S.spacing;
  }

  const hits = ([l, r, t, b], tree) => S.x + r > tree.x - S.trunk && S.x + l < tree.x + S.trunk
    && (f.y + t < tree.top || f.y + b > tree.bottom);

  f.tap = () => { if (!f.over) f.vy = S.lift; };

  // Move on by dt seconds (keep it small). Returns 'point', 'bump' or null.
  f.step = (dt) => {
    if (f.over) return null;
    f.hard = Math.min(1, f.score / S.hardestAt);
    f.vy = Math.min(S.maxFall, f.vy + S.gravity * dt);
    f.y += f.vy * dt;
    if (f.y < 22) { f.y = 22; f.vy = Math.max(0, f.vy); } // the balloon bobs along the top of the sky
    const dx = mix(S.speed) * dt;
    f.dist += dx;
    nextX -= dx;
    let event = null;
    for (const t of f.trees) {
      t.x -= dx;
      if (!t.passed && t.x < S.x) { t.passed = true; f.score += 1; event = 'point'; }
      if (hits(BODY, t) || hits(BALLOON, t)) f.over = 'tree';
    }
    if (f.y + BODY[3] >= S.ground) { f.y = S.ground - BODY[3]; f.over = 'ground'; }
    if (f.over) return 'bump';
    if (f.trees.length && f.trees[0].x < -30) f.trees.shift();
    while (nextX < 420) addTree();
    return event;
  };
  while (nextX < 420) addTree();
  return f;
}
