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
import { STARS, pairsBonus } from '../../../data/rewards.js';
import { gameSession, confirmStop, showGameEnd, bestLine, guarded } from './kit.js';

const TOPIC = 'maths.games.pairs';
const PAIRS = 6;
const SHOW_MISMATCH_MS = 1200;
const INSTRUCTION = { id: 'maths.pairs.instruction', text: 'Turn over two cards. Find each question and its answer.' };

function remembered(childId) {
  try { return localStorage.getItem(`goshawk.pairs.${childId}`) || 'tables'; } catch { return 'tables'; }
}
function remember(childId, pack) {
  try { localStorage.setItem(`goshawk.pairs.${childId}`, pack); } catch { /* not important */ }
}

// Card text with fractions drawn one number above the other ("3/4", "1 1/2").
function faceText(text) {
  return el('span', { class: 'pairs-text' }, ...String(text).split(/(\d+\/\d+)/).filter(Boolean).map((part) => {
    const m = part.match(/^(\d+)\/(\d+)$/);
    return m ? el('span', { class: 'frac', 'aria-hidden': 'true' }, el('span', { class: 'frac-n' }, m[1]), el('span', { class: 'frac-d' }, m[2])) : part;
  }));
}

function sayCard(text) { return sayFractions(spokenForm(pairsSay(text))); }

// Start screen: choose a pack, see the best (fewest turns), Start.
export function showPairsStart(child, { onBack }) {
  applyTheme(child.theme);
  let pack = PAIRS_PACKS.some((p) => p.key === remembered(child.id)) ? remembered(child.id) : 'tables';
  const reopen = () => showPairsStart(child, { onBack });
  const bestNote = el('p', { class: 'qf-best' });
  let best = null;

  async function loadBest() {
    const want = pack;
    best = null;
    bestNote.replaceChildren();
    const turns = await getFewestTurns({ childId: child.id, pack });
    if (want !== pack) return; // Changed pack while loading.
    best = turns;
    if (turns) bestNote.replaceChildren(icon('star'), `Your best: ${turns} turns`);
    else if (turns === 0) bestNote.replaceChildren('No score yet. Set your first one!');
  }

  show(screen({ title: 'Memory Pairs', onBack },
    el('div', { class: 'card qf-card centre-text game-start' },
      el('p', { class: 'lead' }, 'Turn over two cards. Find each question and its answer. The fewer turns, the more stars!'),
      el('h2', {}, 'Cards'),
      el('div', { class: 'chip-row chip-row-centre' }, ...PAIRS_PACKS.map((p) => el('button', {
        class: 'chip', 'aria-pressed': String(p.key === pack),
        onclick: (e) => {
          pack = p.key;
          e.currentTarget.parentNode.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', 'false'));
          e.currentTarget.setAttribute('aria-pressed', 'true');
          loadBest();
        },
      }, p.name))),
      bestNote,
      el('button', {
        class: 'btn btn-wide btn-big',
        onclick: () => { remember(child.id, pack); playPairs(child, { pack, best, onExit: reopen }); },
      }, icon('star'), el('span', {}, 'Start')))));

  loadBest();
}

function playPairsNow(child, { pack, best, onExit }) {
  applyTheme(child.theme);
  const session = gameSession({ child, activity: 'game_pairs', topicId: TOPIC });
  const level = expectedLevel(child.year_group);
  const deck = pairsDeck(pack, child.year_group, PAIRS);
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
    speak(up.length ? up.map((c) => sayCard(c.text)).join('. ') : INSTRUCTION.text);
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
      ],
      stars,
      saving,
      onAgain: () => playPairs(child, { pack, best: known ? (best === 0 ? turns : Math.min(best, turns)) : best, onExit }),
      onExit,
    });
  }
}

// Checks the daily time limit and quiet hours first.
export const playPairs = guarded(playPairsNow);
