// The Time Dig's pop-ups: a fact note, a relic chest's history question, and what was inside
// (project doc app/time-dig-levels.md, step 4). Each returns a promise.
import { el, openPopup } from '../ui.js';
import { icon } from '../icons.js';
import { canSpeak, speak } from '../engine/voice.js';
import { makeInput } from '../engine/inputs.js';
import { BOSS_WORDS, ERAS, pieceOf } from '../content/time-dig.js';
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
    el('div', { class: 'dig-ask-top' }, digPicture(images, pieceOf(relic, 'chest'), 54), el('h2', {}, 'A history question')),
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

// The golden feather's times table. Returns the number answered, or null if it was closed.
export async function askSum(images, [title, text], { a, b }) {
  let pad = null;
  const answer = await box('dig-sum', (done) => {
    pad = makeInput({ type: 'number' }, (value) => done(Number(value)));
    return [
      el('div', { class: 'dig-sum-words' },
        el('div', { class: 'dig-ask-top' }, digPicture(images, 'gold_feather', 51), el('h2', {}, title)),
        el('p', { class: 'dig-small' }, text),
        el('p', { class: 'dig-sum-ask' }, `${a} × ${b} = ?`),
        el('div', { class: 'row' }, button('Not yet', () => done(null), true))),
      pad.node,
    ];
  }, null);
  pad.destroy();
  return answer;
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

// The museum's ten boxes, one for each era's boss. Not beaten yet: a question mark.
export function bossRow(images, beaten) {
  return el('ol', { class: 'dig-bosses' }, ...ERAS.map((e) => {
    const boss = beaten(e.id) && BOSS_WORDS[e.id];
    return el('li', { class: `dig-boss-box${boss ? ' is-won' : ''}` },
      el('span', { class: 'dig-boss-pic' }, boss ? digPicture(images, boss.picture, 58) : el('b', { 'aria-hidden': 'true' }, '?')),
      el('b', {}, e.name),
      el('small', {}, boss ? boss.name.replace(/^the /, '') : 'Not beaten yet'));
  }));
}

// The boss is beaten. stars: only the first time.
export function showBossPrize(images, { stars, name }) {
  return box('dig-prize', (done) => [
    el('h2', {}, `You beat ${name}!`),
    el('div', { class: 'dig-prize-pic' }, digPicture(images, 'gold_feather', 102)),
    el('p', { class: 'dig-prize-name' }, stars ? 'A golden feather' : 'What a win!'),
    stars ? el('div', { class: 'dig-prizes' }, el('span', {}, icon('star'), `+${stars}`)) : null,
    el('p', {}, stars ? 'Its magic lets the time machine travel further back in time. Look for a new figure in the museum too!' : 'Your coins are in your pocket, and the way home is open.'),
    el('div', { class: 'row' }, button('Hooray!', () => done(true))),
  ], true);
}
