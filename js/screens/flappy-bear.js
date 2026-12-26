// Flappy Bear: a just for fun hall arcade game (design in app/arcade-design.md, 21 Dec 2026).
// Tap to lift a bear holding a balloon, and fly between tree trunks and beehives. One bump pops the
// balloon and ends the go. All the artwork is our own, drawn here in code.
import { el, show, backTo, confirmBox } from '../ui.js';
import { icon } from '../icons.js';
import { playTick, playWhoosh, playPlop, playWrong, wakeSound } from '../engine/sounds.js';
import { guarded, showGameEnd, showLoading, newId, bestLine } from './maths/games/kit.js';
import { saveOrKeep } from '../data/outbox.js';
import { addStarsLocally } from '../data/rewards.js';
import { localDay } from '../data/progress.js';
import { accentOf, accentShades } from '../data/accent.js';
import { thisWeek, arcadeStars, starsToday } from '../data/arcade.js';
import { readFlights, bestFlight, BEAR_ACTIVITY } from '../data/flappy-bear.js';
import { familyOf, showLeaderboard, gameIntro, boardButton } from './arcade-board.js';
import { BEAR as S, newFlight } from '../content/flappy-bear.js';

const STEP = 1 / 120; // the flying moves in small equal steps, so fast and slow devices play the same
const MIN_WIDE = 112; // always show at least this many units across, so phones can see what is coming

// The bear, 14 x 16. o outline, b fur, d darker fur, l muzzle and tummy, k eye, w shine, n nose.
const BEAR_ART = [
  '.ooo......ooo.',
  'obbbo....obbbo',
  'obdboooooobdbo',
  '.obbbbbbbbbbo.',
  'obbbbbbbbbbbbo',
  'obbbkwbbbkwbbo',
  'obbbkkbbbkkbbo',
  'obbbblllllbbbo',
  '.obbllnnnllbo.',
  '..obbllnllbo..',
  '..oobbbbbboo..',
  '.obbbllllbbbo.',
  'obbobllllbobbo',
  '.oo.obbbbo.oo.',
  '...obbooobbo..',
  '...oooo.oooo..',
];
const FUR = { o: '#3b2416', b: '#a56a3c', d: '#7d4c28', l: '#e6bd8c', k: '#1d1b2a', w: '#ffffff', n: '#3b2416' };

function paint(rows, colours) {
  const c = document.createElement('canvas');
  c.width = rows[0].length;
  c.height = rows.length;
  const g = c.getContext('2d');
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (!colours[ch]) return;
    g.fillStyle = colours[ch];
    g.fillRect(x, y, 1, 1);
  }));
  return c;
}

// A filled pixel oval, row by row. shade(i, n): the colour of row i of n.
function oval(g, cx, top, w, h, shade) {
  for (let i = 0; i < h; i++) {
    const k = ((i + 0.5) / h) * 2 - 1;
    const half = Math.max(1, Math.round((w / 2) * Math.sqrt(1 - k * k)));
    g.fillStyle = shade(i, h);
    g.fillRect(Math.round(cx - half), Math.round(top + i), half * 2, 1);
  }
}

const treesText = (n) => `${n} ${n === 1 ? 'tree' : 'trees'}`;

async function playBearNow(child, { onExit, rng = Math.random }) {
  const loading = showLoading(onExit);
  const family = await familyOf(child);
  const goes = await readFlights(family.map((c) => c.id)).catch(() => null); // offline: no leaderboard, the game still runs
  if (!document.body.contains(loading)) return; // Went back while it was loading.
  const best = goes ? bestFlight(goes.filter((g) => g.childId === child.id)) : null;
  const weekBest = goes ? bestFlight(thisWeek(goes)) : null;
  const shades = accentShades(accentOf(child));
  const balloonColour = shades ? shades.base : '#e5484d';
  const bear = paint(BEAR_ART, FUR);

  // ---- State ----
  let state = 'intro'; // intro, ready (hovering until the first tap), fly, bump
  let flight = newFlight(rng);
  let clock = 0; // seconds, for bobbing and drifting clouds
  let bumpT = 0;
  let spin = 0;
  let spare = 0; // time not yet used by a step
  let paused = false;
  let over = false;
  let saved = false;
  let startedAt = null;
  const sessionId = newId();

  // ---- Screen ----
  const canvas = el('canvas', { class: 'bear-canvas', 'aria-label': 'Tap to make the bear fly up' });
  const scoreEl = el('div', { class: 'bear-score', hidden: true }, '0');
  const target = el('p', { class: 'bear-target' });
  const hint = el('p', { class: 'bear-hint', hidden: true }, 'Tap to fly!');
  const intro = gameIntro({
    className: 'bear-intro', title: 'Flappy Bear', family, goes, pickBest: bestFlight, text: (g) => treesText(g.score),
    lines: [
      ['bear.intro.1', 'Tap to float up. Stop tapping to drift down.'],
      ['bear.intro.2', 'Fly between the trees and the beehives. One bump and the balloon pops!'],
    ],
    best: best ? `Your best score: ${best.score}` : null,
    start: 'Start', onStart: begin, startClass: 'bear-start', openBoard: () => showBoard(),
  });

  const stage = el('div', { class: 'bear-stage' }, canvas, scoreEl, hint, intro);
  const node = backTo(el('div', { class: 'screen activity bear' },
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
  }

  function tap() {
    if (paused || over) return;
    if (state === 'ready') { state = 'fly'; hint.hidden = true; }
    if (state !== 'fly') return;
    flight.tap();
    playWhoosh({ length: 0.18, volume: 0.05 });
  }
  stage.addEventListener('pointerdown', (e) => { if (e.target.closest('button, .card')) return; e.preventDefault(); tap(); });

  function drawTarget() {
    if (!weekBest) return;
    const holder = family.find((c) => c.id === weekBest.childId);
    const ahead = flight.score > weekBest.score;
    target.classList.toggle('is-ahead', ahead);
    target.textContent = ahead ? "You're in the lead this week!"
      : `Score to beat this week: ${weekBest.score} (${weekBest.childId === child.id ? 'you' : holder ? holder.nickname : 'family'})`;
  }

  function finish() {
    over = true;
    stopAll();
    const score = flight.score;
    const isNew = !best || score > best.score;
    const topWeek = score > 0 && (!weekBest || score > weekBest.score);
    // Nothing for a go with no points, so tapping Start and crashing never earns stars.
    const stars = score > 0 ? arcadeStars({ isNew, topWeek, earnedToday: goes ? starsToday(goes, child.id) : null }) : 0;
    const saving = save(true, stars);
    if (goes) goes.push({ childId: child.id, score, at: startedAt.toISOString(), stars });
    const top = goes && topWeek && family.length > 1;
    showGameEnd({
      child,
      title: top ? 'Top of the board!' : score >= 20 ? 'Amazing flying!' : score >= 8 ? 'Great flying!' : 'Pop! Good try!',
      lines: [
        el('p', { class: 'end-score' }, `You flew past ${score} ${score === 1 ? 'tree' : 'trees'}`),
        goes && (score > 0 || best) ? bestLine({ isNew, first: !best, text: best ? `Your best score: ${best.score}` : null }) : null,
        top ? el('p', { class: 'end-best end-best-new' }, icon('star'), 'Top score in the family this week!') : null,
        score > 0 && !stars ? el('p', { class: 'end-score muted' }, "You've earned today's Flappy Bear stars. Play again for fun, or to beat your score!") : null,
        goes ? boardButton(() => showBoard()) : null,
      ],
      stars,
      saving,
      onAgain: () => playFlappyBear(child, { onExit, rng }),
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
      activity: BEAR_ACTIVITY,
      topicId: null,
      mode: 'game',
      finished,
      startedAt: startedAt.toISOString(),
      endedAt: endedAt.toISOString(),
      durationSeconds: Math.max(0, Math.round((endedAt - startedAt) / 1000)),
      day: localDay(startedAt),
      results: [],
      levels: {},
      details: { score: flight.score, stars },
    });
  }

  const showBoard = () => showLeaderboard({ child, family, goes, pickBest: bestFlight, text: (g) => treesText(g.score) });

  async function exit() {
    if (over) return;
    if (!startedAt) { over = true; stopAll(); onExit(); return; } // nothing started yet: just leave
    paused = true;
    const sure = await confirmBox({ title: 'Stop now?', text: 'This go will not get a score.', confirmLabel: 'Stop', cancelLabel: 'Keep going' });
    if (over) return;
    if (!sure) {
      // Hover until the next tap, so nobody crashes while finding the screen again.
      paused = false;
      if (state === 'fly') { state = 'ready'; hint.hidden = false; }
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
    if (document.hidden && state === 'fly') { state = 'ready'; hint.hidden = false; }
  };
  document.addEventListener('visibilitychange', onHide);
  function stopAll() {
    window.removeEventListener('keydown', onKey);
    document.removeEventListener('visibilitychange', onHide);
  }

  // ---- Drawing (in units, scaled up with sharp pixels) ----
  const g = canvas.getContext('2d');
  let wide = 200; // units across
  let above = 0; // extra sky above the 160 units, on tall screens
  let below = 0; // extra ground below

  function layout() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round((stage.clientWidth || 360) * dpr)), h = Math.max(1, Math.round((stage.clientHeight || 600) * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const scale = Math.min(h / S.height, w / MIN_WIDE);
    const spareUnits = h / scale - S.height;
    above = spareUnits * 0.5;
    below = spareUnits * 0.5;
    wide = w / scale;
    g.setTransform(scale, 0, 0, scale, 0, above * scale);
    g.imageSmoothingEnabled = false;
  }

  const box = (colour, x, y, w, h) => { g.fillStyle = colour; g.fillRect(x, y, w, h); };

  function draw() {
    layout();
    const sky = g.createLinearGradient(0, -above, 0, S.ground);
    sky.addColorStop(0, '#6fb7e9');
    sky.addColorStop(1, '#dff3ff');
    box(sky, 0, -above, wide, S.height + above);
    // Clouds, far hills and a far wood, each drifting slower than the trees.
    repeat(150, flight.dist * 0.12 + clock * 2, (x, i) => {
      const y = 18 + (i * 37) % 46;
      box('#ffffff', x, y, 26, 6); box('#ffffff', x + 5, y - 4, 14, 4); box('#e8f4fc', x, y + 6, 26, 2);
    });
    repeat(90, flight.dist * 0.2, (x) => oval(g, x + 45, S.ground - 34, 96, 80, () => '#a9d8a0'));
    repeat(26, flight.dist * 0.42, (x, i) => {
      const h = 26 + (i * 17) % 15;
      for (let k = 0; k < 4; k++) box(k % 2 ? '#5fa56b' : '#569a62', x + 9 - k * 2 - 2, S.ground - h + k * (h / 4), 6 + k * 4, h / 4 + 0.5);
    });
    for (const t of flight.trees) if (t.x < wide + 20) { drawTree(t); drawHive(t); }
    // Ground: grass with a moving edge, and earth below.
    box('#8a5a35', 0, S.ground, wide, S.height - S.ground + below + 1);
    box('#5cb85c', 0, S.ground, wide, 5);
    repeat(8, flight.dist, (x) => { box('#4aa04c', x, S.ground + 3, 4, 3); box('#7ed07e', x + 5, S.ground - 1, 1, 2); });
    drawBear();
  }

  // Calls make(x, i) for a row of things this far apart, moved along by this much.
  function repeat(apart, moved, make) {
    const first = Math.floor(moved / apart) - 1;
    for (let i = first; i * apart - moved < wide + apart; i++) make(i * apart - moved, Math.abs(i));
  }

  // From below: a sawn trunk with rings on top, a branch and a few leaves.
  function drawTree(t) {
    const x = t.x - 11, y = t.bottom, h = S.ground - y;
    box('#4a2d18', x, y, 22, h);
    box('#8f5d34', x + 1, y + 1, 20, h);
    box('#a87242', x + 3, y + 1, 5, h);
    box('#74481f', x + 16, y + 1, 5, h);
    for (let k = 12; k < h - 4; k += 13) { box('#5f3a1b', x + 5 + (t.look + k) % 9, y + k, 2, 6); box('#5f3a1b', x + 13 - (t.look + k) % 7, y + k + 5, 1, 4); }
    box('#4a2d18', x - 1, y, 24, 6);
    box('#e3b77c', x, y + 1, 22, 4);
    box('#c08f55', x + 4, y + 2, 14, 2);
    box('#e3b77c', x + 7, y + 2, 8, 1);
    if (h > 26) {
      const left = t.look % 2;
      const lx = left ? x - 5 : x + 21;
      box('#3f8f45', lx, y + 12, 6, 5); box('#63b868', lx + 1, y + 11, 4, 4);
    }
  }

  // From above: a leafy branch with a striped beehive on the end, and two bees.
  function drawHive(t) {
    const hive = Math.min(24, t.top + above);
    const top = t.top - hive;
    box('#4a2d18', t.x - 4, -above, 8, top + above + 3);
    box('#8f5d34', t.x - 3, -above, 6, top + above + 3);
    box('#a87242', t.x - 2, -above, 2, top + above + 3);
    for (let y = top - 9, k = 0; y > -above - 8; y -= 15, k++) {
      const side = (t.look + k) % 2 ? -11 : 3;
      box('#3f8f45', t.x + side, y, 8, 6); box('#63b868', t.x + side + 1, y - 1, 6, 5);
    }
    oval(g, t.x, top, 24, hive, () => '#6b4413');
    oval(g, t.x, top + 1, 22, hive - 2, (i) => (Math.floor(i / 4) % 2 ? '#e09c26' : '#f7c54a'));
    oval(g, t.x, t.top - 9, 7, 6, () => '#4a2d18');
    for (let k = 0; k < 2; k++) {
      const a = clock * 3 + t.look + k * 3;
      const bx = Math.round(t.x + Math.cos(a) * 15), by = Math.round(t.top - 10 + Math.sin(a * 1.7) * 7);
      box('#1d1b2a', bx, by, 4, 2); box('#ffd34d', bx + 1, by, 1, 2); box('#ffffff', bx + 1, by - 1, 2, 1);
    }
  }

  function drawBear() {
    const hover = state === 'intro' || state === 'ready' ? Math.sin(clock * 3) * 3 : 0;
    const y = flight.y + hover;
    g.save();
    g.translate(S.x, y);
    if (state === 'bump') g.rotate(spin);
    else g.rotate(Math.max(-0.2, Math.min(0.28, flight.vy / 420)));
    // String and arm, then the balloon (unless it has just popped).
    if (state !== 'bump') {
      box('#ffffff', 3, -14, 0.7, 10);
      oval(g, 3, -25, 11, 12, () => '#3b1a1a');
      oval(g, 3, -24, 9, 10, () => balloonColour);
      box('rgba(255,255,255,0.75)', 0, -22, 2, 3);
      box('#3b1a1a', 2, -13, 2, 1);
    }
    g.drawImage(bear, -7, -8, 14, 16);
    box(FUR.o, 2, -10, 4, 5); box(FUR.b, 3, -9, 2, 5); // the paw holding the string
    g.restore();
    if (state === 'bump' && bumpT < 0.35) {
      // Bits of balloon.
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2, r = 4 + bumpT * 50;
        box(balloonColour, S.x + 3 + Math.cos(a) * r, popY - 19 + Math.sin(a) * r, 2, 2);
      }
    }
  }

  // ---- Game loop ----
  let last = 0;
  let popY = 0;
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
    if (state === 'fly') {
      spare += dt;
      while (spare >= STEP && state === 'fly') {
        spare -= STEP;
        const event = flight.step(STEP);
        if (event === 'point') { scoreEl.textContent = String(flight.score); playTick(); drawTarget(); }
        if (event === 'bump') {
          state = 'bump';
          scoreEl.textContent = String(flight.score);
          popY = flight.y;
          flight.vy = -60;
          playPlop();
          playWrong();
        }
      }
    } else if (state === 'bump') {
      bumpT += dt;
      spin += dt * 5;
      flight.vy += S.gravity * 1.4 * dt;
      flight.y += flight.vy * dt;
      if (flight.y > S.ground - 6) { flight.y = S.ground - 6; spin = Math.PI / 2; }
      if (bumpT > 1.1) finish();
    }
  }

  if (window.__racerTest) window.__bear = { get state() { return state; }, get flight() { return flight; }, tap };
  requestAnimationFrame(frame);
}

// Checks the daily time limit and quiet hours first.
export const playFlappyBear = guarded(playBearNow);
