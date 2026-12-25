// The menu on a room's arcade machine, styled like a real multi-game cabinet: a lit sign on top, a
// list of games to pick from, a picture and a few words about the one picked, then Play.
// Finishing or leaving a game comes back here; Leave goes back to the room.
import { el, show, backTo } from '../ui.js';
import { icon } from '../icons.js';
import { playTick, playBlips, wakeSound } from '../engine/sounds.js';
import { setSurface, clearSurface } from '../surface.js';
import { leaderboard, thisWeek } from '../data/arcade.js';
import { practiceGoes } from '../data/practice-boards.js';
import { readRaces, bestRace } from '../data/racer.js';
import { readGoes, bestGo } from '../data/letter-rain.js';
import { readLabGoes, bestLab } from '../data/lab-rush.js';
import { readDashes, bestDash } from '../data/corridor-dash.js';
import { readFlights, bestFlight } from '../data/flappy-bear.js';
import { readLost, bestLost, onLevel } from '../data/lost-property.js';
import { LEVELS } from '../content/lost-property.js';
import { timeText as raceTime } from '../content/racer.js';
import { ARCADES, gamesOn } from '../content/arcades.js';
import { TAG_COLOURS } from '../world/engine.js';
import { familyOf, showLeaderboard } from './arcade-board.js';
import { showLoading } from './maths/games/kit.js';
import { playRacer } from './racer.js';
import { playLetterRain } from './letter-rain.js';
import { playLabRush } from './lab-rush.js';
import { playFlappyBear } from './flappy-bear.js';
import { playCorridorDash } from './corridor-dash.js';
import { readClimbs, bestClimb } from '../data/treehouse-climb.js';
import { playTreehouseClimb } from './treehouse-climb.js';
import { playLostProperty, chosenLevel } from './lost-property.js';
import { MATHS_SWOOP, playSwoop } from './maths/games/swoop.js';
import { showPairsStart, MATHS_PAIRS } from './maths/games/pairs.js';
import { MATHS_NEST, playNest } from './maths/games/nest.js';
import { ENGLISH_SWOOP, ENGLISH_PAIRS, ENGLISH_NEST } from './english/games.js';
import { SCIENCE_SWOOP, SCIENCE_PAIRS, SCIENCE_NEST } from './science/games.js';

const count = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

// What the menu says about a game: the child's own best and the family's best this week.
// board: { read(ids), pick, text }. open: shows the full leaderboard.
async function familyFacts(child, { read, pick, text }) {
  const everyone = await familyOf(child);
  const goes = await read(everyone.map((c) => c.id));
  const mine = pick(goes.filter((g) => g.childId === child.id));
  const top = leaderboard(everyone, thisWeek(goes), pick)[0];
  return {
    mine,
    best: mine ? text(mine) : null,
    top: top && top.go ? `${top.child.nickname}, ${text(top.go)}` : 'Nobody yet. Be the first!',
    open: () => showLeaderboard({ child, family: everyone, goes, pickBest: pick, text }),
  };
}

// A fun game. It has its own start screen and look, so no cabinet frame.
const family = (play, read, pick, text) => ({
  play: (child, { onExit }) => play(child, { onExit }),
  facts: (child) => familyFacts(child, { read, pick, text }),
});

// The practice games. raw: the child's best as the game itself wants it (0 for none yet).
const practiceFacts = (game, child) => familyFacts(child, { ...game.board, read: (ids) => practiceGoes(game, ids) });

// Swoop and Nest start straight from the menu. Pairs shows its own screen, to pick a pack of cards.
const swoop = (game) => ({
  framed: game.subject,
  play: (child, { onExit, raw }) => playSwoop(child, { onExit, game, best: raw ?? null }),
  async facts(child) {
    const f = await practiceFacts(game, child);
    return { ...f, raw: f.mine ? f.mine.score : 0 };
  },
});
const nest = (game) => ({
  framed: game.subject,
  play: (child, { onExit, raw }) => playNest(child, { onExit, game, best: raw ?? null }),
  async facts(child) {
    const f = await practiceFacts(game, child);
    return { ...f, raw: f.mine || 0 };
  },
});
const pairs = (game) => ({
  framed: game.subject,
  play: (child, { onExit }) => showPairsStart(child, { onBack: onExit, game }),
  async facts(child) {
    const f = await practiceFacts(game, child);
    return { ...f, note: f.best ? null : 'Pick a pack of cards, then play.' };
  },
});

const PLAY = {
  racer: family(playRacer, readRaces, bestRace, (r) => raceTime(r.ms)),
  letters: family(playLetterRain, readGoes, bestGo, (g) => count(g.score, 'point')),
  lab: family(playLabRush, readLabGoes, bestLab, (g) => count(g.score, 'point')),
  bear: family(playFlappyBear, readFlights, bestFlight, (g) => count(g.score, 'tree')),
  dash: family(playCorridorDash, readDashes, bestDash, (g) => count(g.score, 'point')),
  climb: family(playTreehouseClimb, readClimbs, bestClimb, (g) => `${g.score} m`),
  // Each level has its own times, so the menu says how many levels are done, and who is quickest on
  // the level this child last picked.
  lost: {
    play: (child, { onExit }) => playLostProperty(child, { onExit }),
    async facts(child) {
      const everyone = await familyOf(child);
      const goes = await readLost(everyone.map((c) => c.id));
      const done = new Set(goes.filter((g) => g.childId === child.id).map((g) => g.level)).size;
      const level = chosenLevel(child);
      const top = leaderboard(everyone, thisWeek(onLevel(goes, level.key)), bestLost)[0];
      return {
        note: done ? `Levels finished: ${done} of ${LEVELS.length}` : 'Three levels. Pick one and set your first time!',
        top: `${level.name}, ${top && top.go ? `${top.child.nickname} ${raceTime(top.go.ms)}` : 'nobody yet'}`,
        open: () => showLeaderboard({ child, family: everyone, goes, pickBest: bestLost, text: (g) => raceTime(g.ms), levels: LEVELS, level: level.key }),
      };
    },
  },
  maths_swoop: swoop(MATHS_SWOOP), maths_pairs: pairs(MATHS_PAIRS), maths_nest: nest(MATHS_NEST),
  english_swoop: swoop(ENGLISH_SWOOP), english_pairs: pairs(ENGLISH_PAIRS), english_nest: nest(ENGLISH_NEST),
  science_swoop: swoop(SCIENCE_SWOOP), science_pairs: pairs(SCIENCE_PAIRS), science_nest: nest(SCIENCE_NEST),
};

// The game last picked on each machine, by child, until the app is closed.
const lastPicked = new Map();

const picture = (game) => `img/arcade/${game.key}.jpg`;

// arcade: a key of ARCADES. backdrop: a snapshot of the room, shown behind the framed games.
export function showArcade(child, { arcade, backdrop = null, onBack }) {
  clearSurface();
  const { title, colour } = ARCADES[arcade];
  const games = gamesOn(arcade, child);
  const remember = `${child.id}|${arcade}`;
  let picked = Math.max(0, games.findIndex((g) => g.key === lastPicked.get(remember)));
  const facts = new Map(); // what is known about each game so far
  const asking = new Map(); // the promise for each game's facts
  let leaving = false;

  const shot = el('img', { class: 'cab-shot', alt: '', width: '640', height: '480', draggable: 'false' });
  const name = el('h2', { class: 'cab-name' });
  const text = el('p', { class: 'cab-text' });
  const scores = el('div', { class: 'cab-scores' });
  const list = el('div', { class: 'cab-list', role: 'group', 'aria-label': 'Games' }, ...games.map((g, i) => el('button', {
    class: 'cab-game', onclick: () => pick(i),
  }, el('span', {}, g.name), g.board ? el('span', { class: 'cab-cup', title: 'Family leaderboard' }, icon('trophy')) : null)));
  const [fill] = TAG_COLOURS[colour] || TAG_COLOURS.arcade;
  const bulbs = () => el('span', { class: 'cab-bulbs', 'aria-hidden': 'true' }, el('i', {}), el('i', {}), el('i', {}));

  const node = backTo(el('div', { class: `screen cab${games.length === 1 ? ' cab-single' : ''}`, style: `--marquee:${fill}` },
    el('div', { class: 'cab-box' },
      el('header', { class: 'cab-marquee' }, bulbs(), el('h1', {}, title), bulbs()),
      el('main', { class: 'cab-screen' },
        games.length > 1 ? list : null,
        el('div', { class: 'cab-about', 'aria-live': 'polite' }, shot, name, text, scores)),
      el('footer', { class: 'cab-panel' },
        el('button', { class: 'cab-leave', onclick: leave }, 'Leave'),
        el('span', { class: 'cab-stick', 'aria-hidden': 'true' }),
        el('span', { class: 'cab-hint' }, games.length > 1 ? 'Pick a game, then press Play' : 'Press Play to start'),
        el('button', { class: 'cab-play', onclick: play }, 'Play')))), leave);
  show(node);
  games.forEach((g) => { new Image().src = picture(g); }); // so picking one shows its picture at once
  draw();

  function pick(i) {
    if (i === picked) return;
    wakeSound();
    playTick();
    picked = i;
    draw();
  }

  function draw() {
    const g = games[picked];
    [...list.children].forEach((b, i) => {
      b.classList.toggle('on', i === picked);
      b.setAttribute('aria-pressed', String(i === picked));
    });
    shot.src = picture(g);
    name.textContent = g.name;
    text.textContent = g.text;
    drawScores();
    if (!facts.has(g.key)) {
      facts.set(g.key, null);
      asking.set(g.key, PLAY[g.key].facts(child).then((f) => { facts.set(g.key, f); drawScores(); }).catch(() => { /* offline: no scores shown */ }));
    }
  }

  function drawScores() {
    const g = games[picked];
    const f = facts.get(g.key);
    scores.replaceChildren(...(!f ? [] : [
      el('p', {}, icon('star'), f.note || (f.best ? `Your best: ${f.best}` : 'No score yet. Set your first one!')),
      g.board ? el('button', { class: 'cab-top', 'aria-label': `Top this week: ${f.top}. Open the leaderboard`, onclick: f.open }, icon('trophy'), `Top this week: ${f.top}`) : null,
    ].filter(Boolean)));
  }

  async function play() {
    if (leaving) return;
    leaving = true;
    stop();
    wakeSound();
    playBlips(4);
    const g = games[picked];
    lastPicked.set(remember, g.key);
    const how = PLAY[g.key];
    const back = () => showArcade(child, { arcade, backdrop, onBack });
    if (how.framed) {
      // "Getting ready" goes up before the frame does, so the menu is never seen squeezed inside it.
      const waiting = showLoading(back);
      setSurface('arcade', backdrop, how.framed);
      // A quick tap on Play can beat the best score arriving: give it a moment, or a new best is missed.
      await Promise.race([asking.get(g.key), new Promise((ok) => { setTimeout(ok, 2000); })]);
      if (!document.body.contains(waiting)) return; // went back while waiting
    }
    const known = facts.get(g.key);
    how.play(child, { onExit: back, raw: known ? known.raw : null });
  }

  function leave() {
    if (leaving) return;
    leaving = true;
    stop();
    onBack();
  }

  // On a laptop: the up and down arrows pick (Enter presses the button in focus, or Play).
  function onKey(e) {
    if (!document.body.contains(node)) { stop(); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      pick((picked + (e.key === 'ArrowDown' ? 1 : games.length - 1)) % games.length);
    } else if (e.key === 'Enter' && !(document.activeElement instanceof HTMLButtonElement)) play();
  }
  window.addEventListener('keydown', onKey);
  function stop() { window.removeEventListener('keydown', onKey); }
}
