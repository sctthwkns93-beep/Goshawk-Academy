// Corridor Dash: a just for fun hall arcade game (design in app/arcade-design.md, 22 Dec 2026).
// The child's own character runs along the school corridor. Tap to jump over things left lying about
// and to grab gold stars. Three hearts. The corridor and everything in it is drawn here in code; the
// character, and the school cat asleep in the way, are the ones from the school.
import { el, show, backTo, confirmBox } from '../ui.js';
import { icon } from '../icons.js';
import { playTick, playWhoosh, playPlop, playWrong, playCoins, wakeSound } from '../engine/sounds.js';
import { guarded, showGameEnd, showLoading, newId, bestLine } from './maths/games/kit.js';
import { saveOrKeep } from '../data/outbox.js';
import { addStarsLocally } from '../data/rewards.js';
import { localDay } from '../data/progress.js';
import { accentOf, accentShades } from '../data/accent.js';
import { thisWeek, arcadeStars, starsToday } from '../data/arcade.js';
import { readDashes, bestDash, DASH_ACTIVITY } from '../data/corridor-dash.js';
import { familyOf, showLeaderboard, gameIntro, boardButton } from './arcade-board.js';
import { DASH as S, newDash } from '../content/corridor-dash.js';
import { characterOf, characterSheets } from '../world/character.js';
import { loadImages } from '../world/sprites.js';

const STEP = 1 / 120; // the running moves in small equal steps, so fast and slow devices play the same
const HEIGHT = 120; // units that always fit up and down
const MIN_WIDE = 165; // always show at least this many units across, so phones can see what is coming
const CAT_NAP_Y = 160; // the napping cat on the npcs sheet: 12 frames of 48 x 16, the cat itself around x 21 (js/world/npcs.js)

const pointsText = (n) => `${n} ${n === 1 ? 'point' : 'points'}`;

async function playDashNow(child, { onExit, rng = Math.random }) {
  const loading = showLoading(onExit);
  const family = await familyOf(child);
  const [goes, sheets, images] = await Promise.all([
    readDashes(family.map((c) => c.id)).catch(() => null), // offline: no leaderboard, the game still runs
    characterSheets(characterOf(child)),
    loadImages(),
  ]);
  if (!document.body.contains(loading)) return; // Went back while it was loading.
  const best = goes ? bestDash(goes.filter((g) => g.childId === child.id)) : null;
  const weekBest = goes ? bestDash(thisWeek(goes)) : null;
  const shades = accentShades(accentOf(child));
  const flagColour = shades ? shades.base : '#e5484d'; // the bunting

  // ---- State ----
  let state = 'intro'; // intro, ready (standing until the first tap), run, fall (out of hearts)
  const dash = newDash(rng);
  let clock = 0; // seconds
  let stepT = 0; // moves the legs
  let fallT = 0;
  let puffs = []; // little bits of dust and sparkle: { x, y, vx, vy, t, colour }
  let spare = 0; // time not yet used by a step
  let paused = false;
  let over = false;
  let saved = false;
  let startedAt = null;
  const sessionId = newId();

  // ---- Screen ----
  const canvas = el('canvas', { class: 'bear-canvas', 'aria-label': 'Tap to make your character jump' });
  const scoreEl = el('div', { class: 'bear-score dash-score', hidden: true }, '0');
  const hearts = el('div', { class: 'dash-hearts', role: 'img', hidden: true });
  const target = el('p', { class: 'bear-target' });
  const hint = el('p', { class: 'bear-hint', hidden: true }, 'Tap to run!');
  const intro = gameIntro({
    className: 'bear-intro', title: 'Corridor Dash', family, goes, pickBest: bestDash, text: (g) => pointsText(g.score),
    lines: [
      ['dash.intro.1', 'Tap to jump over the things in the corridor. Grab the gold stars too!'],
      ['dash.intro.2', 'Each jump and each star is a point. You have three hearts.'],
    ],
    best: best ? `Your best score: ${best.score}` : null,
    start: 'Start', onStart: begin, startClass: 'dash-start', openBoard: () => showBoard(),
  });

  const stage = el('div', { class: 'bear-stage' }, canvas, scoreEl, hearts, hint, intro);
  const node = backTo(el('div', { class: 'screen activity bear dash' },
    stage,
    el('button', { class: 'icon-btn bear-stop', 'aria-label': 'Stop', onclick: exit }, icon('close')),
    target), exit);
  show(node);
  drawTarget();

  function begin() {
    wakeSound();
    intro.remove();
    startedAt = new Date();
    state = 'ready';
    hint.hidden = false;
    scoreEl.hidden = false;
    hearts.hidden = false;
    drawHearts();
  }

  function drawHearts() {
    hearts.setAttribute('aria-label', `${dash.hearts} of ${S.hearts} hearts left`);
    hearts.replaceChildren(...Array.from({ length: S.hearts }, (_, i) => heart(i < dash.hearts)));
  }

  function tap() {
    if (paused || over) return;
    // The first tap sets off running; every one after that jumps.
    if (state === 'ready') { state = 'run'; hint.hidden = true; return; }
    if (state !== 'run') return;
    if (dash.tap()) jumped();
  }
  function jumped() {
    playWhoosh({ length: 0.18, volume: 0.05 });
    dust(4);
  }
  stage.addEventListener('pointerdown', (e) => { if (e.target.closest('button, .card')) return; e.preventDefault(); tap(); });

  function drawTarget() {
    if (!weekBest) return;
    const holder = family.find((c) => c.id === weekBest.childId);
    const ahead = dash.score > weekBest.score;
    target.classList.toggle('is-ahead', ahead);
    target.textContent = ahead ? "You're in the lead this week!"
      : `Score to beat this week: ${weekBest.score} (${weekBest.childId === child.id ? 'you' : holder ? holder.nickname : 'family'})`;
  }

  function finish() {
    over = true;
    stopAll();
    const score = dash.score;
    const isNew = !best || score > best.score;
    const topWeek = score > 0 && (!weekBest || score > weekBest.score);
    // Nothing for a go with no points, so tapping Start and leaving it never earns stars.
    const stars = score > 0 ? arcadeStars({ isNew, topWeek, earnedToday: goes ? starsToday(goes, child.id) : null }) : 0;
    const saving = save(true, stars);
    if (goes) goes.push({ childId: child.id, score, at: startedAt.toISOString(), stars });
    const top = goes && topWeek && family.length > 1;
    showGameEnd({
      child,
      title: top ? 'Top of the board!' : score >= 120 ? 'Amazing running!' : score >= 40 ? 'Great running!' : 'Good try!',
      lines: [
        el('p', { class: 'end-score' }, `You scored ${pointsText(score)}`),
        score > 0 ? el('p', { class: 'rain-words' }, `Things jumped: ${dash.score - dash.stars}. Gold stars grabbed: ${dash.stars}.`) : null,
        goes && (score > 0 || best) ? bestLine({ isNew, first: !best, text: best ? `Your best score: ${best.score}` : null }) : null,
        top ? el('p', { class: 'end-best end-best-new' }, icon('star'), 'Top score in the family this week!') : null,
        score > 0 && !stars ? el('p', { class: 'end-score muted' }, "You've earned today's Corridor Dash stars. Play again for fun, or to beat your score!") : null,
        goes ? boardButton(() => showBoard()) : null,
      ],
      stars,
      saving,
      onAgain: () => playCorridorDash(child, { onExit, rng }),
      onExit,
    });
  }

  // Saves the go (its time counts towards the daily limit). Safe to call twice.
  // Kept on the device and sent later if the connection is down.
  function save(finished, stars = 0) {
    if (saved || !startedAt) return Promise.resolve(false);
    saved = true;
    const endedAt = new Date();
    if (stars > 0) addStarsLocally(child.id, stars);
    return saveOrKeep({
      stars: { id: newId(), amount: stars },
      sessionId,
      childId: child.id,
      subject: 'plaza',
      activity: DASH_ACTIVITY,
      topicId: null,
      mode: 'game',
      finished,
      startedAt: startedAt.toISOString(),
      endedAt: endedAt.toISOString(),
      durationSeconds: Math.max(0, Math.round((endedAt - startedAt) / 1000)),
      day: localDay(startedAt),
      results: [],
      levels: {},
      details: { score: dash.score, jumped: dash.score - dash.stars, collected: dash.stars, stars },
    });
  }

  const showBoard = () => showLeaderboard({ child, family, goes, pickBest: bestDash, text: (g) => pointsText(g.score) });

  async function exit() {
    if (over) return;
    if (!startedAt) { over = true; stopAll(); onExit(); return; } // nothing started yet: just leave
    paused = true;
    const sure = await confirmBox({ title: 'Stop now?', text: 'This go will not get a score.', confirmLabel: 'Stop', cancelLabel: 'Keep going' });
    if (over) return;
    if (!sure) {
      // Wait for a tap, then a moment when nothing can be bumped, while they find their place again.
      paused = false;
      if (state === 'run') { state = 'ready'; hint.hidden = false; dash.safe = Math.max(dash.safe, S.safe); }
      return;
    }
    over = true;
    stopAll();
    save(false);
    onExit();
  }

  const onKey = (e) => {
    if (!document.body.contains(node)) { stopAll(); return; }
    if (![' ', 'ArrowUp'].includes(e.key) || state === 'intro' || paused) return;
    e.preventDefault();
    if (!e.repeat) tap();
  };
  window.addEventListener('keydown', onKey);
  // The device locked or another app opened: wait for a tap on coming back, instead of carrying on.
  const onHide = () => {
    if (!document.body.contains(node)) { stopAll(); return; }
    if (document.hidden && state === 'run') { state = 'ready'; hint.hidden = false; dash.safe = Math.max(dash.safe, S.safe); }
  };
  document.addEventListener('visibilitychange', onHide);
  function stopAll() {
    window.removeEventListener('keydown', onKey);
    document.removeEventListener('visibilitychange', onHide);
  }

  // ---- Drawing (in units, scaled up with sharp pixels) ----
  const g = canvas.getContext('2d');
  let wide = 200; // units across
  let above = 0; // extra wall above, on tall screens
  let below = 0; // extra floor below

  function layout() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round((stage.clientWidth || 360) * dpr)), h = Math.max(1, Math.round((stage.clientHeight || 600) * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const scale = Math.min(h / HEIGHT, w / MIN_WIDE);
    const spareUnits = h / scale - HEIGHT;
    above = spareUnits * 0.55;
    below = spareUnits * 0.45;
    wide = w / scale;
    g.setTransform(scale, 0, 0, scale, 0, above * scale);
    g.imageSmoothingEnabled = false;
  }

  const box = (colour, x, y, w, h) => { g.fillStyle = colour; g.fillRect(x, y, w, h); };
  // A box with a dark outline.
  const lined = (colour, x, y, w, h) => { box('#2b2230', x, y, w, h); box(colour, x + 1, y + 1, w - 2, h - 2); };

  // Calls make(x, i) for a row of things this far apart, moved along by this much.
  function repeat(apart, moved, make) {
    const first = Math.floor(moved / apart) - 1;
    for (let i = first; i * apart - moved < wide + apart; i++) make(i * apart - moved, Math.abs(i));
  }

  const DOORS = [['#2ec4b6', '#0f6f66'], ['#ff7a59', '#a8371c'], ['#ffc94d', '#a87400']];

  function draw() {
    layout();
    // The wall: cream above, a rail, then panels, with a skirting board.
    box('#f3ead6', 0, -above, wide, S.ground + above);
    box('#e6d9bd', 0, -above, wide, 6);
    box('#d9c7a2', 0, 66, wide, S.ground - 66);
    box('#b99b6b', 0, 64, wide, 3);
    repeat(16, dash.dist, (x) => box('#c9b48a', x, 69, 1, 26));
    box('#8d6f45', 0, 95, wide, 5);
    // What is on the wall goes by with the floor: doors, windows, lockers and notice boards.
    repeat(110, dash.dist, (x, i) => {
      if (i % 4 === 0) drawDoor(x, DOORS[(i / 4) % 3]);
      else if (i % 4 === 1) drawWindow(x);
      else if (i % 4 === 2) drawLockers(x);
      else drawNotices(x, i);
    });
    drawBunting();
    // The floor: pale tiles in rows that get deeper towards the front.
    box('#e9e4da', 0, S.ground, wide, HEIGHT - S.ground + below + 1);
    box('#cfc6b4', 0, S.ground, wide, 1);
    for (let y = S.ground + 7, d = 9; y < HEIGHT + below; y += d, d += 5) box('#d8d0c0', 0, y, wide, 1);
    repeat(40, dash.dist, (x) => { box('#d8d0c0', x, S.ground + 1, 1, HEIGHT - S.ground + below); });
    for (const t of dash.things) if (t.x < wide + 10) drawThing(t);
    for (const p of dash.prizes) if (!p.got && p.x < wide + 10) star(p.x, S.ground - p.y + Math.sin(clock * 4 + p.x * 0.05) * 1.2);
    drawRunner();
    for (const p of puffs) { g.globalAlpha = Math.max(0, 1 - p.t / 0.5); box(p.colour, p.x, p.y, 2, 2); }
    g.globalAlpha = 1;
  }

  function drawDoor(x, [colour, dark]) {
    lined('#8f5d34', x, 34, 34, 62);
    box('#a87242', x + 3, 37, 13, 56); box('#a87242', x + 18, 37, 13, 56);
    lined('#bfe4f7', x + 5, 42, 9, 16); lined('#bfe4f7', x + 20, 42, 9, 16);
    box('#ffd34d', x + 14, 68, 2, 4); box('#ffd34d', x + 18, 68, 2, 4);
    lined(colour, x + 5, 24, 24, 8); box(dark, x + 9, 27, 16, 2);
  }
  function drawWindow(x) {
    lined('#8f5d34', x, 24, 46, 32);
    box('#9fd8f5', x + 3, 27, 40, 26);
    box('#ffffff', x + 8, 32, 11, 3); box('#ffffff', x + 11, 30, 6, 2); box('#ffffff', x + 28, 36, 9, 3);
    box('#6fbf73', x + 3, 47, 40, 6); box('#4f9e5a', x + 12, 44, 9, 5); box('#4f9e5a', x + 31, 45, 8, 4);
    box('#8f5d34', x + 22, 27, 2, 26); box('#8f5d34', x + 3, 40, 40, 1);
    box('#b98a55', x - 2, 55, 50, 3);
  }
  function drawLockers(x) {
    for (let k = 0; k < 4; k++) {
      lined(k % 2 ? '#6d8fc4' : '#5f80b5', x + k * 13, 46, 14, 50);
      for (let v = 0; v < 3; v++) box('#3f5a86', x + k * 13 + 4, 51 + v * 3, 6, 1);
      box('#ffd34d', x + k * 13 + 10, 71, 1, 3);
    }
  }
  function drawNotices(x, i) {
    lined('#8f5d34', x, 26, 50, 30);
    box('#c99a5e', x + 2, 28, 46, 26);
    [['#ffffff', 5, 31, 10, 13], ['#ffe27a', 18, 30, 9, 9], ['#bfe4f7', 30, 32, 13, 9], ['#ffc4d6', 19, 42, 12, 9], ['#d2f0c4', 34, 43, 9, 9]].forEach(([c, dx, y, w, h]) => {
      box(c, x + dx, y, w, h); box('#e5484d', x + dx + w / 2, y, 1, 1);
    });
    for (let k = 0; k < 3; k++) box('#9a93a8', x + 7, 35 + k * 3, 6 - (i + k) % 3, 1);
  }
  // Paper flags in the child's colour, strung along the top of the wall.
  function drawBunting() {
    const y = -Math.min(above * 0.35, 30) + 8;
    repeat(60, dash.dist * 0.9, (x) => {
      for (let k = 0; k < 6; k++) {
        const dip = [0, 3, 5, 5, 3, 0][k];
        box('#7a6a55', x + k * 10, y + dip, 10, 1);
        const c = k % 2 ? '#ffffff' : flagColour;
        box(c, x + k * 10 + 2, y + dip + 1, 7, 2); box(c, x + k * 10 + 3, y + dip + 3, 5, 2); box(c, x + k * 10 + 4, y + dip + 5, 3, 2); box(c, x + k * 10 + 5, y + dip + 7, 1, 1);
      }
    });
  }

  // Things to jump over, standing on the floor. t.x is the left edge.
  function drawThing(t) {
    const y = S.ground + 3 - t.h; // a little in front of the wall
    box('rgba(0,0,0,0.16)', t.x - 1, S.ground + 2, t.w + 2, 2);
    const x = t.x;
    if (t.kind === 'bag') {
      const c = ['#3f7fe0', '#e0523f', '#4cb86b'][t.look % 3];
      box('#2b2230', x + 5, y - 2, 5, 3); box(c, x + 6, y - 1, 3, 2);
      lined(c, x, y, 15, 13); box('rgba(255,255,255,0.3)', x + 1, y + 1, 13, 2);
      lined(c, x + 3, y + 6, 9, 6); box('#ffd34d', x + 6, y + 8, 3, 1);
    } else if (t.kind === 'books') {
      [['#4cb86b', 1, 0, 12], ['#ffc94d', 0, 3, 14], ['#9a63d4', 2, 6, 13], ['#e0523f', 0, 9, 15]].forEach(([c, dx, dy, w]) => {
        box('#2b2230', x + dx, y + dy, w, 4); box(c, x + dx + 1, y + dy + 1, w - 2, 2); box('#fff6e3', x + dx + w - 3, y + dy + 1, 2, 2);
      });
    } else if (t.kind === 'ball') {
      for (let r = 0; r < 10; r++) { const half = [3, 4, 5, 5, 5, 5, 5, 5, 4, 3][r]; box('#2b2230', x + 5 - half, y + r, half * 2, 1); if (r > 0 && r < 9) box('#ffffff', x + 6 - half, y + r, half * 2 - 2, 1); }
      const turn = Math.floor(clock * 5) % 2;
      box('#2b2230', x + 4, y + 4 - turn, 3, 3); box('#2b2230', x + 1 + turn, y + 6, 2, 2); box('#2b2230', x + 7, y + 2 + turn, 2, 2);
    } else if (t.kind === 'bucket') {
      box('#2b2230', x + 1, y - 3, 10, 1); box('#2b2230', x, y - 2, 1, 3); box('#2b2230', x + 11, y - 2, 1, 3);
      lined('#5ab4e0', x, y, 12, 4); lined('#3f94c4', x + 1, y + 3, 10, 10); box('#8fd0f0', x + 3, y + 5, 1, 6); box('#ffffff', x + 2, y + 1, 4, 1);
    } else if (t.kind === 'sign') {
      box('#2b2230', x + 3, y, 5, 16); box('#2b2230', x + 1, y + 4, 9, 12); box('#2b2230', x, y + 12, 11, 4);
      box('#ffd34d', x + 4, y + 1, 3, 14); box('#ffd34d', x + 2, y + 5, 7, 9); box('#ffd34d', x + 1, y + 13, 9, 2);
      box('#2b2230', x + 5, y + 5, 1, 5); box('#2b2230', x + 5, y + 11, 1, 1);
    } else {
      // The cat, fast asleep in the way (the middle of its 48 x 16 picture).
      const f = Math.floor(clock / 0.22) % 12;
      if (images.npcs) g.drawImage(images.npcs, f * 48, CAT_NAP_Y, 48, 16, Math.round(x + t.w / 2 - 21), Math.round(S.ground + 3 - 15), 48, 16);
    }
  }

  function star(cx, cy) {
    const x = Math.round(cx) - 4, y = Math.round(cy) - 4;
    [[4, 0, 1], [3, 1, 3], [3, 2, 3], [0, 3, 9], [1, 4, 7], [2, 5, 5], [2, 6, 5], [1, 7, 3], [5, 7, 3]].forEach(([dx, dy, w]) => {
      box('#8a5a00', x + dx - 1, y + dy, w + 2, 1); box('#8a5a00', x + dx, y + dy - 1, w, 3);
    });
    [[4, 0, 1], [3, 1, 3], [3, 2, 3], [0, 3, 9], [1, 4, 7], [2, 5, 5], [2, 6, 5], [1, 7, 3], [5, 7, 3]].forEach(([dx, dy, w]) => box('#ffd34d', x + dx, y + dy, w, 1));
    box('#fff6c8', x + 3, y + 2, 1, 2);
  }

  function drawRunner() {
    const lift = dash.y;
    box('rgba(0,0,0,0.18)', S.x - 6 + lift * 0.06, S.ground + 2, 12 - lift * 0.12, 2);
    // Blinks while nothing can bump them.
    if (state === 'run' && dash.safe > 0 && Math.floor(clock * 12) % 2) return;
    const running = state === 'run';
    // Both sheets: 6 frames for each way of facing, facing right first.
    const frame = running ? (lift > 0 ? 2 : Math.floor(stepT) % 6) : Math.floor(clock / 0.22) % 6;
    g.save();
    g.translate(S.x, S.ground + 3 - lift);
    if (state === 'fall') { g.translate(0, -4); g.rotate(-Math.min(Math.PI / 2, fallT * 6)); }
    g.drawImage(running ? sheets.run : sheets.idle, frame * 16, 0, 16, 32, -8, -32, 16, 32);
    g.restore();
  }

  function dust(n, colour = '#ffffff', y = S.ground) {
    for (let i = 0; i < n; i++) puffs.push({ x: S.x - 4 + i * 2, y, vx: -30 - i * 9, vy: -12 - (i % 3) * 14, t: 0, colour });
  }

  // ---- Game loop ----
  let last = 0;
  function frame(t) {
    if (over) return;
    if (!document.body.contains(node)) { stopAll(); return; }
    // Long gaps (the app hidden, a slow device) count as a short step.
    const dt = Math.min(0.1, last ? (t - last) / 1000 : 0.016);
    last = t;
    if (!paused) update(dt);
    if (over) return;
    draw();
    requestAnimationFrame(frame);
  }

  function update(dt) {
    clock += dt;
    puffs = puffs.filter((p) => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 60 * dt; return p.t < 0.5; });
    if (state === 'run') {
      stepT += dt * dash.speed * 0.13;
      spare += dt;
      while (spare >= STEP && state === 'run') {
        spare -= STEP;
        for (const event of dash.step(STEP)) happened(event);
      }
    } else if (state === 'fall') {
      fallT += dt;
      if (fallT > 1.1) finish();
    }
  }

  function happened(event) {
    if (event === 'land') dust(3);
    if (event === 'jump') jumped();
    if (event === 'star') { playCoins(1); dust(4, '#ffd34d', S.ground - dash.y - 14); }
    if (event === 'jumped') playTick();
    if (event === 'star' || event === 'jumped') { scoreEl.textContent = String(dash.score); drawTarget(); }
    if (event === 'bump') { playPlop(); playWrong(); drawHearts(); dust(5, '#ff8f8f', S.ground - 12); }
    if (event === 'over') state = 'fall';
  }

  if (window.__racerTest) window.__dash = { get state() { return state; }, dash, tap };
  requestAnimationFrame(frame);
}

// A heart for the hearts left: full, or an empty outline.
function heart(full) {
  return el('i', { class: `dash-heart${full ? '' : ' is-gone'}`, html: '<svg viewBox="0 0 11 10" shape-rendering="crispEdges" aria-hidden="true"><path class="edge" d="M1 1h4v1h1V1h4v1h1v4h-1v1H9v1H8v1H7v1H4V9H3V8H2V7H1V6H0V2h1z"/><path class="fill" d="M2 2h2v1h3V2h2v1h1v2H9v1H8v1H7v1H6v1H5V8H4V7H3V6H2V5H1V3h1z"/></svg>' });
}

// Checks the daily time limit and quiet hours first.
export const playCorridorDash = guarded(playDashNow);
