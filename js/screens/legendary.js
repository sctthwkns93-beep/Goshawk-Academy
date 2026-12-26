// The biggest moment in the game: winning the golden goshawk with a 100 day streak (Scott, 26 Dec
// 2026, app/streak-prizes.md). The room goes dark, the statue rises into turning rays of gold light
// with confetti and a tune, and it waits for the child to tap. Used nowhere else, so it stays special.
import { el, openPopup } from '../ui.js';
import { PROPS } from '../world/sprites.js';
import { playTada, playPartyTune } from '../engine/sounds.js';

const COLOURS = ['#ffd65a', '#fff6c9', '#f0622e', '#2ec4b6', '#5ab4e0', '#c38bff'];

// images: from loadImages(). Resolves when the child closes it.
export function showLegendary(images) {
  return new Promise((resolve) => {
    const d = PROPS.goshawk_statue;
    const statue = el('canvas', { class: 'lg-statue', width: d.sw, height: d.sh, role: 'img', 'aria-label': 'A golden goshawk statue wearing a crown' });
    statue.getContext('2d').drawImage(images[d.sheet], d.sx, d.sy, d.sw, d.sh, 0, 0, d.sw, d.sh);
    let done = false;
    const close = () => { if (done) return; done = true; forget(); overlay.remove(); resolve(); };
    const forget = openPopup(close);
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pieces = calm ? [] : Array.from({ length: 60 }, (_, i) => el('i', { class: 'lg-bit', 'aria-hidden': 'true',
      style: `left:${(i * 37) % 100}%;background:${COLOURS[i % COLOURS.length]};animation-delay:${(0.9 + ((i * 7) % 30) / 10).toFixed(1)}s;animation-duration:${(2.6 + ((i * 11) % 16) / 10).toFixed(1)}s` }));
    const button = el('button', { class: 'btn lg-go', onclick: close }, 'Amazing!');
    const overlay = el('div', { class: 'overlay lg', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Legendary prize' },
      ...pieces,
      el('div', { class: 'lg-box' },
        el('div', { class: 'lg-title' }, 'Legendary!'),
        el('div', { class: 'lg-stage' }, el('div', { class: 'lg-rays', 'aria-hidden': 'true' }), statue),
        el('p', { class: 'lg-text' }, '100 days of learning in a row! The golden goshawk is yours, the rarest prize in the whole academy.'),
        button));
    document.body.append(overlay);
    button.focus({ preventScroll: true });
    playTada();
    setTimeout(() => { if (!done) playPartyTune(); }, 700);
  });
}
