// "Skip?" confirmation for the tour replay, so one accidental tap does not end it (Scott, 26 Dec 2026).
import { el } from '../ui.js';

const SETTLE_MS = 400; // a quick second tap is ignored

// Asks inside box. Returns a function that closes it as "Keep watching".
export function askSkip(box, question, { onSkip, onKeep }) {
  const opened = Date.now();
  const answer = (skip) => {
    if (!ask.isConnected) return;
    ask.remove();
    (skip ? onSkip : onKeep)();
  };
  const button = (label, skip, extra) => el('button', {
    class: `btn ${extra}`, type: 'button', onclick: () => { if (Date.now() - opened >= SETTLE_MS) answer(skip); },
  }, label);
  const keep = button('Keep watching', false, 'skip-ask-keep');
  const ask = el('div', { class: 'skip-ask', role: 'alertdialog', 'aria-label': question },
    el('div', { class: 'skip-ask-card' },
      el('p', {}, question),
      keep, button('Skip', true, 'skip-ask-skip')));
  // Taps and keys stay here, so the animation underneath does not see them.
  for (const type of ['pointerdown', 'click', 'keydown']) ask.addEventListener(type, (e) => e.stopPropagation());
  box.append(ask);
  keep.focus({ preventScroll: true });
  return () => answer(false);
}
