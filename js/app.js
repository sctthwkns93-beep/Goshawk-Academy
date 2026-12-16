// Decides which screen to show based on sign-in state.
import { supabase } from './supabase.js';
import { el, show } from './ui.js';
import { showLogin, showNewPassword } from './screens/login.js';
import { showSetPin, showEnterPin } from './screens/pin.js';
import { showPicker } from './screens/picker.js';
import { showHome } from './screens/home.js';
import { showSubject } from './screens/subject.js';
import { showSettings } from './screens/settings.js';
import { showAvatar } from './screens/avatar.js';
import { showBadges } from './screens/badges.js';
import { showWorld } from './screens/world.js';
import { playIntro } from './screens/intro.js';
import { loadImages } from './world/sprites.js';
import { showParentArea } from './screens/parent.js';
import { hasPin, getSoundOn } from './data/family.js';
import { setSoundEnabled, wakeSound } from './engine/sounds.js';
import { flush } from './data/outbox.js';
import { applyTheme } from './themes.js';
import { DEFAULT_THEME } from './config.js';
import { guardPlay, setLimitActions } from './screens/limits.js';
import { clearSurface } from './surface.js';

let recovering = false;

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
// checked first, so a child never watches it and then finds the school closed. Leaving the school opens Home, which stays
// until the trophy room and the English room are built.
function goSchool(child) {
  wakeSound();
  clearSurface();
  guardPlay(child, () => {
    loadImages().catch(() => {});
    const crest = document.querySelector('.launch-crest');
    playIntro({
      crestBox: crest ? crest.getBoundingClientRect() : null,
      openSchool: () => showWorld(child, { onBack: () => goHome(child) }),
    });
  }, { onBack: goPicker });
}

function goHome(child) {
  clearSurface();
  guardPlay(child, () => openHome(child), { onBack: goPicker });
}

function openHome(child) {
  showHome(child, {
    onSubject: (subject) => showSubject(subject, { child, onBack: () => goHome(child) }),
    onSwitch: goPicker,
    onSettings: () => goSettings(child),
    onAvatar: () => showAvatar(child, { onBack: () => goHome(child) }),
    onBadges: () => showBadges(child, { onBack: () => goHome(child) }),
    onWorld: () => showWorld(child, { onBack: () => goHome(child) }),
  });
}

function goSettings(child) {
  showSettings(child, {
    onBack: () => goHome(child),
    onParent: () => goParent(() => goSettings(child)),
  });
}

setLimitActions({ onSwitch: goPicker });

async function route(session) {
  if (recovering) return;
  if (!session) return showLogin();
  try {
    if (!(await hasPin())) {
      return showSetPin({ onDone: () => showParentArea({ onExit: goPicker }) });
    }
    getSoundOn().then(setSoundEnabled).catch(() => {});
    flush();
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
