// Corridor Dash: the running itself, kept apart from the drawing so it can be tested (design in the
// project doc app/arcade-design.md, agreed 22 Dec 2026). The child's character runs along the school
// corridor; a tap jumps over whatever has been left lying about. Three hearts.
// Distances are in "units" (one pixel of the character), so every screen size plays the same.

export const DASH = {
  ground: 100,        // the floor the character runs on (down is bigger)
  x: 34,              // how far across the character runs
  gravity: 530,
  jump: -212,         // speed after a tap (up is negative)
  early: 0.14,        // a tap this many seconds before landing still jumps
  hearts: 3,
  safe: 1.6,          // seconds nothing can be bumped after losing a heart
  speed: [78, 152],   // first and last running speed
  creep: 0.9,         // after that, a little faster for each thing jumped...
  fastest: 250,       // ...up to this
  wait: [[1.9, 2.7], [1.0, 1.6]], // seconds between things, at first and at full speed
  hardestAt: 45,      // things jumped by which it is at full speed
  quick: 0.75,         // long goes: jumps get up to this much quicker (same height, less time in the air)...
  quickOver: 90,      // ...over this many things after hardestAt
  pairsFrom: 14,      // two things close together appear after this many
};

// Things to jump over: width and height in units.
export const THINGS = {
  bag: [15, 13], books: [15, 12], ball: [10, 10], bucket: [12, 13], sign: [11, 16], cat: [24, 13],
};
const KINDS = Object.keys(THINGS);

// The parts that can bump, from the middle of the character's feet: a little smaller than the
// picture, so near misses count as misses.
const HALF = 4;
const TALL = 22;
const TRIM = 2;

export function newDash(rng = Math.random) {
  const S = DASH;
  const d = { y: 0, vy: 0, dist: 0, hard: 0, speed: S.speed[0], score: 0, jumped: 0, stars: 0, hearts: S.hearts, safe: 0, quick: 1, over: false, things: [], prizes: [], landed: 0 };
  const mix = ([a, b]) => a + (b - a) * d.hard;
  let wish = 0; // time left on a tap made just before landing
  let gap = 150; // units until the next thing appears
  let lastKind = null;

  function addThings() {
    const at = 300;
    const next = () => {
      const kinds = KINDS.filter((k) => k !== lastKind);
      lastKind = kinds[Math.floor(rng() * kinds.length)];
      return lastKind;
    };
    const put = (kind, x) => {
      const [w, h] = THINGS[kind];
      d.things.push({ kind, x, w, h, passed: false, hit: false, look: Math.floor(rng() * 1000) });
      return w;
    };
    const w = put(next(), at);
    let wide = w;
    if (d.jumped >= S.pairsFrom && rng() < (d.jumped > S.hardestAt ? 0.5 : 0.3)) wide += put(next(), at + w + 1) + 1;
    const [low, high] = [mix([S.wait[0][0], S.wait[1][0]]), mix([S.wait[0][1], S.wait[1][1]])];
    const seconds = low + rng() * (high - low);
    gap = seconds * d.speed;
    // Gold stars: over the top of the jump, or along the floor on the way to the next thing.
    const r = rng();
    if (r < 0.45) [-13, 0, 13].forEach((dx) => d.prizes.push({ x: at + wide / 2 + dx, y: dx ? 40 : 45, got: false }));
    else if (r < 0.8 && gap > 130) [0, 13, 26].forEach((dx) => d.prizes.push({ x: at + wide + gap / 2 - 13 + dx, y: 12, got: false }));
  }

  // Tap: jump now, or as soon as the feet touch the floor if that is about to happen.
  // Returns true if the character left the floor straight away.
  d.tap = () => {
    if (d.over) return false;
    if (d.y > 0) { wish = S.early; return false; }
    d.vy = S.jump * d.quick;
    d.y = 0.01;
    return true;
  };

  // Move on by dt seconds (keep it small). Returns a list of what happened: 'star', 'jumped', 'bump',
  // 'land', 'jump' (a tap made just before landing), 'over'.
  d.step = (dt) => {
    const events = [];
    if (d.over) return events;
    d.hard = Math.min(1, d.jumped / S.hardestAt);
    d.speed = Math.min(S.fastest, mix(S.speed) + Math.max(0, d.jumped - S.hardestAt) * S.creep);
    // Only changed on the floor, so a jump never speeds up half way.
    if (d.y === 0) d.quick = 1 + S.quick * Math.max(0, Math.min(1, (d.jumped - S.hardestAt) / S.quickOver));
    if (d.safe > 0) d.safe = Math.max(0, d.safe - dt);
    if (wish > 0) wish -= dt;
    // y is the height of the feet above the floor.
    if (d.y > 0) {
      d.vy += S.gravity * d.quick * d.quick * dt;
      d.y -= d.vy * dt;
      if (d.y <= 0) {
        d.y = 0;
        d.vy = 0;
        events.push('land');
        if (wish > 0) { wish = 0; d.tap(); events.push('jump'); }
      }
    }
    const dx = d.speed * dt;
    d.dist += dx;
    gap -= dx;
    if (gap <= 0) addThings();
    for (const t of d.things) {
      t.x -= dx;
      const across = S.x + HALF > t.x + TRIM && S.x - HALF < t.x + t.w - TRIM;
      if (across && d.y < t.h - TRIM && !t.hit && d.safe <= 0) {
        t.hit = true;
        d.hearts -= 1;
        d.safe = S.safe;
        events.push('bump');
        if (d.hearts <= 0) { d.over = true; events.push('over'); return events; }
      }
      if (!t.passed && t.x + t.w < S.x - HALF) {
        t.passed = true;
        d.jumped += 1;
        if (!t.hit) { d.score += 1; events.push('jumped'); }
      }
    }
    for (const p of d.prizes) {
      p.x -= dx;
      if (!p.got && Math.abs(p.x - S.x) < HALF + 6 && p.y > d.y - 4 && p.y < d.y + TALL + 5) {
        p.got = true;
        d.stars += 1;
        d.score += 1;
        events.push('star');
      }
    }
    while (d.things.length && d.things[0].x < -40) d.things.shift();
    while (d.prizes.length && (d.prizes[0].x < -40 || d.prizes[0].got)) d.prizes.shift();
    return events;
  };
  return d;
}
