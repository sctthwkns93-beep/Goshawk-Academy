// Parent PIN screens: on-screen number pad, set, enter, change and reset.
import { el, show, screen, message, busy } from '../ui.js';
import { setPin, verifyPin, resetPinWithPassword } from '../data/family.js';

const PIN_LENGTH = 4;

// Draws a number pad. onComplete(pin) returns an error message to show, or nothing.
export function pinPad({ prompt, onComplete, extra = null }) {
  let digits = '';
  let locked = false;
  const dots = el('div', { class: 'pin-dots', 'aria-live': 'polite' });
  const msgArea = el('div', { class: 'pin-msg' });

  const redraw = () => {
    dots.replaceChildren(...Array.from({ length: PIN_LENGTH }, (_, i) =>
      el('span', { class: i < digits.length ? 'dot dot-on' : 'dot' })));
    dots.setAttribute('aria-label', `${digits.length} of ${PIN_LENGTH} digits entered`);
  };

  const press = async (key) => {
    if (locked) return;
    msgArea.replaceChildren();
    if (key === 'del') digits = digits.slice(0, -1);
    else if (digits.length < PIN_LENGTH) digits += key;
    redraw();
    if (digits.length === PIN_LENGTH) {
      locked = true;
      const pin = digits;
      let error;
      try { error = await onComplete(pin); } catch { error = 'Could not check just now. Check the internet connection and try again.'; }
      digits = '';
      locked = false;
      redraw();
      if (error) {
        msgArea.append(message(error));
        dots.classList.add('shake');
        setTimeout(() => dots.classList.remove('shake'), 400);
      }
    }
  };

  const key = (label, value, aria) => el('button', {
    type: 'button', class: 'pin-key', 'aria-label': aria || label, onclick: () => press(value),
  }, label);

  const pad = el('div', { class: 'pin-pad' },
    ...['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((n) => key(n, n)),
    el('span'),
    key('0', '0'),
    key('⌫', 'del', 'Delete'),
  );

  // Laptop keyboard support while this pad is on screen.
  const onKey = (e) => {
    if (!document.body.contains(pad)) return document.removeEventListener('keydown', onKey);
    if (/^[0-9]$/.test(e.key)) press(e.key);
    else if (e.key === 'Backspace') press('del');
  };
  document.addEventListener('keydown', onKey);

  redraw();
  return el('div', { class: 'pin-wrap' }, el('p', { class: 'lead' }, prompt), dots, msgArea, pad, extra);
}

// First-time PIN set up (enter, then confirm).
export function showSetPin({ onDone, onBack = null, title = 'Set a parent PIN' }) {
  let first = null;
  const step = (note) => show(screen({ title, onBack },
    el('div', { class: 'centre' }, pinPad({
      prompt: first ? 'Enter the same PIN again' : 'Choose a 4-digit PIN. The children should not know it.',
      extra: note ? message(note) : null,
      onComplete: async (pin) => {
        if (!first) { first = pin; step(); return; }
        if (pin !== first) { first = null; step('The PINs did not match. Please start again.'); return; }
        await setPin(pin);
        onDone();
      },
    }))));
  step();
}

// Enter PIN to open the parent area.
export function showEnterPin({ onSuccess, onBack }) {
  show(screen({ title: 'Parent area', onBack },
    el('div', { class: 'centre' }, pinPad({
      prompt: 'Enter your parent PIN',
      onComplete: async (pin) => {
        const result = await verifyPin(pin);
        if (result === 'ok') { onSuccess(); return; }
        if (result === 'locked') return 'Too many tries. Please wait 5 minutes.';
        return 'That PIN is not right. Please try again.';
      },
      extra: el('button', { type: 'button', class: 'link', onclick: () => showForgotPin({ onDone: onSuccess, onBack }) }, 'Forgotten PIN?'),
    }))));
}

// Change PIN from inside the parent area.
export function showChangePin({ onDone, onBack }) {
  let oldPin = null;
  let newPin = null;
  const step = (note) => show(screen({ title: 'Change PIN', onBack },
    el('div', { class: 'centre' }, pinPad({
      prompt: !oldPin ? 'Enter your current PIN' : !newPin ? 'Enter a new 4-digit PIN' : 'Enter the new PIN again',
      extra: note ? message(note) : null,
      onComplete: async (pin) => {
        if (!oldPin) { oldPin = pin; step(); return; }
        if (!newPin) { newPin = pin; step(); return; }
        if (pin !== newPin) { newPin = null; step('The PINs did not match. Enter the new PIN again.'); return; }
        const saved = await setPin(newPin, oldPin);
        if (!saved) { oldPin = null; newPin = null; step('Your current PIN was not right. Please start again.'); return; }
        onDone();
      },
    }))));
  step();
}

// Forgotten PIN: confirm the account password, then choose a new PIN.
function showForgotPin({ onDone, onBack, note = '' }) {
  const msgArea = el('div', {}, note ? message(note) : null);
  const password = el('input', { type: 'password', id: 'password', autocomplete: 'current-password', autofocus: true });
  const submit = el('button', { class: 'btn btn-wide', type: 'submit' }, 'Continue');
  const form = el('form', { class: 'card form', onsubmit: async (e) => {
    e.preventDefault();
    msgArea.replaceChildren();
    const pw = password.value;
    if (!pw) return msgArea.append(message('Enter your account password.'));
    let first = null;
    const choose = (note) => show(screen({ title: 'New PIN', onBack },
      el('div', { class: 'centre' }, pinPad({
        prompt: first ? 'Enter the same PIN again' : 'Choose a new 4-digit PIN',
        extra: note ? message(note) : null,
        onComplete: async (pin) => {
          if (!first) { first = pin; choose(); return; }
          if (pin !== first) { first = null; choose('The PINs did not match. Please start again.'); return; }
          const ok = await resetPinWithPassword(pw, pin);
          if (!ok) { showForgotPin({ onDone, onBack, note: 'That password was not right. Please try again.' }); return; }
          onDone();
        },
      }))));
    await busy(submit, async () => choose());
  } },
    el('p', { class: 'lead' }, 'To reset the PIN, enter the password for the parent account.'),
    el('label', { for: 'password' }, 'Account password'), password, msgArea, submit,
  );
  show(screen({ title: 'Forgotten PIN', onBack }, el('div', { class: 'centre' }, form)));
}
