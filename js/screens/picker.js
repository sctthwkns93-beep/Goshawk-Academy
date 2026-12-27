// Launch screen: the school crest and a Play button over the front doors. Play asks "Who's playing?"
// (a button for each child, plus Back); tapping a child starts the flight into the school. With only
// one child, Play goes straight in. The Parents button opens the parent area.
// Behind it, the school outside with children walking about (startBackdrop in intro.js).
import { isTester } from '../data/rewards.js';
import { el, show, message, openPopup } from '../ui.js';
import { getChildren, verifyPin } from '../data/family.js';
import { pinPad } from './pin.js';
import { applyTheme } from '../themes.js';
import { DEFAULT_THEME } from '../config.js';
import { icon } from '../icons.js';
import { bootDone } from '../boot.js';
import { RELEASE } from '../release.js';
import { renderCharacter } from '../avatar.js';
import { loadIntro, startBackdrop } from './intro.js';
import { onNewVersion, update } from '../data/updates.js';

// onPlay(child) runs when a child is chosen. onParent opens the parent area (PIN first).
export async function showPicker({ onPlay, onParent }) {
  applyTheme(DEFAULT_THEME);
  let forget = null; // closes "Who's playing?" with the device back button
  const parents = () => { if (forget) { forget(); forget = null; } onParent(); };
  const sky = el('canvas', { class: 'launch-sky', 'aria-hidden': 'true' });
  const pick = el('main', { class: 'launch-pick' });
  show(el('div', { class: 'launch' }, sky,
    el('header', { class: 'launch-brand' },
      el('img', { class: 'launch-crest', src: 'img/brand/crest.png', width: '128', height: '144', alt: '', draggable: 'false' }),
      el('h1', { class: 'launch-title' }, 'Goshawk Academy')),
    pick,
    el('p', { class: 'launch-release' }, `v${RELEASE.replace(/^(\d+\.\d+)\.0+$/, '$1')}`),
    el('button', { class: 'launch-parents', 'aria-label': 'Parent area', onclick: parents }, icon('settings'), el('span', {}, 'Parents')),
  ));

  // "New version ready" shows only here, so it never interrupts a lesson or a game. It is a large
  // pop-up over the whole launch screen so it cannot be missed (Scott, 26 Dec 2026).
  const button = el('button', { class: 'launch-update-btn', onclick: () => {
    button.disabled = true;
    button.textContent = 'Updating...';
    update();
  } }, 'Update now');
  const banner = el('div', { class: 'launch-update', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'New version ready' },
    el('div', { class: 'launch-update-card' },
      el('p', { class: 'launch-update-title' }, 'New version ready!'),
      el('p', { class: 'launch-update-text' }, 'Tap the button to get the latest Goshawk Academy.'),
      button));
  const stop = onNewVersion(() => {
    if (!sky.isConnected) { stop(); return; }
    sky.parentElement.append(banner);
  });

  // No internet on the launch screen: wait on the "no internet" screen. Mid-lesson nothing changes.
  const waitForInternet = () => {
    if (!sky.isConnected) { window.removeEventListener('offline', waitForInternet); return false; }
    if (navigator.onLine || !navigator.serviceWorker?.controller) return false;
    location.replace('offline.html');
    return true;
  };
  window.addEventListener('offline', waitForInternet);

  loadIntro().catch(() => {});
  // The loading screen stays until the school has been drawn (or six seconds, if the pictures are slow).
  Promise.race([startBackdrop(sky), new Promise((ok) => { setTimeout(ok, 6000); })]).then(() => setTimeout(bootDone, 100));
  let loading = getChildren();
  loading.catch(() => {});

  // The tester profile has unlimited stars, so it needs the parent PIN (Scott, 26 Dec 2026).
  function confirmTester(go) {
    let closeBack = () => {};
    const close = () => { closeBack(); overlay.remove(); };
    const overlay = el('div', { class: 'overlay', role: 'alertdialog', 'aria-modal': 'true', 'aria-label': 'Tester profile' },
      el('div', { class: 'dialog centre-text tester-ask' },
        el('h2', {}, 'Are you sure?'),
        el('p', {}, 'Tester is not to be used by students.'),
        pinPad({
          prompt: 'Enter the parent PIN to continue',
          onComplete: async (pin) => {
            const result = await verifyPin(pin);
            if (!overlay.isConnected) return; // closed while the PIN was being checked
            if (result === 'ok') { close(); go(); return; }
            if (result === 'locked') return 'Too many tries. Please wait 5 minutes.';
            if (result === 'no_pin') return 'Set a parent PIN in Parents first.';
            return 'That PIN is not right. Please try again.';
          },
        }),
        el('button', { class: 'btn', onclick: close }, 'Go back')));
    closeBack = openPopup(() => overlay.remove());
    document.body.append(overlay);
  }

  const start = (child, sure = false) => {
    if (!sure && isTester(child.id)) { confirmTester(() => start(child, true)); return; }
    for (const b of pick.querySelectorAll('button')) b.disabled = true;
    if (forget) { forget(); forget = null; }
    onPlay(child);
  };

  function showPlay() {
    if (forget) { forget(); forget = null; }
    pick.classList.remove('who');
    pick.replaceChildren(el('button', {
      class: 'launch-play-btn', 'aria-label': 'Play', onclick: (event) => choose(event.currentTarget),
    }, el('span', { class: 'launch-play-icon', 'aria-hidden': 'true' }), 'Play'));
  }

  async function choose(button) {
    if (waitForInternet()) return;
    button.disabled = true;
    let children;
    try {
      children = await loading;
    } catch {
      pick.replaceChildren(el('div', { class: 'card picker-empty' },
        message('Could not load profiles. Check the internet connection.'),
        el('button', { class: 'btn', onclick: (event) => {
          loading = getChildren();
          loading.catch(() => {});
          choose(event.currentTarget);
        } }, 'Try again')));
      return;
    }
    if (!children.length) {
      pick.replaceChildren(el('div', { class: 'card picker-empty' },
        el('p', {}, 'No children yet. A parent can add them in the parent area.'),
        el('button', { class: 'btn', onclick: onParent }, 'Open parent area')));
      return;
    }
    if (children.length === 1) { button.disabled = false; start(children[0]); return; }
    const row = el('div', { class: `launch-children${children.length > 3 ? ' many' : ''}` },
      ...children.map((child) => el('button', {
        class: 'launch-child', 'aria-label': `Play as ${child.nickname}`, onclick: () => start(child),
      }, renderCharacter(child.avatar), el('span', { class: 'launch-name' }, child.nickname))));
    pick.classList.add('who');
    pick.replaceChildren(
      el('p', { class: 'launch-who' }, "Who's playing?"),
      row,
      el('button', { class: 'launch-back', onclick: showPlay }, 'Back'));
    // The device back button closes the choice too.
    forget = openPopup(showPlay);
  }

  showPlay();
}
