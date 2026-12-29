// The trip's puzzle pop-ups: packing the bag, the rope for the bridge, and the clue at each mark of the
// compass trail (js/content/trip-puzzles.js has the questions). Each returns a promise.
import { el, openPopup } from '../ui.js';
import { icon } from '../icons.js';
import { canSpeak, speak } from '../engine/voice.js';
import { PACK, PACK_SIZE, PACK_WORDS } from '../content/trip-puzzles.js';

const readAloud = (id, text) => (canSpeak() ? el('button', { class: 'speak-btn', 'aria-label': 'Read aloud', 'data-audio-id': id, onclick: () => speak(text) }, icon('speaker')) : null);
const button = (label, onclick, ghost) => el('button', { class: `btn${ghost ? ' btn-ghost' : ''}`, onclick }, label);
const mixed = (list) => { const o = [...list]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };

// A pop-up. build(done, dialog) returns what goes in it. shut: the value when the back button closes it.
function box(className, build, shut) {
  return new Promise((resolve) => {
    let over = false;
    const done = (value) => { if (over) return; over = true; forget(); overlay.remove(); resolve(value); };
    const forget = openPopup(() => done(shut));
    const dialog = el('div', { class: `dialog dig-dialog ${className}` });
    const overlay = el('div', { class: 'overlay', role: 'dialog', 'aria-modal': 'true' }, dialog);
    dialog.append(...build(done, dialog).filter(Boolean));
    document.body.append(overlay);
  });
}

// Returns the ids of the things taken, or null if the child changed their mind about going.
export function packBag({ onPick = () => {}, onPacked = () => {} } = {}) {
  return box('trip-pack', (done, dialog) => {
    const taken = new Set();
    const pic = (p) => el('img', { src: `img/world/amazon/pack-${p.id}.png`, alt: '' });
    const go = button(`Choose ${PACK_SIZE}`, () => {
      onPacked();
      const chosen = PACK.filter((p) => taken.has(p.id));
      const words = chosen.map((p) => `${p.name}. ${p.why}`).join(' ');
      dialog.replaceChildren(...[
        el('h2', {}, PACK_WORDS.packed),
        el('ul', { class: 'pack-list' }, ...chosen.map((p) => el('li', { class: p.good ? 'is-good' : 'is-poor' }, pic(p), el('span', { 'data-audio-id': `trip.pack.${p.id}` }, el('b', {}, p.name), p.why)))),
        el('div', { class: 'row' }, readAloud('trip.pack.done', words), button(PACK_WORDS.go, () => done([...taken]))),
      ].filter(Boolean));
      dialog.scrollTop = 0;
    });
    go.disabled = true;
    const cards = mixed(PACK).map((p) => {
      const b = el('button', { class: 'pack-item', 'aria-pressed': 'false', onclick: () => {
        if (taken.has(p.id)) taken.delete(p.id); else if (taken.size < PACK_SIZE) taken.add(p.id); else return;
        onPick();
        b.setAttribute('aria-pressed', String(taken.has(p.id)));
        b.classList.toggle('is-on', taken.has(p.id));
        go.disabled = taken.size < PACK_SIZE;
        go.textContent = taken.size < PACK_SIZE ? `Choose ${PACK_SIZE - taken.size} more` : 'Pack these';
      } }, pic(p), el('span', {}, p.name));
      return b;
    });
    return [
      el('h2', {}, PACK_WORDS.title),
      el('p', { 'data-audio-id': 'trip.pack.ask' }, PACK_WORDS.ask),
      el('div', { class: 'pack-items' }, ...cards),
      el('div', { class: 'row' }, readAloud('trip.pack.ask', `${PACK_WORDS.ask} ${PACK.map((p) => p.name).join(', ')}`), button('Not now', () => done(null), true), go),
    ];
  }, null);
}

// The stream on a map, with a ruler laid across it from bank to bank. wide: centimetres.
function streamMap({ wide, scale }) {
  const cm = 30;
  const x0 = 26;
  const right = x0 + wide * cm;
  const last = 9;
  const marks = Array.from({ length: last * 2 + 1 }, (_, i) => { const x = x0 + (i * cm) / 2; return `<path d="M${x} 92v${i % 2 ? 7 : 12}" stroke="#2b2230" stroke-width="1.500"/>${i % 2 ? '' : `<text x="${x}" y="117" text-anchor="middle" font-size="13" font-weight="700" fill="#2b2230">${i / 2}</text>`}`; }).join('');
  return `<svg viewBox="0 0 346 160" role="img" aria-label="A map of the stream, with a ruler in centimetres laid across it">
    <rect width="346" height="160" rx="10" fill="#a9c97a"/>
    <path d="M${x0} 0V160H${right}V0z" fill="#5aa9b0"/>
    <path d="M${x0} 0V160M${right} 0V160" stroke="#4a3a1e" stroke-width="2"/>
    <path d="M0 34h${x0}M${right} 34H346" stroke="#e3c78f" stroke-width="16"/>
    <path d="M${x0} 27H${right}M${x0} 41H${right}" stroke="#fffaf0" stroke-width="2.500" stroke-dasharray="6 5"/>
    <rect x="${x0 - 12}" y="91" width="${last * cm + 46}" height="34" rx="4" fill="#ffe08a" stroke="#2b2230" stroke-width="2"/>${marks}
    <text x="${x0 + last * cm + 20}" y="117" text-anchor="middle" font-size="12" font-weight="700" fill="#2b2230">cm</text>
    <rect x="8" y="132" width="330" height="22" rx="6" fill="#fffaf0"/><text x="173" y="148" text-anchor="middle" font-size="13" font-weight="800" fill="#2b2230">${scale}</text></svg>`;
}

// The rope question. Returns true, false, or null (left for later).
export async function askRope(q) {
  const picked = await box('dig-ask trip-rope', (done) => {
    const choices = mixed(q.answers);
    return [
      el('h2', {}, 'The bridge is broken!'),
      el('p', { class: 'dig-small' }, 'Measure the stream, then use the scale.'),
      el('div', { class: 'trip-stream', html: streamMap(q) }),
      el('p', { class: 'dig-question', 'data-audio-id': q.id }, q.ask),
      el('div', { class: 'dig-answers trip-choices' }, ...choices.map((a) => el('button', { class: 'btn dig-answer', onclick: () => done(a) }, a))),
      el('div', { class: 'row' }, readAloud(q.id, `${q.scale}. ${q.ask} ${choices.join(', ')}`), button('Not yet', () => done(null), true)),
    ];
  }, null);
  return picked === null ? null : picked === q.answers[0];
}

// A question at the mission. The right answer is shown straight away. again: the one after the note.
// onNotes: opens the child's notes, over the question (left out if they have none).
// Returns true, false, or null (left for later).
export async function askMission({ topic, turn, of, again, onNotes }) {
  const { ask, answers } = topic.asks[again ? 1 : 0];
  const id = `${topic.key}.q${again ? 2 : 1}`;
  const choices = mixed(answers);
  let answered = null; // kept even if the device's back button closes it
  await box('dig-ask dig-quiz', (done) => {
    const said = el('p', { class: 'dig-quiz-said', role: 'status' });
    const later = button('Not yet', () => done(), true);
    const next = button(again || turn === of ? 'OK' : 'Next', () => done());
    next.hidden = true;
    const notes = onNotes ? el('button', { class: 'trip-look', onclick: onNotes }, el('span', { html: NOTE_ICON }), 'Look in my notes') : null;
    const buttons = choices.map((a) => el('button', { class: 'btn dig-answer', onclick: () => {
      if (answered !== null) return;
      answered = a === answers[0];
      buttons.forEach((b, i) => { b.disabled = true; if (choices[i] === answers[0]) b.classList.add('is-right'); else if (choices[i] === a) b.classList.add('is-wrong'); });
      said.textContent = answered ? 'That is right!' : `The answer is: ${answers[0]}`;
      later.remove();
      if (notes) notes.disabled = true;
      next.hidden = false;
      next.focus();
    } }, a));
    return [
      el('h2', {}, again ? 'One more question' : `Question ${turn} of ${of}`),
      el('p', { class: 'dig-question', 'data-audio-id': id }, ask),
      notes,
      el('div', { class: 'dig-answers' }, ...buttons),
      said,
      el('div', { class: 'row' }, readAloud(id, `${ask} ${choices.join(', ')}`), later, next),
    ];
  });
  return answered;
}

const notePaper = (topic) => el('div', { class: 'dig-note-paper' }, el('p', { 'data-audio-id': `${topic.key}.note` }, topic.note));
// An explorer's note. words: what is said under it. next: the words on its button.
export function showExplorerNote({ topic, words, next, title = 'An explorer\'s note' }) {
  return box('dig-note', (done) => [
    el('h2', {}, title),
    notePaper(topic),
    el('p', { class: 'dig-small' }, words),
    el('div', { class: 'row' }, readAloud(`${topic.key}.note`, topic.note), button(next, () => done(true))),
  ], true);
}
// Every note picked up so far. none: what to say if there are none.
export function showNotes({ topics, title, none, back }) {
  return box('dig-note trip-notes', (done) => [
    el('h2', {}, title),
    ...(topics.length ? topics.map((t) => { const paper = notePaper(t); paper.append(...[readAloud(`${t.key}.note`, t.note)].filter(Boolean)); return paper; }) : [el('p', {}, none)]),
    el('div', { class: 'row' }, button(back, () => done(true))),
  ], true);
}
export const NOTE_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="2" width="16" height="20" rx="2" fill="#fff1cf" stroke="#1d1b2a" stroke-width="2"/><path d="M8 8h8M8 12h8M8 16h5" stroke="#7d5b3c" stroke-width="2"/></svg>';

// A wrong answer: what the right one was, and why.
export function showWhy({ title, why, next, lost = 'You lost a supply.' }) {
  return box('', (done) => [
    el('h2', {}, title),
    el('p', { class: 'dig-right-answer' }, why),
    el('p', {}, lost),
    el('div', { class: 'row' }, readAloud('trip.why', why), button(next, () => done(true))),
  ], true);
}

// The clue on the compass stone. names: whether every point is written on its compass, or north only.
export function showTrailClue({ clue, names }) {
  const letters = [['N', 50, 17], ['E', 86, 55], ['S', 50, 93], ['W', 14, 55]].slice(0, names ? 4 : 1);
  const rose = `<svg viewBox="0 0 100 100" role="img" aria-label="Compass"><circle cx="50" cy="50" r="47" fill="#fffaf0" stroke="#8a5a1e" stroke-width="5"/>
    <path d="M50 20l7 23 23 7-23 7-7 23-7-23-23-7 23-7z" fill="#c9973a" stroke="#2b2230" stroke-width="1.500"/><path d="M50 20l7 30H43z" fill="#e0523f" stroke="#2b2230" stroke-width="1.500"/>
    ${letters.map(([t, x, y]) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="14" font-weight="800" fill="#2b2230">${t}</text>`).join('')}</svg>`;
  return box('', (done) => [
    el('h2', {}, 'An old compass stone'),
    el('p', { class: 'dig-small' }, 'An explorer buried a rope near here. You can mend a bridge with it.'),
    el('div', { class: 'trip-rose', html: rose }),
    el('p', { class: 'dig-question', 'data-audio-id': clue.id }, clue.ask),
    el('p', { class: 'dig-small' }, 'Tap the right cross to dig there. A wrong one costs a supply.'),
    el('div', { class: 'row' }, readAloud(clue.id, clue.ask), button('OK', () => done(true))),
  ], true);
}
