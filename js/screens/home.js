// Home screen: goshawk with a greeting, three subject squares, switch profile and settings.
import { el, show, backTo } from '../ui.js';
import { icon } from '../icons.js';
import { applyTheme } from '../themes.js';
import { SUBJECTS } from '../subjects.js';
import { renderAvatar } from '../avatar.js';
import { HOME_MESSAGES, HOME_MESSAGE_SECONDS } from '../data/home-messages.js';
import { cachedStars, getStarBalance } from '../data/rewards.js';
import { daysThisWeek, weekStart } from '../data/badge-check.js';
import { localDay } from '../data/progress.js';
import { playStatus } from '../data/usage.js';

let timer = null;

export function stopHomeMessages() {
  if (timer) clearInterval(timer);
  timer = null;
}

export function showHome(child, { onSubject, onSwitch, onSettings, onAvatar, onBadges, onWorld }) {
  stopHomeMessages();
  applyTheme(child.theme);

  // Start on a random message, then move through them in order.
  let index = Math.floor(Math.random() * HOME_MESSAGES.length);
  const line = el('p', { class: 'bubble-msg', 'data-audio-id': HOME_MESSAGES[index].id }, HOME_MESSAGES[index].text);

  const leave = (fn) => () => { stopHomeMessages(); fn(); };

  const starCount = el('span', {}, String(cachedStars(child.id)));
  getStarBalance(child.id).then((b) => { starCount.textContent = String(b); }).catch(() => {});

  // Gentle weekly flame: one dot per day this week (Monday to Sunday), lit on days with learning.
  const today = localDay();
  const monday = weekStart(today);
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const [y, m, d] = monday.split('-').map(Number);
    return localDay(new Date(y, m - 1, d + i));
  });
  const dots = weekDays.map((d) => el('span', { class: `week-dot${d === today ? ' week-today' : ''}` }));
  const weekText = el('span', { class: 'week-text' }, 'This week');
  const flame = el('div', { class: 'week-chip', role: 'img', 'aria-label': 'Days learnt this week' },
    icon('flame'), el('span', { class: 'week-dots' }, ...dots), weekText);
  daysThisWeek(child, today).then((list) => {
    const set = new Set(list);
    weekDays.forEach((d, i) => dots[i].classList.toggle('week-on', set.has(d)));
    const count = weekDays.filter((d) => set.has(d)).length;
    weekText.textContent = count ? `${count} of 7 days` : 'This week';
    flame.classList.toggle('week-lit', count > 0);
    flame.setAttribute('aria-label', `Learnt on ${count} of 7 days this week`);
  });

  // With a daily time limit, a small note of the minutes left today.
  const timeLeft = el('p', { class: 'time-left' });
  if (child.daily_limit_minutes) {
    playStatus(child).then((s) => {
      if (s.limited && !s.timeUp) timeLeft.replaceChildren(icon('clock'), `${s.minutesLeft} ${s.minutesLeft === 1 ? 'minute' : 'minutes'} left today`);
    }).catch(() => {});
  }

  show(backTo(el('div', { class: 'screen home' },
    el('div', { class: 'home-top' },
      flame,
      el('button', { class: 'star-chip', 'aria-label': 'Your stars. Spend them in Dress up', onclick: leave(onAvatar) }, icon('star'), starCount)),
    el('section', { class: 'home-hero' },
      // Tap the goshawk to dress it up.
      el('button', { class: 'home-goshawk', 'aria-label': 'Dress up your goshawk', onclick: leave(onAvatar) },
        renderAvatar(child.avatar)),
      el('div', { class: 'bubble', 'aria-live': 'polite' },
        el('p', { class: 'bubble-name' }, `Hi, ${child.nickname}!`),
        line,
        timeLeft),
    ),
    el('main', { class: 'subject-grid' },
      ...SUBJECTS.map((s) => el('button', {
        class: `subject-tile subject-${s.key}`, onclick: leave(() => onSubject(s)),
      }, icon(s.icon), el('span', { class: 'subject-name' }, s.name))),
    ),
    // Test entry to the walkable school (World Phase 1). Will become the main way in later.
    onWorld ? el('button', { class: 'pill-btn world-entry', onclick: leave(onWorld) }, icon('compass'), 'Explore the school') : null,
    el('footer', { class: 'home-footer' },
      el('button', { class: 'pill-btn', onclick: leave(onSwitch) }, icon('users'), 'Switch profile'),
      el('div', { class: 'footer-right' },
        el('button', { class: 'pill-btn', onclick: leave(onBadges) }, icon('medal'), 'Badges'),
        el('button', { class: 'icon-btn', 'aria-label': 'Settings', onclick: leave(onSettings) }, icon('settings'))),
    ),
  ), leave(onSwitch)));

  timer = setInterval(() => {
    index = (index + 1) % HOME_MESSAGES.length;
    line.classList.add('fade');
    setTimeout(() => {
      line.textContent = HOME_MESSAGES[index].text;
      line.dataset.audioId = HOME_MESSAGES[index].id;
      line.classList.remove('fade');
    }, 300);
  }, HOME_MESSAGE_SECONDS * 1000);
}
