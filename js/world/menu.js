// The school Menu (bottom left button): the daily streak flame, minutes left today (with a time limit), room sounds, Settings and Switch profile.
// Replaces the old Home screen (retired in Part F, 19 Dec 2026).
import { el, openPopup } from '../ui.js';
import { icon } from '../icons.js';
import { cachedStars, getStarBalance } from '../data/rewards.js';
import { daysThisWeek, weekStart } from '../data/badge-check.js';
import { localDay } from '../data/progress.js';
import { playStatus } from '../data/usage.js';
import { currentStreak } from '../data/daily.js';

// Daily streak flame: the streak (days in a row) and one dot per day this week (Monday to Sunday).
export function weekFlame(child) {
  const today = localDay();
  const monday = weekStart(today);
  const [y, m, d] = monday.split('-').map(Number);
  const weekDays = Array.from({ length: 7 }, (_, i) => localDay(new Date(y, m - 1, d + i)));
  const dots = weekDays.map((day) => el('span', { class: `week-dot${day === today ? ' week-today' : ''}` }));
  const text = el('span', { class: 'week-text' }, 'Daily streak');
  const chip = el('div', { class: 'week-chip', role: 'img', 'aria-label': 'Daily streak: days learnt this week' },
    icon('flame'), el('span', { class: 'week-dots' }, ...dots), text);
  daysThisWeek(child, today).then((list) => {
    const set = new Set(list);
    weekDays.forEach((day, i) => dots[i].classList.toggle('week-on', set.has(day)));
  }).catch(() => {});
  // The number is the true daily streak (days in a row), the dots show this week.
  currentStreak(child.id).then((run) => {
    if (!run) return;
    text.textContent = run.length ? `Daily streak: ${run.length}` : 'Daily streak';
    chip.classList.toggle('week-lit', run.length > 0);
    // A shield held (one missed day forgiven) shows beside the flame.
    if (run.shield && !chip.querySelector('.week-shield')) chip.insertBefore(el('span', { class: 'week-shield', title: 'Streak shield' }, icon('shield')), chip.children[1]);
    chip.setAttribute('aria-label', `Daily streak: ${run.length} ${run.length === 1 ? 'day' : 'days'} in a row${run.shield ? ', shield ready' : ''}`);
  });
  return chip;
}

// A star count that fills in from the device first, then from the database.
export function starCount(child) {
  const span = el('span', {}, String(cachedStars(child.id)));
  getStarBalance(child.id).then((b) => { span.textContent = String(b); }).catch(() => {});
  return span;
}

// soundOn(), onSound(): read and flip the room sounds setting.
// onTour, onSettings, onSwitch: what the buttons do (the menu closes first). The map has its own
// button since 22 Dec 2026.
export function openWorldMenu({ child, soundOn, onSound, onTour, onSettings, onSwitch }) {
  let done = false;
  const close = () => {
    if (done) return;
    done = true;
    forget();
    overlay.remove();
  };
  const forget = openPopup(close);
  const after = (fn) => () => { close(); fn(); };

  const timeLeft = el('p', { class: 'time-left wm-time' });
  if (child.daily_limit_minutes) {
    playStatus(child).then((s) => {
      if (s.limited && !s.timeUp) timeLeft.replaceChildren(icon('clock'), `${s.minutesLeft} ${s.minutesLeft === 1 ? 'minute' : 'minutes'} left today`);
    }).catch(() => {});
  }

  const soundBtn = el('button', { class: 'wm-row', role: 'switch', onclick: () => { onSound(); showSound(); } });
  function showSound() {
    const on = soundOn();
    soundBtn.setAttribute('aria-checked', String(on));
    soundBtn.replaceChildren(icon('speaker'), el('span', {}, 'Room sounds'), el('span', { class: `wm-toggle${on ? ' is-on' : ''}` }, on ? 'On' : 'Off'));
  }
  showSound();

  const panel = el('div', { class: 'wm-panel' },
    el('div', { class: 'wm-head' },
      el('h2', {}, 'Menu'),
      el('button', { class: 'world-btn', onclick: close }, 'Close')),
    el('div', { class: 'wm-stats' }, weekFlame(child)),
    timeLeft,
    soundBtn,
    el('button', { class: 'wm-row', onclick: after(onTour) }, icon('rocket'), el('span', {}, 'Watch the tour')),
    el('button', { class: 'wm-row', onclick: after(onSettings) }, icon('settings'), el('span', {}, 'Settings'), el('span', { class: 'wm-note' }, 'Grown-ups')),
    el('button', { class: 'wm-row', onclick: after(onSwitch) }, icon('users'), el('span', {}, 'Switch profile')),
  );
  const overlay = el('div', { class: 'wm-overlay', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Menu', onclick: (e) => { if (e.target === overlay) close(); } }, panel);
  document.body.append(overlay);
  return close;
}
