// Answer controls for each question type. Each returns { node, lock(), unlock(), markWrong(value), destroy() }.
// onAnswer(value) is called when the child gives an answer.
import { el } from '../ui.js';
import { icon } from '../icons.js';

export function makeInput(question, onAnswer) {
  if (question.type === 'number') return numberPad(question, onAnswer);
  if (question.type === 'spell') return spellingKeyboard(onAnswer);
  if (question.type === 'tapword' || question.type === 'tapgap') return tapSentence(question, onAnswer);
  if (question.type === 'truefalse') return buttons([['True', true], ['False', false]], onAnswer, 'tf');
  return buttons(question.choices.map((c) => [c, c]), onAnswer, 'choice');
}

function buttons(options, onAnswer, kind) {
  let locked = false;
  const list = options.map(([label, value]) => {
    const b = el('button', { class: `answer-btn answer-${kind}`, onclick: () => { if (!locked) onAnswer(value); } },
      kind === 'tf' ? icon(value ? 'check' : 'cross') : null, el('span', {}, label));
    b.answerValue = value;
    return b;
  });
  return {
    // Long choices (whole sentences) go in one column so punctuation is easy to read.
    // Wordy ones (a word of 10 letters or more, such as "metamorphosis") are marked so a
    // learning surface can use a smaller font on phones.
    node: el('div', { class: `answer-grid answer-grid-${kind}${options.some(([l]) => String(l).length > 18) ? ' answer-grid-long' : ''}${options.some(([l]) => String(l).split(' ').some((w) => w.length >= 10)) ? ' answer-grid-wordy' : ''}` }, ...list),
    lock() { locked = true; },
    unlock() { locked = false; },
    // Grey out a wrong choice so the second try is from what is left.
    markWrong(value) { list.forEach((b) => { if (b.answerValue === value) { b.disabled = true; b.classList.add('answer-wrong'); } }); },
    destroy() {},
  };
}

const MAX_DIGITS = 8;

function numberPad(question, onAnswer) {
  let value = '';
  let locked = false;
  const display = el('div', { class: 'pad-display', 'aria-live': 'polite' }, '');
  const check = el('button', { class: 'btn pad-check', onclick: submit }, 'Check');

  function draw() {
    display.textContent = value || '?';
    display.classList.toggle('pad-empty', !value);
  }
  function press(key) {
    if (locked) return;
    if (key === 'del') value = value.slice(0, -1);
    else if (key === '-') value = value.startsWith('-') ? value.slice(1) : `-${value}`;
    else if (key === '.') { if (!value.includes('.') && value.replace('-', '').length < MAX_DIGITS) value += value === '' || value === '-' ? '0.' : '.'; }
    else if (value.replace(/[-.]/g, '').length < MAX_DIGITS) value = value === '0' ? key : value === '-0' ? `-${key}` : value + key;
    draw();
  }
  function submit() {
    if (locked || value === '' || value === '-' || value.endsWith('.')) return;
    onAnswer(value);
  }

  // Laptop keyboards can type too.
  function onKey(e) {
    if (/^[0-9]$/.test(e.key)) press(e.key);
    else if (e.key === 'Backspace') press('del');
    else if (e.key === '.' && question.decimals) press('.');
    else if (e.key === '-' && question.negative) press('-');
    else if (e.key === 'Enter') submit();
    else return;
    e.preventDefault();
  }
  document.addEventListener('keydown', onKey);

  const key = (label, k, extra = '') => el('button', { class: `pad-key ${extra}`, 'aria-label': k === 'del' ? 'Delete' : label, onclick: () => press(k) }, label);
  const bottomLeft = question.decimals ? key('.', '.') : question.negative ? key('-', '-') : el('span');
  const keys = el('div', { class: 'pad-keys' },
    ...['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((n) => key(n, n)),
    bottomLeft, key('0', '0'), el('button', { class: 'pad-key pad-del', 'aria-label': 'Delete', onclick: () => press('del') }, icon('backspace')));
  // If both decimals and negative are needed, add the minus key above the pad.
  const extraRow = question.decimals && question.negative ? el('div', { class: 'pad-extra' }, key('- (minus)', '-', 'pad-minus')) : null;

  draw();
  return {
    node: el('div', { class: 'pad' }, display, extraRow, keys, check),
    lock() { locked = true; check.disabled = true; },
    unlock() { locked = false; check.disabled = false; value = ''; draw(); },
    // What is typed so far (used when time runs out in the times tables check).
    current() { return value === '' || value === '-' || value.endsWith('.') ? null : value; },
    markWrong() {},
    destroy() { document.removeEventListener('keydown', onKey); },
  };
}

// On-screen QWERTY keyboard for spelling. The device keyboard is not used, so there is no autocorrect.
const KEY_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
const MAX_LETTERS = 20;

function spellingKeyboard(onAnswer) {
  let value = '';
  let locked = false;
  const display = el('div', { class: 'pad-display spell-display', 'aria-live': 'polite' }, '');
  const check = el('button', { class: 'btn pad-check', onclick: submit }, 'Check');

  function draw() {
    display.textContent = value || '?';
    display.classList.toggle('pad-empty', !value);
  }
  function press(key) {
    if (locked) return;
    if (key === 'del') value = value.slice(0, -1);
    else if (value.length < MAX_LETTERS) value += key;
    draw();
  }
  function submit() {
    if (locked || !value) return;
    onAnswer(value);
  }
  // Laptop keyboards can type too.
  function onKey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^[a-z]$/i.test(e.key)) press(e.key.toLowerCase());
    else if (e.key === 'Backspace') press('del');
    else if (e.key === 'Enter') submit();
    else return;
    e.preventDefault();
  }
  document.addEventListener('keydown', onKey);

  const key = (letter) => el('button', { class: 'pad-key spell-key', onclick: () => press(letter) }, letter);
  const rows = KEY_ROWS.map((letters, i) => el('div', { class: 'spell-row' },
    ...[...letters].map(key),
    i === 2 ? el('button', { class: 'pad-key spell-key spell-del', 'aria-label': 'Delete', onclick: () => press('del') }, icon('backspace')) : null));

  draw();
  return {
    node: el('div', { class: 'spell-pad' }, display, el('div', { class: 'spell-keys' }, ...rows), check),
    lock() { locked = true; check.disabled = true; },
    unlock() { locked = false; check.disabled = false; value = ''; draw(); },
    current() { return value || null; },
    markWrong() {},
    destroy() { document.removeEventListener('keydown', onKey); },
  };
}

// Tap a word in a sentence ('tapword'), or tap the gap after a word where a mark belongs ('tapgap').
// The answer given is the number of the word, counting from 0.
function tapSentence(question, onAnswer) {
  let locked = false;
  const gaps = question.type === 'tapgap';
  const buttons = [];
  const make = (i, cls, label) => {
    const b = el('button', { class: cls, 'aria-label': label, onclick: () => { if (!locked) onAnswer(i); } },
      gaps ? null : el('span', {}, label));
    b.answerValue = i;
    buttons.push(b);
    return b;
  };
  const parts = [];
  question.words.forEach((w, i) => {
    if (gaps) {
      parts.push(el('span', { class: 'tap-text' }, w));
      parts.push(make(i, 'tap-gap', `After ${w}`));
    } else {
      parts.push(make(i, 'tap-word', w));
    }
  });
  return {
    node: el('div', { class: `tap-sentence${gaps ? ' tap-sentence-gaps' : ''}` }, ...parts),
    lock() { locked = true; },
    unlock() { locked = false; },
    // Grey out a wrong tap so the second try is from what is left.
    markWrong(value) { buttons.forEach((b) => { if (b.answerValue === value) { b.disabled = true; b.classList.add('tap-wrong'); } }); },
    destroy() {},
  };
}
