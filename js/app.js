// Decides which screen to show based on sign-in state.
import { supabase } from './supabase.js';
import { el, show } from './ui.js';
import { showLogin, showNewPassword } from './screens/login.js';
import { showSetPin, showEnterPin } from './screens/pin.js';
import { showPicker, showHomePlaceholder } from './screens/picker.js';
import { showParentArea } from './screens/parent.js';
import { hasPin } from './data/family.js';

let recovering = false;

function goPicker() {
  showPicker({
    onPick: (child) => showHomePlaceholder(child, { onSwitch: goPicker }),
    onParent: () => showEnterPin({
      onSuccess: () => showParentArea({ onExit: goPicker }),
      onBack: goPicker,
    }),
  });
}

async function route(session) {
  if (recovering) return;
  if (!session) return showLogin();
  try {
    if (!(await hasPin())) {
      return showSetPin({ onDone: () => showParentArea({ onExit: goPicker }) });
    }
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
