// Treehouse Climb: a just for fun hall arcade game (design in app/arcade-design.md, 25 Dec 2026).
// The child's own character bounces up from branch to branch; the child steers left and right. One
// fall ends the go, and the highest climb wins. A treehouse every 25 m.
import { el, show, backTo, confirmBox } from '../ui.js';
import { icon } from '../icons.js';
import { playTick, playWhoosh, playPlop, playTwinkle, playBell, wakeSound } from '../engine/sounds.js';
import { guarded, showGameEnd, showLoading, newId, bestLine } from './maths/games/kit.js';
import { saveOrKeep } from '../data/outbox.js';
import { addStarsLocally } from '../data/rewards.js';
import { localDay } from '../data/progress.js';
import { thisWeek, arcadeStars, starsToday } from '../data/arcade.js';
import { accentOf, accentShades } from '../data/accent.js';
import { readClimbs, bestClimb, CLIMB_ACTIVITY } from '../data/treehouse-climb.js';
import { familyOf, showLeaderboard, gameIntro, boardButton } from './arcade-board.js';
import { CLIMB as S, newClimb, branchX, metres } from '../content/treehouse-climb.js';
import { characterOf, characterSheets } from '../world/character.js';

const STEP = 1 / 120; // small equal steps, so fast and slow devices play the same
const ABOVE = 92; // units always in view above the highest point reached
const HEIGHT = S.fall + ABOVE + 6;
const LEFT_KEYS = ['ArrowLeft', 'a', 'A'], RIGHT_KEYS = ['ArrowRight', 'd', 'D'];
const INK = '#2b2230';
const text = (m) => `${m} m`;

// The sky, by height in metres: [height, top colour, bottom colour].
const SKY = [
  [0, [150, 214, 190], [214, 240, 208]],
  [45, [126, 200, 240], [214, 240, 250]],
  [80, [172, 178, 236], [255, 222, 214]],
  [115, [206, 120, 158], [255, 190, 130]],
  [155, [58, 54, 120], [150, 96, 160]],
  [220, [18, 22, 60], [44, 50, 112]],
];

async function playClimbNow(child, { onExit }) {
  const loading = showLoading(onExit);
  const family = await familyOf(child);
  const [all, sheets] = await Promise.all([
    readClimbs(family.map((c) => c.id)).catch(() => null), // offline: no leaderboard, the game still runs
    characterSheets(characterOf(child)),
  ]);
  if (!document.body.contains(loading)) return; // Went back while it was loading.
  const best = all ? bestClimb(all.filter((x) => x.childId === child.id)) : null;
  const weekBest = all ? bestClimb(thisWeek(all)) : null;
  const showBoard = () => showLeaderboard({ child, family, goes: all, pickBest: bestClimb, text: (x) => text(x.score) });
  const shades = accentShades(accentOf(child));
  const flagColour = shades ? shades.base : '#e5484d';
  // A line across the sky at each family member's best height this week.
  const lines = all ? family.map((c) => ({ c, go: bestClimb(thisWeek(all).filter((x) => x.childId === c.id)) }))
    .filter((l) => l.go && l.go.score > 0).map((l) => ({ name: l.c.id === child.id ? 'You' : l.c.nickname, m: l.go.score })) : [];

  // ---- State ----
  const d = newClimb();
  let state = 'intro'; // intro, play, fall
  let clock = 0;
  let fallT = 0;
  let spare = 0; // time not yet used by a step
  let cam = 0; // follows the highest point reached
  let puffs = [];
  let paused = false;
  let over = false;
  let saved = false;
  let startedAt = null;
  const sessionId = newId();
  const held = new Set(); // keys held down

  // ---- Screen ----
  const canvas = el('canvas', { class: 'bear-canvas', 'aria-label': 'The game. Use the left and right arrow keys to steer' });
  const height = el('span', {});
  const info = el('div', { class: 'lost-info', hidden: true }, height, best ? el('span', { class: 'climb-best' }, `Best ${text(best.score)}`) : null);
  const note = el('p', { class: 'lost-note', role: 'status', hidden: true });
  const arrow = (way) => el('span', { class: `lost-arrow lost-${way}`, 'aria-hidden': 'true', html: '<svg viewBox="0 0 24 24"><path d="M15.5 4.5 7 12l8.5 7.5z" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></svg>' });
  const pad = el('div', { class: 'lost-pad', role: 'img', 'aria-label': 'Left and right buttons' }, arrow('left'), arrow('right'));
  const controls = el('div', { class: 'lost-controls', hidden: true }, pad);
  const intro = gameIntro({
    className: 'bear-intro', title: 'Treehouse Climb', family, goes: all, pickBest: bestClimb, text: (x) => text(x.score),
    lines: [
      ['climb.intro.1', 'You bounce by yourself. Steer left and right to land on the branches and climb as high as you can!'],
      ['climb.intro.2', 'Thin twigs snap after one bounce. Red mushrooms fling you up high. One fall ends the go.'],
    ],
    best: best ? `Your best: ${text(best.score)}` : null,
    start: 'Start', onStart: begin, openBoard: showBoard,
  });
  const stage = el('div', { class: 'bear-stage' }, canvas, info, note, controls, intro);
  const node = backTo(el('div', { class: 'screen activity bear climb' }, stage,
    el('button', { class: 'icon-btn bear-stop', 'aria-label': 'Stop', onclick: exit }, icon('close'))), exit);
  show(node);

  function begin() {
    wakeSound();
    intro.remove();
    startedAt = new Date();
    state = 'play';
    info.hidden = false;
    controls.hidden = false;
    drawInfo();
    const holder = weekBest && family.find((c) => c.id === weekBest.childId);
    tell(weekBest && weekBest.score ? `Height to beat this week: ${text(weekBest.score)} (${weekBest.childId === child.id ? 'you' : holder ? holder.nickname : 'family'})` : 'Steer onto the first branch!', 3.5);
  }
  function drawInfo() { height.textContent = `Height ${text(metres(d.best))}`; }
  let noteT = 0;
  function tell(words, seconds) { note.textContent = words; note.hidden = false; noteT = seconds; }

  // ---- Buttons. Each finger is followed, so sliding from left to right works ----
  const fingers = new Map();
  const sideOf = (e) => { const r = pad.getBoundingClientRect(); return e.clientX < r.left + r.width / 2 ? -1 : 1; };
  const lightPad = () => { const w = way(); pad.classList.toggle('go-left', w < 0); pad.classList.toggle('go-right', w > 0); };
  pad.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    try { pad.setPointerCapture(e.pointerId); } catch { /* the finger has already gone */ }
    fingers.set(e.pointerId, sideOf(e));
    lightPad();
  });
  pad.addEventListener('pointermove', (e) => { if (fingers.has(e.pointerId)) { fingers.set(e.pointerId, sideOf(e)); lightPad(); } });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(type, (e) => { fingers.delete(e.pointerId); lightPad(); });
  stage.addEventListener('contextmenu', (e) => e.preventDefault()); // a long press must not open a menu

  // Which way to steer: the newest finger on the pad, or the keys.
  function way() {
    const sides = [...fingers.values()];
    if (sides.length) return sides[sides.length - 1];
    return (RIGHT_KEYS.some((k) => held.has(k)) ? 1 : 0) - (LEFT_KEYS.some((k) => held.has(k)) ? 1 : 0);
  }
  function letGo() { held.clear(); fingers.clear(); lightPad(); }

  const onKeyDown = (e) => {
    if (!document.body.contains(node)) { stopAll(); return; }
    if (state !== 'play' || paused || ![...LEFT_KEYS, ...RIGHT_KEYS].includes(e.key)) return;
    e.preventDefault();
    held.add(e.key);
  };
  const onKeyUp = (e) => { held.delete(e.key); };
  // The device locked or another app opened: wait for a tap, as the bouncing never stops by itself.
  let waiting = false;
  const onHide = () => {
    if (!document.body.contains(node)) { stopAll(); return; }
    letGo();
    if (state === 'play' && !paused) { waiting = true; tell('Tap to carry on', 9999); }
  };
  const carryOn = () => { if (waiting && !document.hidden) { waiting = false; note.hidden = true; noteT = 0; } };
  stage.addEventListener('pointerdown', carryOn);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keydown', carryOn);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onHide);
  document.addEventListener('visibilitychange', onHide);
  function stopAll() {
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keydown', carryOn);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', onHide);
    document.removeEventListener('visibilitychange', onHide);
  }

  // ---- Finishing, saving and leaving ----
  function finish() {
    over = true;
    stopAll();
    const score = metres(d.best);
    const isNew = score > 0 && (!best || score > best.score);
    const topWeek = score > 0 && (!weekBest || score > weekBest.score);
    const earnedToday = all ? starsToday(all, child.id) : 0;
    const stars = score > 0 ? arcadeStars({ isNew, topWeek, earnedToday }) : 0;
    const saving = save(true, stars);
    if (all) all.push({ childId: child.id, score, at: startedAt.toISOString(), stars });
    const top = all && topWeek && family.length > 1;
    showGameEnd({
      child,
      title: top ? 'Top of the tree!' : isNew && best ? 'New best height!' : 'What a climb!',
      lines: [
        el('p', { class: 'end-score' }, `You climbed ${text(score)}`),
        d.houses ? el('p', { class: 'rain-words' }, `Treehouses reached: ${d.houses}`) : el('p', { class: 'rain-words' }, 'The first treehouse is at 25 m.'),
        all ? bestLine({ isNew, first: !best, text: best ? `Your best: ${text(best.score)}` : null }) : null,
        top ? el('p', { class: 'end-best end-best-new' }, icon('star'), 'Highest in the family this week!') : null,
        score > 0 && !stars ? el('p', { class: 'end-score muted' }, "You've earned today's Treehouse Climb stars. Play again for fun, or to beat your height!") : null,
        all ? boardButton(showBoard) : null,
      ],
      stars,
      saving,
      onAgain: () => playTreehouseClimb(child, { onExit }),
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
      activity: CLIMB_ACTIVITY,
      topicId: null,
      mode: 'game',
      finished,
      startedAt: startedAt.toISOString(),
      endedAt: endedAt.toISOString(),
      durationSeconds: Math.max(0, Math.round((endedAt - startedAt) / 1000)),
      day: localDay(startedAt),
      results: [],
      levels: {},
      details: { score: metres(d.best), houses: d.houses, stars },
    });
  }

  async function exit() {
    if (over || paused) return;
    if (!startedAt) { over = true; stopAll(); onExit(); return; } // nothing started yet: just leave
    paused = true;
    letGo();
    const sure = await confirmBox({ title: 'Stop now?', text: 'This climb will not count.', confirmLabel: 'Stop', cancelLabel: 'Keep going' });
    if (over) return;
    paused = false;
    if (!sure) return;
    over = true;
    stopAll();
    save(false);
    onExit();
  }

  // ---- Drawing (in units, scaled up with sharp pixels). y goes DOWN here, with the grass at 0 ----
  const g = canvas.getContext('2d');
  const box = (colour, x, y, w, h) => { g.fillStyle = colour; g.fillRect(x, y, w, h); };
  const lined = (colour, x, y, w, h) => { box(INK, x, y, w, h); box(colour, x + 1, y + 1, w - 2, h - 2); };
  const mix = (a, b, k) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',')})`;
  const odd = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); }; // the same number for the same n

  function draw(dt) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round((stage.clientWidth || 360) * dpr)), h = Math.max(1, Math.round((stage.clientHeight || 600) * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    // On a wide screen the buttons sit beside the tree. On a narrow one the climb stays above them.
    let scale = Math.min(h / HEIGHT, w / S.wide), under = 6;
    if ((w - S.wide * scale) / 2 < 256 * dpr) {
      const box = pad.getBoundingClientRect(), room = (box.height ? stage.getBoundingClientRect().bottom - box.top + 6 : 128) * dpr;
      scale = Math.min((h - room) / HEIGHT, w / S.wide);
      under = room / scale + 4;
    }
    const wide = w / scale, tall = h / scale;
    cam += (d.peak - cam) * Math.min(1, dt * 8);
    const low = Math.max(-26, cam - S.fall - under); // the height at the bottom of the screen
    const left = (S.wide - wide) / 2, from = left - 1, to = left + wide + 1;
    const top = -(low + tall), bottom = -low;
    const oy = Math.round((low + tall) * scale);
    g.setTransform(scale, 0, 0, scale, Math.round(-left * scale), oy);
    g.imageSmoothingEnabled = false;

    drawSky(from, to, top, bottom, cam / S.metre);
    drawTrunks(from, to, top, bottom);
    for (const l of lines) drawLine(l, top, bottom);
    for (const b of d.branches) if (b.y < low + tall + 60 && b.y > low - 12) drawBranch(b);
    drawGrass(from, to, bottom);
    drawClimber();
    for (const p of puffs) { g.globalAlpha = Math.max(0, 1 - p.t / 0.6); box(p.colour, p.x, -p.y, 2, 2); }
    g.globalAlpha = 1;
  }

  function drawSky(from, to, top, bottom, m) {
    let i = 0;
    while (i < SKY.length - 2 && m > SKY[i + 1][0]) i++;
    const a = SKY[i], b = SKY[i + 1], k = Math.max(0, Math.min(1, (m - a[0]) / (b[0] - a[0])));
    const fade = g.createLinearGradient(0, top, 0, bottom);
    fade.addColorStop(0, mix(a[1], b[1], k));
    fade.addColorStop(1, mix(a[2], b[2], k));
    g.fillStyle = fade;
    g.fillRect(from, top, to - from, bottom - top);
    // Stars come out, and a moon.
    const night = Math.max(0, Math.min(1, (m - 115) / 40));
    if (night > 0) {
      g.globalAlpha = night;
      for (let n = 0; n < 60; n++) {
        const y = top + ((odd(n + 9) * 400 + cam * 0.12) % (bottom - top));
        box(Math.sin(clock * 2 + n) > 0.8 ? '#ffffff' : '#c9d0ff', from + odd(n) * (to - from), y, 1.5, 1.5);
      }
      g.globalAlpha = 1;
    }
    // Clouds and leafy treetops far away move slower than the branches.
    const slow = (apart, speed, make) => {
      const shift = cam * speed;
      for (let n = Math.floor((-bottom - shift) / apart) - 1; n * apart + shift < -top + 30; n++) make(n, -(n * apart + shift));
    };
    if (m > 22) {
      g.globalAlpha = Math.min(1, (m - 22) / 12) * (0.85 - night * 0.6);
      slow(46, 0.55, (n, y) => {
        const x = from - 30 + ((odd(n) * (to - from + 60) + clock * 2.5) % (to - from + 60));
        box('#ffffff', x, y, 36, 7); box('#ffffff', x + 7, y - 5, 20, 6);
      });
      g.globalAlpha = 1;
    }
    if (m < 60) {
      g.globalAlpha = Math.min(1, (60 - m) / 25);
      slow(30, 0.5, (n, y) => {
        if (n * 30 > 520) return;
        for (let k = 0; k < Math.ceil((to - from) / 90) + 1; k++) {
          const x = from - 20 + k * 90 + odd(n * 7 + k) * 50;
          box('#a9d9b0', x, y, 44, 16); box('#a9d9b0', x + 6, y - 5, 32, 26); box('#bbe4bf', x + 9, y - 2, 14, 3);
        }
      });
      g.globalAlpha = 1;
    }
  }

  // The two big trees at the sides, and leaves beyond them.
  function drawTrunks(from, to, top, bottom) {
    for (const right of [false, true]) {
      const x = right ? S.wide + 2 : -26;
      if (right ? x > to : x + 24 < from) continue;
      box(INK, x - 1, top, 26, bottom - top);
      box('#9a6236', x, top, 24, bottom - top);
      box('#b67a48', x + 3, top, 5, bottom - top);
      box('#7f4d28', x + 18, top, 6, bottom - top);
      for (let n = Math.floor(-bottom / 22); n * 22 < -top + 22; n++) box('#7f4d28', x + 4 + odd(n + (right ? 50 : 0)) * 10, -n * 22, 2, 9);
      for (let n = Math.floor(-bottom / 34) - 1; n * 34 < -top + 40; n++) {
        const lx = right ? x + 16 + odd(n) * 14 : x - 26 - odd(n) * 14, c = n % 2 ? '#4f9f5a' : '#5fb268';
        box(INK, lx - 1, -n * 34 - 1, 40, 18); box(INK, lx + 5, -n * 34 - 6, 28, 28);
        box(c, lx, -n * 34, 38, 16); box(c, lx + 6, -n * 34 - 5, 26, 26); box('#8fd68d', lx + 9, -n * 34 - 2, 12, 3);
      }
    }
  }

  function drawLine(l, top, bottom) {
    const y = -l.m * S.metre;
    if (y < top - 4 || y > bottom) return;
    for (let x = 0; x < S.wide; x += 10) box('rgba(255, 211, 77, 0.95)', x, y, 6, 1.5);
    g.font = '700 7px Lexend, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle';
    const words = `${l.name} ${text(l.m)}`, w = g.measureText(words).width + 8;
    box('#17315e', 2, y - 11, w, 10);
    g.fillStyle = '#ffd34d'; g.fillText(words, 6, y - 5.6);
  }

  function leaf(x, y, c) { box(INK, x - 1, y - 1, 9, 6); box(c, x, y, 7, 4); box('#a5e39b', x + 1, y, 3, 1); }
  function drawBranch(b) {
    const x = Math.round(branchX(b, d.time) * 4) / 4, y = -b.y;
    if (b.kind === 'house') { drawHouse(b, x, y); return; }
    if (b.kind === 'twig') {
      if (b.gone) {
        // Two halves drop away, then it grows back.
        const t = d.time - b.gone;
        if (t < 0.7) { g.globalAlpha = 1 - t / 0.7; box('#d8b98c', x, y + t * t * 160, b.w / 2 - 2, 3); box('#d8b98c', x + b.w / 2 + 2, y + 3 + t * t * 190, b.w / 2 - 2, 3); g.globalAlpha = 1; }
        else if (t > S.regrow - 0.8) { g.globalAlpha = 0.45; box('#d8b98c', x + 2, y, b.w - 4, 3); g.globalAlpha = 1; }
        return;
      }
      // Pale and thin, with cracks, so it looks ready to snap.
      box(INK, x - 1, y - 1, b.w + 2, 5); box('#ecd2a6', x, y, b.w, 3); box('#fff0d2', x, y, b.w, 1);
      for (const c of [0.3, 0.5, 0.72]) { box(INK, x + b.w * c, y - 1, 1, 3); box(INK, x + b.w * c + 1, y + 1, 1, 3); }
      return;
    }
    if (b.swing) for (const rx of [x + 4, x + b.w - 5]) { box(INK, rx - 1, y - 44, 3, 44); box('#7cc97a', rx, y - 44, 1, 44); } // hung on vines
    box(INK, x - 1, y - 1, b.w + 2, 9);
    box('#a86a38', x, y, b.w, 7); box('#d99a5e', x, y, b.w, 2); box('#85502a', x, y + 5, b.w, 2);
    box('#85502a', x + b.w * 0.35, y + 3, 5, 1);
    leaf(x - 4, y + 3, '#5fb268'); leaf(x + b.w - 4, y + 4, '#4f9f5a'); leaf(x + b.w * 0.55, y + 6, '#5fb268');
    if (b.mushroom !== undefined) {
      const mx = Math.round(x + b.mushroom - b.x), sink = b.sprung && d.time - b.sprung < 0.18 ? 3 : 0;
      box(INK, mx - 4, y - 6, 8, 6); box('#fff3dc', mx - 3, y - 6, 6, 6);
      box(INK, mx - 10, y - 11 + sink, 20, 7); box(INK, mx - 7, y - 14 + sink, 14, 4);
      box('#e5484d', mx - 9, y - 10 + sink, 18, 5); box('#e5484d', mx - 6, y - 13 + sink, 12, 4);
      box('#ffffff', mx - 5, y - 11 + sink, 3, 3); box('#ffffff', mx + 2, y - 12 + sink, 3, 3); box('#ffffff', mx + 5, y - 8 + sink, 2, 2);
    }
  }

  function drawHouse(b, x, y) {
    const reached = b.number <= d.houses, mid = x + b.w / 2, hx = x + 3, hw = 42;
    lined('#c98443', hx, y - 28, hw, 29);
    for (let k = 1; k < 4; k++) box('#a9682f', hx + 1, y - 28 + k * 7, hw - 2, 1);
    for (let k = 0; k < 8; k++) { box(INK, hx - 5 + k * 3, y - 30 - k * 2, hw + 10 - k * 6, 3); box(k % 2 ? '#4f9f5a' : '#5fb268', hx - 4 + k * 3, y - 29 - k * 2, hw + 8 - k * 6, 2); }
    lined('#7f4d28', hx + 25, y - 20, 12, 20); box('#ffd34d', hx + 33, y - 10, 2, 2);
    lined(reached ? '#ffe9a8' : '#8fb7cf', hx + 6, y - 21, 13, 11); box(INK, hx + 12, y - 21, 1, 11);
    // Its flag goes up in the child's colour.
    box(INK, hx + 20, y - 72, 3, 28); box('#e8edf5', hx + 21, y - 71, 1, 26);
    const fy = reached ? y - 71 : y - 57, c = reached ? flagColour : '#a9adb8';
    box(INK, hx + 23, fy - 1, 17, 12); box(c, hx + 23, fy, 16, 10); box('rgba(255,255,255,0.35)', hx + 23, fy, 16, 2);
    // The deck.
    box(INK, x - 1, y - 1, b.w + 2, 10); box('#e8a660', x, y, b.w, 8); box('#ffd9a4', x, y, b.w, 2);
    for (let k = 1; k < 8; k++) box('#b9713a', x + k * 12, y + 2, 1, 6);
    lined('#17315e', mid - 17, y + 8, 34, 11);
    g.fillStyle = '#ffd34d'; g.font = '700 7.5px Lexend, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text(b.number * S.house / S.metre), mid, y + 14);
  }

  function drawGrass(from, to, bottom) {
    if (bottom < -10) return;
    box('#8a5a34', from, 6, to - from, Math.max(0, bottom - 6) + 1);
    box(INK, from, -1, to - from, 1); box('#5fb268', from, 0, to - from, 7); box('#8fd68d', from, 0, to - from, 2);
    for (let x = Math.floor(from / 9) * 9; x < to; x += 9) box('#5fb268', x, -3 + (Math.abs(x) % 2), 2, 4);
  }

  function drawClimber() {
    const facing = d.way > 0 ? 0 : 2; // on the sheets: right, up, left, down
    const waiting = state === 'intro';
    g.save();
    g.translate(d.x, -d.y + 1);
    if (state === 'fall') { g.translate(0, fallT * fallT * 260 - 12); g.rotate(fallT * 7 * d.way); g.translate(0, 12); }
    const frame = waiting ? Math.floor(clock / 0.2) % 6 : d.vy > 60 ? 2 : 4;
    g.drawImage(waiting ? sheets.idle : sheets.run, (facing * 6 + frame) * 16, 0, 16, 32, -8, -32, 16, 32);
    g.restore();
  }

  function sparkle(x, y, n, colour, speed = 42) {
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; puffs.push({ x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed + 20, t: 0, colour }); }
  }

  // ---- Game loop ----
  let last = 0;
  function frame(t) {
    if (over) return;
    if (!document.body.contains(node)) { stopAll(); return; }
    // Long gaps (the app hidden, a slow device) count as a short step.
    const dt = Math.min(0.1, last ? (t - last) / 1000 : 0.016);
    last = t;
    const still = paused || waiting;
    if (!still) update(dt);
    if (over) return;
    draw(still ? 0 : dt);
    requestAnimationFrame(frame);
  }

  function update(dt) {
    clock += dt;
    if (noteT > 0) { noteT -= dt; if (noteT <= 0) note.hidden = true; }
    puffs = puffs.filter((p) => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy -= 120 * dt; return p.t < 0.6; });
    if (state === 'play') {
      spare += dt;
      while (spare >= STEP && state === 'play') {
        spare -= STEP;
        for (const event of d.step(STEP, way())) happened(event);
      }
      drawInfo();
    } else if (state === 'fall') {
      fallT += dt;
      if (fallT > 0.9) finish();
    }
  }

  let beaten = false; // told that this week's best has been passed
  function happened(event) {
    if (event === 'bounce') playWhoosh({ length: 0.12, volume: 0.025 });
    if (event === 'spring') {
      playTwinkle();
      sparkle(d.x, d.y + 8, 10, '#ffd34d');
      const b = d.branches.find((o) => o.mushroom !== undefined && o.y === d.y);
      if (b) b.sprung = d.time;
    }
    if (event === 'snap') playTick();
    if (event === 'house') { playBell(); sparkle(S.wide / 2 - 16, d.y + 66, 12, flagColour); tell(`Treehouse ${d.houses}! ${text(d.houses * S.house / S.metre)}`, 1.8); }
    if (!beaten && weekBest && weekBest.score > 0 && metres(d.best) > weekBest.score) { beaten = true; tell("You're in the lead this week!", 2); }
    if (event === 'fell') { state = 'fall'; note.hidden = true; controls.hidden = true; playPlop(); }
  }

  if (window.__racerTest) window.__climb = { d, get state() { return state; } };
  requestAnimationFrame(frame);
}

// Checks the daily time limit and quiet hours first.
export const playTreehouseClimb = guarded(playClimbNow);
