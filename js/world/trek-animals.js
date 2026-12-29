// The Amazon's animals and the child's camera (project doc app/geography-trips.md, step 4). Used by
// trek-play.js. Walking or running close to an animal makes it wary and then it is off; creeping (the
// button beside the camera) or standing still keeps it calm. One that was frightened comes back later,
// somewhere else. Each poses for ONE photo, then leaves for good (Scott, 28 Dec 2026), so it pays to wait.
// A photo is worth 1 to 3 stars: one for the animal, one for being close, one for catching its big moment.
// land.animals: [{ kind, places: [{ x, y, tree?: [x, y] }], at }] in tiles, from the map maker.
import { ALL_ANIMALS as ANIMALS } from '../content/trip-places.js';

const TILE = 16;
const middle = (t) => t * TILE + TILE / 2;
export const RANGE = 7 * TILE; // how far the camera can see an animal
const CLOSE = 3.3 * TILE; // near enough for the star for being close
const CLOSE_WATER = 4.6 * TILE; // the dolphin cannot be walked up to
const FEEL = 6.5; // tiles: how near a child must be for an animal to notice them walking
const TELL = 0.45; // seconds of fidgeting just before its big moment
const MOMENT = 1.6; // how long the big moment lasts, or twice this with the golden camera (golden)
const GRACE = 0.25; // still counts just after it
const AWAY = [14, 22]; // seconds before one that ran off is back
const between = ([a, b]) => a + Math.random() * (b - a);

export function createAnimals({ ctx, walker, calm, play, picture, view, land, pre, golden, flash }) {
  const lasts = golden ? MOMENT * 2 : MOMENT;
  const list = land.animals;
  for (const a of list) if (!a.state) Object.assign(a, { state: 'here', wary: 0, clock: between([1, 4]), moment: 0, t: 0 });
  let coolDown = 0;
  let snap = null; // a photo to be taken when the next picture has been drawn
  let aim = null; // the animal in the viewfinder

  const info = (a) => ANIMALS[a.kind];
  // Where its feet (or the bottom of its branch) are, and the place on the ground that counts for being near it.
  function where(a) {
    const p = a.places[a.at];
    if (p.tree) return { x: middle(p.tree[0]) + p.side * 13, y: middle(p.tree[1]) - 26, gx: middle(p.tree[0]), gy: middle(p.tree[1]) + 8, sort: (p.tree[1] + 1) * TILE + 0.5 };
    return { x: middle(p.x), y: middle(p.y) + 6, gx: middle(p.x), gy: middle(p.y), sort: middle(p.y) + 7 };
  }
  const far = (a) => { const w = where(a); return Math.hypot(w.gx - walker.x, w.gy - walker.y); };
  // How far it has jumped up in its big moment, and the space its picture takes up now.
  const jump = (a) => (a.moment > 0 && info(a).hops && !calm ? Math.abs(Math.sin(((lasts - a.moment) / MOMENT) * Math.PI)) * info(a).hops : 0);
  const box = (a) => { const w = where(a); const { w: wide, h } = picture(`${pre}_${a.kind}_${a.moment > 0 ? 'moment' : 'quiet'}`); return { x: w.x - wide / 2, y: w.y - h - jump(a), w: wide, h }; };
  function onScreen(a, edge = 0) {
    const v = view();
    const b = box(a);
    return b.x + b.w / 2 > v.x + edge && b.x + b.w / 2 < v.x + v.w - edge && b.y + b.h / 2 > v.y + edge && b.y + b.h / 2 < v.y + v.h - edge;
  }

  // Nearly all of it is on the screen, so that it is all in the photo.
  function inShot(a) {
    const v = view();
    const b = box(a);
    const [mx, my] = [b.w * 0.15, b.h * 0.15];
    return b.x + mx > v.x && b.x + b.w - mx < v.x + v.w && b.y + my > v.y && b.y + b.h - my < v.y + v.h;
  }

  function update(dt, creeping) {
    coolDown = Math.max(0, coolDown - dt);
    aim = null;
    let best = RANGE;
    for (const a of list) {
      a.t += dt;
      if (a.state === 'going') {
        if (a.t > 0.9) { a.state = 'gone'; a.t = 0; a.back = between(AWAY); }
        continue;
      }
      if (a.state === 'gone') {
        if (a.shot || a.t < a.back) continue;
        // Back again, out of sight if there is somewhere.
        const places = a.places.map((_, i) => i).filter((i) => i !== a.at || a.places.length === 1);
        const was = a.at;
        for (const i of places) { a.at = i; if (!onScreen(a, -20) && far(a) > 8 * TILE) break; }
        if (onScreen(a, -20)) { a.at = was; a.back += 2; continue; }
        Object.assign(a, { state: 'here', wary: 0, clock: between([1, 4]), moment: 0, t: 0 });
        continue;
      }
      // Its big moment, every few seconds.
      if (a.moment > 0) a.moment = Math.max(0, a.moment - dt);
      a.since = a.moment > 0 ? 0 : (a.since ?? 9) + dt;
      a.clock -= dt;
      if (a.clock <= 0) { a.moment = lasts; a.clock = lasts + between(info(a).every); }
      const d = far(a);
      // Wary: quickly when a child walks near, hardly at all when they creep.
      const near = 1 - d / TILE / FEEL;
      let more = -0.35;
      if (near > 0 && walker.moving) more = creeping ? (d < 1.7 * TILE ? 0.3 : -0.1) : (2.4 * near + 0.45);
      if (!info(a).shy) more = -1; // sloths never hurry anywhere
      a.wary = Math.max(0, Math.min(1, a.wary + more * (more > 0 ? info(a).shy : 1) * dt));
      if (a.wary >= 1) {
        a.state = 'going';
        a.t = 0;
        a.run = Math.atan2(where(a).gy - walker.y, where(a).gx - walker.x);
        play.on('fled', a.kind);
        continue;
      }
      if (d < best && inShot(a)) { best = d; aim = a; }
    }
  }

  // ---------- Taking a photo ----------
  const isClose = (a) => far(a) <= (info(a).water ? CLOSE_WATER : CLOSE);
  const inMoment = (a) => a.moment > 0 || a.since < GRACE;
  function press() {
    if (coolDown || snap) return;
    coolDown = 0.7;
    if (!aim) { play.on('noAnimal'); flash(); return; }
    snap = { kind: aim.kind, close: isClose(aim), moment: inMoment(aim), stars: 1 + Number(isClose(aim)) + Number(inMoment(aim)), a: aim };
  }
  // Called once everything has been drawn, without the viewfinder: the photo is cut from the screen itself.
  function develop() {
    if (!snap) return;
    const { a, ...photo } = snap;
    snap = null;
    const v = view();
    const b = box(a);
    const wide = Math.min(v.w, Math.max(76, 58 + far(a) * 0.65));
    const tall = wide * 0.75;
    const left = Math.max(v.x, Math.min(v.x + v.w - wide, b.x + b.w / 2 - wide / 2));
    const top = Math.max(v.y, Math.min(v.y + v.h - tall, b.y + b.h / 2 - tall / 2));
    const k = ctx.canvas.width / v.w;
    const c = document.createElement('canvas');
    c.width = 320;
    c.height = 240;
    const g = c.getContext('2d');
    g.imageSmoothingQuality = 'high';
    g.drawImage(ctx.canvas, (left - v.x) * k, (top - v.y) * k, wide * k, tall * k, 0, 0, 320, 240);
    photo.src = c.toDataURL('image/jpeg', 0.82);
    flash();
    Object.assign(a, { shot: true, state: 'going', t: 0, moment: 0, run: Math.atan2(where(a).gy - walker.y, where(a).gx - walker.x) });
    play.on('photo', photo);
  }

  // ---------- Drawing ----------
  function drawAnimal(a) {
    const place = a.places[a.at];
    const w = where(a);
    const going = a.state === 'going';
    const big = a.moment > 0 || going;
    const { image, w: wide, h } = picture(`${pre}_${a.kind}_${big ? 'moment' : 'quiet'}`);
    let x = w.x;
    let y = w.y;
    let alpha = 1;
    if (going) {
      const k = a.t / 0.9;
      alpha = 1 - k * k;
      if (info(a).flies) { x += Math.cos(a.run) * k * 60; y -= k * 80; } else if (info(a).water) y += k * 10; else if (!info(a).shy) y -= k * 14; else { x += Math.cos(a.run) * k * 85; y += Math.sin(a.run) * k * 45 - Math.abs(Math.sin(k * 12)) * 4; }
    } else if (!calm) {
      if (a.moment > 0 && info(a).hops) y -= jump(a);
      else if (a.clock < TELL) x += Math.sin(a.t * 45) * 0.8; // a fidget: here it comes
      else if (info(a).water) y += Math.sin(a.t * 2) * 1.2;
    }
    // They look towards the child, except those on a branch, which face away from the trunk.
    const right = going ? Math.cos(a.run) > 0 : place.tree ? place.side > 0 : walker.x > w.x;
    ctx.globalAlpha = alpha;
    if (!place.tree && !info(a).water) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
      ctx.beginPath(); ctx.ellipse(w.x, w.y, wide * 0.38, 3, 0, 0, Math.PI * 2); ctx.fill();
    }
    if (info(a).water) {
      ctx.strokeStyle = 'rgba(200, 240, 235, 0.75)';
      ctx.lineWidth = 1;
      const r = calm ? 0.5 : (a.t * 0.6) % 1;
      ctx.beginPath(); ctx.ellipse(w.x, w.y, wide * (0.4 + r * 0.25), 3 + r * 3, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y - h));
    if (right) ctx.scale(-1, 1);
    ctx.drawImage(image, -wide / 2, 0, wide, h);
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  const items = () => list.filter((a) => a.state !== 'gone' && onScreen(a, -50)).map((a) => ({ y: where(a).sort, draw: () => drawAnimal(a) }));

  // The viewfinder round the animal the camera would take, gold once it is close, and a warning over any
  // that is about to run.
  function drawOver() {
    if (snap) return;
    for (const a of list) {
      if (a.state !== 'here' || a.wary < 0.35 || !onScreen(a, -10)) continue;
      const b = box(a);
      const x = Math.round(b.x + b.w / 2);
      const y = Math.round(b.y - 15);
      ctx.fillStyle = '#1d1b2a'; ctx.fillRect(x - 4, y - 1, 8, 13);
      ctx.fillStyle = a.wary > 0.7 ? '#ff5a4a' : '#ffc94d'; ctx.fillRect(x - 3, y, 6, 11);
      ctx.fillStyle = '#1d1b2a'; ctx.fillRect(x - 1, y + 1, 2, 5); ctx.fillRect(x - 1, y + 8, 2, 2);
    }
    if (!aim) return;
    const b = box(aim);
    const [x0, y0, x1, y1] = [Math.round(b.x - 5), Math.round(b.y - 4), Math.round(b.x + b.w + 5), Math.round(b.y + b.h + 4)];
    const close = isClose(aim);
    for (const [colour, grow] of [['#1d1b2a', 1], [close ? '#ffc94d' : '#ffffff', 0]]) {
      ctx.fillStyle = colour;
      for (const [x, y, sx, sy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) {
        ctx.fillRect(Math.min(x, x + sx * 8) - grow, Math.min(y, y + sy * 2) - grow, 8 + grow * 2, 2 + grow * 2);
        ctx.fillRect(Math.min(x, x + sx * 2) - grow, Math.min(y, y + sy * 8) - grow, 2 + grow * 2, 8 + grow * 2);
      }
    }
  }

  return { update, press, develop, items, drawOver,
    debug: () => ({ aim: aim && aim.kind, list: list.map((a) => ({ kind: a.kind, state: a.state, wary: a.wary, moment: a.moment, clock: a.clock, d: far(a) / TILE, ...where(a) })) }) };
}
