// Memory Pairs: turn over two cards at a time to match each question with its answer.
// 6 pairs (12 cards). The child picks a pack; cards are pitched to their year group.
// Fewer turns earns a bonus (see pairsBonus in js/data/rewards.js).
import { el, show, screen, backTo } from '../../../ui.js';
import { icon } from '../../../icons.js';
import { applyTheme } from '../../../themes.js';
import { playCorrect, playWrong } from '../../../engine/sounds.js';
import { expectedLevel } from '../../../engine/adaptive.js';
import { canSpeak, speak, stopSpeaking, spokenForm } from '../../../engine/voice.js';
import { sayFractions } from '../../../content/maths/topics/helpers.js';
import { PAIRS_PACKS, PAIRS_END, pairsDeck, pairsSay, shuffle } from '../../../content/maths/games.js';
import { getFewestTurns } from '../../../data/progress.js';
import { PAIRS_BOARD } from '../../../data/practice-boards.js';
import { STARS, pairsBonus } from '../../../data/rewards.js';
import { gameSession, confirmStop, showGameEnd, bestLine, familyLines, guarded } from './kit.js';

const PAIRS = 6;
const SHOW_MISMATCH_MS = 1200;
const INSTRUCTION = { id: 'maths.pairs.instruction', text: 'Turn over two cards. Find each question and its answer.' };

function remembered(game, childId) {
  try { return localStorage.getItem(`goshawk.${game.rememberKey}.${childId}`) || game.packs[0].key; } catch { return game.packs[0].key; }
}
function remember(game, childId, pack) {
  try { localStorage.setItem(`goshawk.${game.rememberKey}.${childId}`, pack); } catch { /* not important */ }
}

// Card text with fractions drawn one number above the other ("3/4", "1 1/2").
function faceText(text) {
  return el('span', { class: 'pairs-text' }, ...String(text).split(/(\d+\/\d+)/).filter(Boolean).map((part) => {
    const m = part.match(/^(\d+)\/(\d+)$/);
    return m ? el('span', { class: 'frac', 'aria-hidden': 'true' }, el('span', { class: 'frac-n' }, m[1]), el('span', { class: 'frac-d' }, m[2])) : part;
  }));
}

function sayCard(text) { return sayFractions(spokenForm(pairsSay(text))); }

// The Maths version. English passes its own settings (js/screens/english/games.js).
// deck(pack, yearGroup, n) returns n pairs: { id, pack, q, a }.
export const MATHS_PAIRS = {
  title: 'Memory Pairs',
  lead: 'Turn over two cards. Find each question and its answer. The fewer turns, the more stars!',
  activity: 'game_pairs',
  board: PAIRS_BOARD,
  subject: 'maths',
  topic: 'maths.games.pairs',
  rememberKey: 'pairs',
  packs: PAIRS_PACKS,
  instruction: () => INSTRUCTION,
  deck: pairsDeck,
  say: sayCard,
};

// Start screen: choose a pack, see the best (fewest turns), Start.
export function showPairsStart(child, { onBack, game = MATHS_PAIRS }) {
  applyTheme(child.theme);
  const saved = remembered(game, child.id);
  // A pack can be for some years only, and can have a shorter name for Years 2 and 3.
  const year = Number(child.year_group);
  const packs = game.packs.filter((p) => !p.years || p.years.includes(year));
  let pack = packs.some((p) => p.key === saved) ? saved : packs[0].key;
  const reopen = () => showPairsStart(child, { onBack, game });
  const bestNote = el('p', { class: 'qf-best' });
  let best = null;

  async function loadBest() {
    const want = pack;
    best = null;
    bestNote.replaceChildren();
    const turns = await getFewestTurns({ childId: child.id, pack, activity: game.activity });
    if (want !== pack) return; // Changed pack while loading.
    best = turns;
    if (turns) bestNote.replaceChildren(icon('star'), `Your best: ${turns} turns`);
    else if (turns === 0) bestNote.replaceChildren('No score yet. Set your first one!');
  }

  show(screen({ title: game.title, onBack },
    el('div', { class: 'card qf-card centre-text game-start' },
      el('p', { class: 'lead' }, game.lead),
      el('h2', {}, 'Cards'),
      el('div', { class: 'chip-row chip-row-centre' }, ...packs.map((p) => el('button', {
        class: 'chip', 'aria-pressed': String(p.key === pack),
        onclick: (e) => {
          pack = p.key;
          e.currentTarget.parentNode.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', 'false'));
          e.currentTarget.setAttribute('aria-pressed', 'true');
          loadBest();
        },
      }, (year <= 3 && p.y2Name) || p.name))),
      bestNote,
      el('button', {
        class: 'btn btn-wide btn-big',
        onclick: () => { remember(game, child.id, pack); playPairs(child, { pack, best, onExit: reopen, game }); },
      }, icon('star'), el('span', {}, 'Start')))));

  loadBest();
}

function playPairsNow(child, { pack, best, onExit, game = MATHS_PAIRS }) {
  applyTheme(child.theme);
  const session = gameSession({ child, activity: game.activity, topicId: game.topic, subject: game.subject });
  const TOPIC = game.topic;
  const INSTRUCTION = game.instruction(pack);
  const level = expectedLevel(child.year_group);
  const deck = game.deck(pack, child.year_group, PAIRS);
  let over = false;
  let turns = 0;
  let found = 0;
  let up = []; // cards turned over this turn (1 or 2)
  let mismatch = null; // timer that turns a wrong pair back over
  let lastMatchAt = performance.now();

  const turnsEl = el('span', { class: 'activity-count' }, '0 turns');
  const foundEl = el('span', { class: 'round-score' }, `0 of ${PAIRS} pairs`);
  const board = el('div', { class: 'pairs-board' });

  const cards = shuffle(deck.flatMap((pair, i) => [
    { pair: i, side: 'q', text: pair.q },
    { pair: i, side: 'a', text: pair.a },
  ]));
  cards.forEach((card, n) => {
    card.btn = el('button', { class: 'pairs-card', 'aria-label': `Card ${n + 1}, face down`, onclick: () => tap(card) },
      el('span', { class: 'pairs-flip' },
        el('span', { class: 'pairs-back', 'aria-hidden': 'true' }, icon('star')),
        el('span', { class: `pairs-front pairs-${card.side} pairs-len-${Math.min(8, Math.max(3, card.text.length))}`, 'aria-hidden': 'true' }, faceText(card.text))));
    board.append(card.btn);
  });

  // Reads the cards turned over this turn, or the instructions when none are.
  function readAloud() {
    speak(up.length ? up.map((c) => game.say(c.text)).join('. ') : INSTRUCTION.text);
  }

  show(backTo(el('div', { class: 'screen activity pairs' },
    el('header', { class: 'bar' },
      el('button', { class: 'icon-btn', 'aria-label': 'Stop', onclick: exit }, icon('close')),
      el('div', { class: 'activity-progress activity-round' }, foundEl, turnsEl),
      el('span', { class: 'bar-spacer' })),
    el('main', { class: 'screen-body activity-body pairs-body' },
      el('div', { class: 'pairs-help' },
        el('p', { 'data-audio-id': INSTRUCTION.id }, INSTRUCTION.text),
        canSpeak() ? el('button', { class: 'speak-btn', 'aria-label': 'Read aloud', onclick: readAloud }, icon('speaker')) : null),
      board)), exit));

  function turnOver(card, faceUp) {
    card.up = faceUp;
    card.btn.classList.toggle('is-up', faceUp);
    card.btn.setAttribute('aria-label', faceUp ? card.text : `Card ${cards.indexOf(card) + 1}, face down`);
  }

  // A wrong pair goes back over now (when the child taps again) or after a moment.
  function hideMismatch() {
    if (!mismatch) return;
    clearTimeout(mismatch);
    mismatch = null;
    up.forEach((c) => { turnOver(c, false); c.btn.classList.remove('is-wrong'); });
    up = [];
  }

  function tap(card) {
    if (over || card.matched) return;
    if (mismatch) hideMismatch();
    if (card.up) return;
    turnOver(card, true);
    up.push(card);
    if (up.length < 2) return;

    turns += 1;
    turnsEl.textContent = `${turns} ${turns === 1 ? 'turn' : 'turns'}`;
    const [a, b] = up;
    if (a.pair === b.pair) {
      [a, b].forEach((c) => { c.matched = true; c.btn.classList.add('is-matched'); c.btn.setAttribute('aria-disabled', 'true'); });
      up = [];
      found += 1;
      foundEl.textContent = `${found} of ${PAIRS} pairs`;
      playCorrect();
      const pair = deck[a.pair];
      session.record({
        questionId: pair.id, prompt: pair.q, answer: pair.a, given: pair.a,
        topicId: TOPIC, level, correct: true, attempts: 1, timeMs: Math.round(performance.now() - lastMatchAt),
      });
      lastMatchAt = performance.now();
      if (found === PAIRS) setTimeout(finish, 700);
      return;
    }
    playWrong();
    a.btn.classList.add('is-wrong');
    b.btn.classList.add('is-wrong');
    mismatch = setTimeout(hideMismatch, SHOW_MISMATCH_MS);
  }

  function details() { return { pack, turns, year: child.year_group }; }

  async function exit() {
    if (over) return;
    const sure = await confirmStop();
    if (!sure || over) return;
    over = true;
    stopSpeaking();
    clearTimeout(mismatch);
    session.save({ finished: false, stars: found * STARS.perRightAnswer, levels: { [TOPIC]: level }, details: details() });
    onExit();
  }

  function finish() {
    if (over || !document.body.contains(board)) return;
    over = true;
    stopSpeaking();
    const bonus = pairsBonus(turns);
    const stars = found * STARS.perRightAnswer + STARS.finishRound + bonus;
    const saving = session.save({ finished: true, stars, levels: { [TOPIC]: level }, details: details() });
    const known = typeof best === 'number';
    const isNew = known && (best === 0 || turns < best);
    const message = PAIRS_END.find((m) => turns <= m.max);
    showGameEnd({
      child,
      title: message.text,
      lines: [
        el('p', { class: 'end-score' }, `You found all ${PAIRS} pairs in ${turns} turns`),
        bonus ? el('p', { class: 'end-best end-best-new' }, icon('star'), `Memory bonus: +${bonus} stars`) : null,
        bestLine({ isNew, first: best === 0, text: known && best > 0 ? `Your best is ${best} turns` : null }),
        ...familyLines({ child, game, session, saving }),
      ],
      stars,
      saving,
      onAgain: () => playPairs(child, { pack, best: known ? (best === 0 ? turns : Math.min(best, turns)) : best, onExit, game }),
      onExit,
    });
  }
}

// Checks the daily time limit and quiet hours first.
export const playPairs = guarded(playPairsNow);
