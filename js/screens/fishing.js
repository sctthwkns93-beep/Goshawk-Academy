// The fishing game: a plaza mini game on the atrium pond (see app/fishing-game-brief.md).
// Step 3: stub screen only. It proves the spot, the Interact button, the time limit and
// quiet hours check, and the Back button. The game itself comes next.
import { el, show, screen } from '../ui.js';
import { guarded } from './maths/games/kit.js';

// Checks the daily time limit and quiet hours first, then shows the game.
// onExit: back to the school, standing by the pond.
export const playFishing = guarded(function play(child, { onExit }) {
  show(screen({ title: 'Fishing', onBack: onExit },
    el('div', { class: 'card centre-text' },
      el('h2', {}, 'The pond is being set up'),
      el('p', {}, 'The fishing game is on its way.'),
      el('div', { class: 'row' }, el('button', { class: 'btn', onclick: onExit }, 'Back to the school')))));
});
