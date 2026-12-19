// The end of a spelling round: every word, right or wrong. Used by the Spelling test and the Spelling lessons.
import { el } from '../../ui.js';
import { icon } from '../../icons.js';

// A word spelt right on the second try (lessons give a second try, and it counts as not right first time).
const secondTry = (r) => r.attempts > 1 && String(r.given || '').toLowerCase() === String(r.answer).toLowerCase();

// End of the spelling test: every word, right or wrong.
export function spellingReview(results) {
  const missed = results.filter((r) => !r.correct);
  return el('div', { class: 'card review-card' },
    el('h2', {}, missed.length ? 'Your words' : 'Every word right. Brilliant!'),
    el('ol', { class: 'review-list' }, ...results.map((r) => el('li', { class: r.correct ? 'review-ok' : 'review-wrong' },
      icon(r.correct ? 'check' : 'cross'),
      el('span', { class: 'review-q' }, r.answer),
      el('span', { class: 'review-a' }, r.correct ? '' : secondTry(r) ? 'right on the second try' : `you wrote ${r.given || 'nothing'}`)))));
}
