// Daily time limit and quiet hours screens, and the check made when Play is tapped and before every
// activity or game starts. A child is never stopped mid-question: an activity already running
// finishes, then the end screen leads here.
import { el, show, backTo, setBackAction } from '../ui.js';
import { icon } from '../icons.js';
import { applyTheme } from '../themes.js';
import { renderCharacter } from '../avatar.js';
import { playStatus, addExtraMinutes, timeText } from '../data/usage.js';
import { showEnterPin } from './pin.js';
import { watchTime } from './time-warning.js';

export const EXTRA_MINUTES = 15;
const TIMES_UP = { id: 'limits.times_up', text: "Time's up for today!" };
const REST = { id: 'limits.rest', text: 'Time to rest' };

// Set by js/app.js: how to get back to the profile picker.
let toPicker = () => {};
export function setLimitActions({ onSwitch }) { toPicker = onSwitch; }

function lockScreen(child, { title, lines, buttons, onBack }) {
  applyTheme(child.theme);
  show(backTo(el('div', { class: 'screen activity-end limit-screen' },
    el('main', { class: 'screen-body end-body' },
      renderCharacter(child.avatar, { className: 'end-character' }),
      el('div', { class: 'card centre-text end-card' },
        el('h2', { class: 'end-title', 'data-audio-id': title.id }, title.text),
        ...lines.map((t) => el('p', { class: 'end-score' }, t)),
        el('div', { class: 'row limit-buttons' }, ...buttons)))), onBack));
}

export function showTimesUp(child, { onBack, retry }) {
  const again = () => showTimesUp(child, { onBack, retry });
  lockScreen(child, {
    title: TIMES_UP,
    lines: [`Great learning today, ${child.nickname}. See you tomorrow!`],
    onBack,
    buttons: [
      el('button', { class: 'btn btn-ghost', onclick: toPicker }, icon('users'), el('span', {}, 'Switch profile')),
      el('button', {
        class: 'btn',
        onclick: () => showEnterPin({
          onSuccess: () => { addExtraMinutes(child.id, EXTRA_MINUTES); retry(); },
          onBack: again,
        }),
      }, icon('lock'), el('span', {}, `+${EXTRA_MINUTES} minutes (parent)`)),
    ],
  });
}

export function showRest(child, { onBack, until }) {
  lockScreen(child, {
    title: REST,
    lines: [`Sleep well, ${child.nickname}. See you at ${timeText(until)}!`],
    onBack,
    buttons: [el('button', { class: 'btn', onclick: toPicker }, icon('users'), el('span', {}, 'Switch profile'))],
  });
}

// Runs start() if the child can play now; otherwise shows the right screen.
// onBack: where the device back button goes from that screen.
// The check can take a moment, and children tap twice: only the latest tap starts anything.
let latest = 0;
export async function guardPlay(child, start, { onBack }) {
  latest += 1;
  const mine = latest;
  let status;
  try { status = await playStatus(child); } catch { status = { quiet: false, timeUp: false }; }
  if (mine !== latest) return;
  if (status.quiet) { showRest(child, { onBack, until: status.until }); return; }
  if (status.timeUp) { showTimesUp(child, { onBack, retry: () => guardPlay(child, start, { onBack }) }); return; }
  start();
  watchTime(child, status);
}

// End screens: once saving is done, if time is up (or quiet hours have started), swap
// Finish and Play again for a note and one button that leads to the right screen.
export async function checkAfterPlay(child, { saving, row, endNode, onExit }) {
  try { await saving; } catch { /* kept for later: still counted on this device */ }
  let status;
  try { status = await playStatus(child); } catch { return; }
  if (!status.quiet && !status.timeUp) return;
  if (!document.body.contains(endNode)) return;
  const next = status.quiet
    ? () => showRest(child, { onBack: onExit, until: status.until })
    : () => showTimesUp(child, { onBack: onExit, retry: onExit });
  row.replaceChildren(el('button', { class: 'btn', onclick: next }, 'OK'));
  row.before(el('p', { class: 'limit-note' }, status.quiet ? 'It is time to rest now.' : "That's your learning time for today."));
  setBackAction(next);
}
