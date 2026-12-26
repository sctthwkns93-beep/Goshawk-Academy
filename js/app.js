// Decides which screen to show based on sign-in state.
import { supabase } from './supabase.js';
import { el, show } from './ui.js';
import { bootStep } from './boot.js';
import { showLogin, showNewPassword } from './screens/login.js';
import { showSetPin, showEnterPin } from './screens/pin.js';
import { showPicker } from './screens/picker.js';
import './data/idle.js';
import { showWorld } from './screens/world.js';
import { playIntro } from './screens/intro.js';
import { showTour } from './screens/tour.js';
import { needsCharacter } from './world/character.js';
import { loadImages } from './world/sprites.js';
import { showParentArea } from './screens/parent.js';
import { hasPin, getSoundOn } from './data/family.js';
import { setSoundEnabled, wakeSound } from './engine/sounds.js';
import { flush } from './data/outbox.js';
import { applyTheme } from './themes.js';
import { DEFAULT_THEME } from './config.js';
import { guardPlay, setLimitActions } from './screens/limits.js';
import { clearSurface } from './surface.js';
import { startStatusBar } from './statusbar.js';

let recovering = false;
bootStep(0.5);   // every script has arrived
// A second guard against zooming, for iPhones (the main one is touch-action in css/app.css).
// gesturestart is Safari's own event for two fingers.
document.addEventListener('gesturestart', (e) => e.preventDefault(), { passive: false });
document.addEventListener('dblclick', (e) => e.preventDefault(), { passive: false });
// iPad and iPhone Home Screen app: fixed full-screen layers can stop short of the bottom edge,
// leaving a strip of page colour. The class lets css/app.css size them to the whole screen.
if (navigator.standalone) document.documentElement.classList.add('ios-full');
startStatusBar();

// Parent area always needs the PIN. Leaving it returns to the profile picker,
// because profiles may have been added, changed or removed.
function goParent(onBack) {
  applyTheme(DEFAULT_THEME);
  showEnterPin({
    onSuccess: () => showParentArea({ onExit: goPicker }),
    onBack,
  });
}

function goPicker() {
  clearSurface();
  showPicker({ onPlay: goSchool, onParent: () => goParent(goPicker) });
}

// Play on the launch screen plays the fly-through into the school. Time limit and quiet hours are
// checked first, so a child never watches it and then finds the school closed. The old Home screen
// was retired on 19 Dec 2026: the school's Menu has Settings and Main menu instead.
// A new child (no character yet) gets the intro tour instead, then makes their character.
// Adding ?tour to the address plays the tour for any child (for testing).
function goSchool(child) {
  wakeSound();
  clearSurface();
  guardPlay(child, () => {
    loadImages().catch(() => {});
    if (needsCharacter(child) || new URLSearchParams(location.search).has('tour')) {
      showTour(child, { onDone: () => openWorld(child) });
      return;
    }
    const crest = document.querySelector('.launch-crest');
    playIntro({
      crestBox: crest ? crest.getBoundingClientRect() : null,
      live: Boolean(document.querySelector('.launch-sky.ready')),
      openSchool: () => openWorld(child),
    });
  }, { onBack: goPicker });
}

// The school. Leaving (Main menu) goes to the launch screen. Settings in the Menu opens the
// PIN; cancelling it goes back into the school where the child was standing.
function openWorld(child) {
  showWorld(child, { onBack: goPicker, onParent: (back) => goParent(back) });
}

setLimitActions({ onSwitch: goPicker });

async function route(session) {
  if (recovering) return;
  if (!session) return showLogin();
  bootStep(0.65);
  try {
    if (!(await hasPin())) {
      return showSetPin({ onDone: () => showParentArea({ onExit: goPicker }) });
    }
    getSoundOn().then(setSoundEnabled).catch(() => {});
    flush();
    bootStep(0.8);
    goPicker();
  } catch {
    show(el('div', { class: 'centre card' },
      el('p', {}, 'Could not connect. Check the internet connection.'),
      el('button', { class: 'btn', onclick: () => location.reload() }, 'Try again')));
  }
}

supabase.auth.onAuthStateChange((event, session) => {
  if (event === 'PASSWORD_RECOVERY') {
    recovering = true;
    showNewPassword(() => { recovering = false; route(session); });
    return;
  }
  // Token refreshes do not need a new screen.
  if (event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') return;
  if (event === 'INITIAL_SESSION' || event === 'SIGNED_IN' || event === 'SIGNED_OUT') {
    // Re-entering the password for a forgotten PIN also fires SIGNED_IN; ignore it if already in the app.
    if (event === 'SIGNED_IN' && document.body.dataset.routed === 'yes') return;
    document.body.dataset.routed = session ? 'yes' : '';
    setTimeout(() => route(session), 0);
  }
});
