// Badges page: earned badges in colour, locked badges greyed with how to earn them.
import { el, show, screen, message } from '../ui.js';
import { icon } from '../icons.js';
import { applyTheme } from '../themes.js';
import { BADGES, BADGE_SECTIONS } from '../data/badges.js';
import { getEarnedBadges } from '../data/rewards.js';
import { badgeMedal, showNewBadges } from './badge-popup.js';
import { checkBadges } from '../data/badge-check.js';

const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

export async function showBadges(child, { onBack, checked = false }) {
  applyTheme(child.theme);
  const body = el('div', { class: 'badges-body' }, el('p', { class: 'centre-text bar-note' }, 'Loading'));
  show(screen({ title: 'Badges', onBack }, body));

  // Catch up: award anything already earned (for example from activities done before an update).
  let problem = null;
  if (!checked) {
    try {
      const fresh = await checkBadges(child, { report: true });
      if (fresh.length) {
        await showNewBadges(fresh);
        showBadges(child, { onBack, checked: true });
        return;
      }
    } catch (e) {
      problem = `Could not check for new badges (${e.code || e.message || 'unknown error'}).`;
    }
  }

  let earned;
  try {
    earned = await getEarnedBadges(child.id);
  } catch {
    body.replaceChildren(message('Could not load badges. Check the internet connection.'));
    return;
  }

  const count = BADGES.filter((b) => earned.has(b.id)).length;
  body.replaceChildren(
    el('p', { class: 'centre-text bar-note' }, `${count} of ${BADGES.length} badges earned`),
    ...(problem ? [message(problem)] : []),
    ...BADGE_SECTIONS.map((section) => {
      const badges = BADGES.filter((b) => b.section === section.key);
      if (!badges.length) return null;
      return el('div', { class: 'card' },
        el('h2', {}, section.name),
        el('div', { class: 'badge-grid' }, ...badges.map((b) => badgeTile(b, earned.get(b.id)))));
    }).filter(Boolean),
  );
}

function badgeTile(badge, earnedAt) {
  const got = Boolean(earnedAt);
  const medal = badgeMedal(badge);
  if (!got) medal.append(el('span', { class: 'badge-lock' }, icon('lock')));
  return el('div', { class: `badge-tile badge-${badge.section}${got ? '' : ' badge-locked'}` },
    medal,
    el('span', { class: 'badge-name' }, badge.name),
    el('span', { class: 'badge-how' }, got ? `Earned ${dateFormat.format(new Date(earnedAt))}` : badge.how));
}
