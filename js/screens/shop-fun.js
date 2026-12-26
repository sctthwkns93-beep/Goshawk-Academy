// The fun of buying, shared by the Wardrobe and the dorm shop: stars flying from the star counter
// into what was bought while the counter ticks down, and a burst of sparkles. When the device asks
// for less motion only the counter moves.
import { el } from '../ui.js';
import { icon } from '../icons.js';
import { playCoins } from '../engine/sounds.js';

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// How long the stars take to land, so the next thing can wait for them.
export const starsLand = () => (still() ? 0 : 800);

// chip: the star counter (its last child holds the number). target: the tile that was bought.
export function flyStars(chip, target, from, to) {
  playCoins();
  const steps = 12;
  for (let i = 1; i <= steps; i++) setTimeout(() => { chip.lastChild.textContent = String(Math.round(from + ((to - from) * i) / steps)); }, i * 50);
  if (still() || !target) return;
  const a = chip.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  for (let i = 0; i < 7; i++) {
    const s = el('span', { class: 'wd-fly' }, icon('star'));
    s.style.left = `${a.left + a.width / 2 - 12}px`;
    s.style.top = `${a.top + a.height / 2 - 12}px`;
    document.body.append(s);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2);
    const dy = b.top + b.height / 2 - (a.top + a.height / 2);
    const bend = (i - 3) * 18;
    s.animate([
      { transform: 'translate(0, 0) scale(1)', opacity: 1 },
      { transform: `translate(${dx / 2 + bend}px, ${dy / 2 - 60}px) scale(1.3)`, opacity: 1 },
      { transform: `translate(${dx}px, ${dy}px) scale(0.5)`, opacity: 0.2 },
    ], { duration: 650, delay: i * 60, easing: 'ease-in', fill: 'forwards' }).onfinish = () => s.remove();
  }
}

// Sparkles bursting out of a box (the mirror, or the window into the dorm).
export function sparkleBurst(box) {
  if (still()) return;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const s = el('span', { class: 'wd-burst', style: `--dx:${Math.round(Math.cos(a) * 120)}px;--dy:${Math.round(Math.sin(a) * 140)}px;animation-delay:${(i % 3) * 40}ms` }, i % 2 ? '✦' : '★');
    box.append(s);
    setTimeout(() => s.remove(), 1000);
  }
}
