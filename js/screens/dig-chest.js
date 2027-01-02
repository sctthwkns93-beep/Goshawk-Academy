// The Time Machine's pop-ups: a fact note, a relic chest's history question, and what was inside
// (project doc app/time-dig-levels.md, step 4). Each returns a promise.
import { el, openPopup } from '../ui.js';
import { icon } from '../icons.js';
import { canSpeak, speak } from '../engine/voice.js';
import { makeInput } from '../engine/inputs.js';
import { BOSS_WORDS, ERAS, pieceOf } from '../content/time-machine.js';
import { PROPS } from '../world/sprites.js';

// A piece of the dig's artwork as its own picture. tall: its height on the screen.
export function digPicture(images, name, tall) {
  const d = PROPS[name];
  const c = el('canvas', { class: 'dig-picture', 'aria-hidden': 'true' });
  const w = d.sw || d.w;
  const h = d.sh || d.h;
  c.width = w;
  c.height = h;
  c.style.height = `${tall}px`;
  c.getContext('2d').drawImage(images[d.sheet], d.sx, d.sy, w, h, 0, 0, w, h);
  return c;
}

const readAloud = (id, text) => (canSpeak() ? el('button', { class: 'speak-btn', 'aria-label': 'Read aloud', 'data-audio-id': id, onclick: () => speak(text) }, icon('speaker')) : null);

// A pop-up. build(done) returns what goes in it; done(value) closes it. shut: the value when the
// device's back button closes it.
function box(className, build, shut) {
  return new Promise((resolve) => {
    let over = false;
    const done = (value) => { if (over) return; over = true; forget(); overlay.remove(); resolve(value); };
    const forget = openPopup(() => done(shut));
    const overlay = el('div', { class: 'overlay', role: 'dialog', 'aria-modal': 'true' }, el('div', { class: `dialog dig-dialog ${className}` }, ...build(done)));
    document.body.append(overlay);
  });
}
const button = (label, onclick, ghost) => el('button', { class: `btn${ghost ? ' btn-ghost' : ''}`, onclick }, label);

export function showNote(images, { relic, ask }) {
  return box('dig-note', (done) => [
    el('h2', {}, 'You found a fact note!'),
    el('div', { class: 'dig-note-paper' }, digPicture(images, relic.picture, 58), el('p', { 'data-audio-id': `${ask.id}.note` }, ask.note)),
    el('p', { class: 'dig-small' }, 'Remember it: it may open a relic chest.'),
    el('div', { class: 'row' }, readAloud(`${ask.id}.note`, ask.note), button('Got it', () => done(true))),
  ], true);
}

// Returns 'right', 'wrong', or 'later' (closed without answering: the chest can be tried again).
export async function askChest(images, { relic, ask }) {
  const [right] = ask.answers;
  const choices = [...ask.answers];
  for (let i = choices.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [choices[i], choices[j]] = [choices[j], choices[i]]; }
  const picked = await box('dig-ask', (done) => [
    el('div', { class: 'dig-ask-top' }, digPicture(images, pieceOf('chest'), 54), el('h2', {}, 'A history question')),
    el('p', { class: 'dig-question', 'data-audio-id': ask.id }, ask.ask),
    el('div', { class: 'dig-answers' }, ...choices.map((a) => el('button', { class: 'btn dig-answer', onclick: () => done(a) }, a))),
    el('p', { class: 'dig-small' }, 'You only get one try. Look for a fact note first if you are not sure.'),
    el('div', { class: 'row' }, readAloud(ask.id, `${ask.ask} ${choices.join(' ')}`), button('Not yet', () => done(null), true)),
  ], null);
  if (!picked) return 'later';
  return picked === right ? 'right' : 'wrong';
}

// One more question after a boss is beaten (Scott, 28 Dec 2026): one try, and nothing to lose.
// Returns 'right', 'wrong', or null if the device's back button closed it.
export async function askBonus(images, { relic, ask }, coins, life) {
  const [right] = ask.answers;
  const choices = [...ask.answers];
  for (let i = choices.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [choices[i], choices[j]] = [choices[j], choices[i]]; }
  const picked = await box('dig-ask', (done) => [
    el('div', { class: 'dig-ask-top' }, digPicture(images, relic.picture, 54), el('h2', {}, 'Bonus question!')),
    el('p', { class: 'dig-question', 'data-audio-id': ask.id }, ask.ask),
    el('div', { class: 'dig-answers' }, ...choices.map((a) => el('button', { class: 'btn dig-answer', onclick: () => done(a) }, a))),
    el('p', { class: 'dig-small' }, `Answer it for ${coins} more coins${life ? ' and an extra life' : ''}. You get one try.`),
    el('div', { class: 'row' }, readAloud(ask.id, `${ask.ask} ${choices.join(' ')}`)),
  ], null);
  if (!picked) return null;
  return picked === right ? 'right' : 'wrong';
}

export function showBonus({ ask }, { right, coins, heart }) {
  const words = 'You still keep everything you won.';
  return box(right ? 'dig-prize' : '', (done) => [
    el('h2', {}, right ? 'That is right!' : 'Not this time'),
    right ? el('div', { class: 'dig-prizes' },
      el('span', {}, el('i', { class: 'dig-coin', 'aria-hidden': 'true' }), `+${coins}`),
      heart ? el('span', {}, el('i', { class: 'dig-heart', 'aria-hidden': 'true' }), '+1 life') : null) : null,
    right ? null : el('p', {}, 'The answer is:'),
    right ? null : el('p', { class: 'dig-right-answer' }, ask.answers[0]),
    right ? null : el('p', {}, words),
    el('div', { class: 'row' }, right ? null : readAloud('dig.bonus.wrong', `The answer is: ${ask.answers[0]} ${words}`), button(right ? 'Hooray!' : 'OK', () => done(true))),
  ], true);
}

// The golden hourglass's times table. Returns the number answered, or null if it was closed.
export async function askSum(images, [title, text], { a, b }) {
  let pad = null;
  const answer = await box('dig-sum', (done) => {
    pad = makeInput({ type: 'number' }, (value) => done(Number(value)));
    return [
      el('div', { class: 'dig-sum-words' },
        el('div', { class: 'dig-ask-top' }, digPicture(images, 'gold_hourglass', 55), el('h2', {}, title)),
        el('p', { class: 'dig-small' }, text),
        el('p', { class: 'dig-sum-ask' }, `${a} × ${b} = ?`),
        el('div', { class: 'row' }, button('Not yet', () => done(null), true))),
      pad.node,
    ];
  }, null);
  pad.destroy();
  return answer;
}

// The golden compass's question about directions. Returns the answer picked, or null if it was closed.
export function askDirection(images, [title, text], { ask, answers }) {
  const choices = [...answers];
  for (let i = choices.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [choices[i], choices[j]] = [choices[j], choices[i]]; }
  return box('dig-ask', (done) => [
    el('div', { class: 'dig-ask-top' }, digPicture(images, 'gold_compass', 55), el('h2', {}, title)),
    el('p', { class: 'dig-small' }, text),
    el('p', { class: 'dig-question' }, ask),
    el('div', { class: 'dig-answers' }, ...choices.map((a) => el('button', { class: 'btn dig-answer', onclick: () => done(a) }, a))),
    el('div', { class: 'row' }, readAloud('compass.ask', `${ask} ${choices.join(', ')}`), button('Not yet', () => done(null), true)),
  ], null);
}

export function showWrong({ ask }, coins) {
  const words = `You still find ${coins} coins in the chest. What was hidden inside may turn up again deeper down.`;
  return box('', (done) => [
    el('h2', {}, 'Not this time'),
    el('p', {}, 'The answer is:'),
    el('p', { class: 'dig-right-answer' }, ask.answers[0]),
    el('p', {}, words),
    el('div', { class: 'row' }, readAloud('dig.wrong', `The answer is: ${ask.answers[0]} ${words}`), button('OK', () => done(true))),
  ], true);
}

// relic: a new one, with how many of the era's are found now. Otherwise coins (and perhaps a star), from
// the open chest (its picture).
export function showPrize(images, { relic, chest, found, of, stars, coins, heart }) {
  const prizes = el('div', { class: 'dig-prizes' },
    stars ? el('span', {}, icon('star'), `+${stars}`) : null,
    coins ? el('span', {}, el('i', { class: 'dig-coin', 'aria-hidden': 'true' }), `+${coins}`) : null,
    heart ? el('span', {}, el('i', { class: 'dig-heart', 'aria-hidden': 'true' }), '+1 life') : null);
  return box('dig-prize', (done) => [
    el('h2', {}, relic ? 'You found a relic!' : 'Well remembered!'),
    el('div', { class: 'dig-prize-pic' }, digPicture(images, relic ? relic.picture : chest, relic ? 110 : 90)),
    relic ? el('p', { class: 'dig-prize-name' }, relic.name) : null,
    prizes,
    relic ? el('p', {}, found === of ? `That is all ${of} relics!` : `${found} of ${of} relics found.`) : null,
    el('div', { class: 'row' }, button('Hooray!', () => done(true))),
  ], true);
}

// The era's relics in a row, with a shadow for each one still to find.
export function relicRow(images, relics, has) {
  return el('div', { class: 'dig-relics' }, ...relics.map((r) => el('div', { class: `dig-relic${has(r.id) ? '' : ' is-missing'}` },
    digPicture(images, r.picture, 54), el('small', {}, has(r.id) ? r.name : '?'))));
}

// The museum's ten boxes, one for each era's boss. Not beaten yet: a question mark. A beaten boss's
// figure is a button for its era's quiz: best(era) is the score so far, of is full marks (a gold box).
export function bossRow(images, { beaten, best, of, onQuiz }) {
  return el('ol', { class: 'dig-bosses' }, ...ERAS.map((e) => {
    const boss = beaten(e.id) && BOSS_WORDS[e.id];
    if (!boss) return el('li', { class: 'dig-boss-box' }, el('span', { class: 'dig-boss-pic' }, el('b', { 'aria-hidden': 'true' }, '?')), el('b', {}, e.name), el('small', {}, 'Not beaten yet'));
    const score = best(e.id);
    const gold = score === of;
    return el('li', {}, el('button', { class: `dig-boss-box is-won${gold ? ' is-gold' : ''}`, type: 'button', onclick: () => onQuiz(e) },
      el('span', { class: 'dig-boss-pic' }, digPicture(images, boss.picture, 58), gold ? icon('star') : null),
      el('b', {}, e.name),
      el('small', {}, boss.name.replace(/^the /, '')),
      el('span', { class: 'dig-quiz-tag' }, gold ? 'Gold!' : score === undefined ? 'Try the quiz' : `Best: ${score} of ${of}`)));
  }));
}

// The quiz on an era: one try at each question, with the right answer shown straight away. Nothing is
// lost by a wrong answer or by stopping. onAnswer(right): for the sounds.
// Returns how many were right, or null if it was stopped.
export async function askQuiz(images, { era, questions, best, stars, coins, onAnswer }) {
  const of = questions.length;
  const words = best === of ? 'You have already turned this box gold. Can you get them all right again?'
    : `Answer ${of} questions. Get them all right to turn its box gold and win ${stars} stars and ${coins} coins. You can try as often as you like.`;
  const ready = await box('dig-ask', (done) => [
    el('div', { class: 'dig-ask-top' }, digPicture(images, BOSS_WORDS[era.id].picture, 64), el('h2', {}, `${era.name} quiz`)),
    el('p', {}, words),
    el('div', { class: 'row' }, readAloud('dig.quiz.start', words), button('Not now', () => done(false), true), button('Start', () => done(true))),
  ], false);
  if (!ready) return null;
  let right = 0;
  return box('dig-ask dig-quiz', (done) => {
    const page = el('div', {});
    const show = (n) => {
      const { relic, ask } = questions[n];
      const [answer] = ask.answers;
      const choices = [...ask.answers];
      for (let i = choices.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [choices[i], choices[j]] = [choices[j], choices[i]]; }
      const said = el('p', { class: 'dig-quiz-said', role: 'status' });
      const row = el('div', { class: 'row' }, readAloud(ask.id, `${ask.ask} ${choices.join(' ')}`), button('Stop', () => done(null), true));
      const buttons = choices.map((a) => el('button', { class: 'btn dig-answer', onclick: () => {
        const good = a === answer;
        if (good) right += 1;
        buttons.forEach((b, i) => { b.disabled = true; if (choices[i] === answer) b.classList.add('is-right'); else if (choices[i] === a) b.classList.add('is-wrong'); });
        said.textContent = good ? 'That is right!' : 'Not this time. The right answer is in green.';
        const next = button(n + 1 < of ? 'Next' : 'Finish', () => (n + 1 < of ? show(n + 1) : done(right)));
        row.replaceChildren(...[readAloud(`${ask.id}.note`, ask.note), next].filter(Boolean));
        next.focus({ preventScroll: true });
        next.scrollIntoView({ block: 'nearest' }); // on a very small phone the answers can push it off the bottom
        onAnswer(good);
      } }, a));
      page.replaceChildren(
        el('div', { class: 'dig-ask-top' }, digPicture(images, relic.picture, 54), el('h2', {}, `Question ${n + 1} of ${of}`)),
        el('p', { class: 'dig-question', 'data-audio-id': ask.id }, ask.ask),
        el('div', { class: 'dig-answers' }, ...buttons), said, row);
    };
    show(0);
    return [page];
  }, null);
}

// How the quiz went. stars: only the first time every answer is right.
export function showQuizEnd(images, { era, right, of, stars, coins }) {
  const full = right === of;
  const words = stars ? `Its box in the museum has turned gold.` : full ? 'Every answer right again. Brilliant!' : 'Get them all right to turn the box gold. Try again whenever you like.';
  return box(full ? 'dig-prize' : '', (done) => [
    el('h2', {}, full ? 'Full marks!' : `${right} out of ${of}`),
    el('div', { class: 'dig-prize-pic' }, digPicture(images, BOSS_WORDS[era.id].picture, 110)),
    full ? el('p', { class: 'dig-prize-name' }, `${right} out of ${of}`) : null,
    stars ? el('div', { class: 'dig-prizes' }, el('span', {}, icon('star'), `+${stars}`), el('span', {}, el('i', { class: 'dig-coin', 'aria-hidden': 'true' }), `+${coins}`)) : null,
    el('p', {}, words),
    el('div', { class: 'row' }, readAloud('dig.quiz.end', `${right} out of ${of}. ${words}`), button(full ? 'Hooray!' : 'OK', () => done(true))),
  ].filter(Boolean), true);
}

// The boss is beaten. stars: only the first time. last: there is no era further back.
export function showBossPrize(images, { stars, name, last }) {
  return box('dig-prize', (done) => [
    el('h2', {}, `You beat ${name}!`),
    el('div', { class: 'dig-prize-pic' }, digPicture(images, 'gold_feather', 102)),
    el('p', { class: 'dig-prize-name' }, stars ? 'A golden feather' : 'What a win!'),
    stars ? el('div', { class: 'dig-prizes' }, el('span', {}, icon('star'), `+${stars}`)) : null,
    el('p', {}, stars ? `${last ? 'You have travelled as far back as the time machine can go!' : 'Its magic lets the time machine travel further back in time.'} Look for a new figure in the museum too!` : 'Your coins are in your pocket, and the way home is open.'),
    el('div', { class: 'row' }, button('Hooray!', () => done(true))),
  ], true);
}
