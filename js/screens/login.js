// Parent sign in, create account, and password reset.
import { supabase } from '../supabase.js';
import { el, show, screen, message, busy } from '../ui.js';

function friendlyError(error) {
  const text = (error?.message || '').toLowerCase();
  if (text.includes('not confirmed')) return 'This email has not been confirmed yet. Tap the link in the confirmation email, then sign in.';
  if (text.includes('rate limit')) return 'Too many emails have been sent recently. Please wait an hour and try again.';
  if (text.includes('invalid login')) return 'That email and password did not match. Please try again.';
  return error?.message || 'Something went wrong. Please try again.';
}

export function showLogin({ mode = 'signin', notice = '' } = {}) {
  const isSignUp = mode === 'signup';
  const msgArea = el('div', {}, notice ? message(notice, 'info') : null);
  const email = el('input', { type: 'email', id: 'email', autocomplete: 'email', required: true, autofocus: true, inputmode: 'email' });
  const password = el('input', { type: 'password', id: 'password', autocomplete: isSignUp ? 'new-password' : 'current-password', required: true, minlength: 8 });
  const submit = el('button', { class: 'btn btn-wide', type: 'submit' }, isSignUp ? 'Create account' : 'Sign in');

  const form = el('form', { class: 'card form', novalidate: true, onsubmit: async (e) => {
    e.preventDefault();
    msgArea.replaceChildren();
    if (!email.value.includes('@')) return msgArea.append(message('Enter your email address.'));
    if (password.value.length < 8) return msgArea.append(message('Passwords need at least 8 characters.'));

    await busy(submit, async () => {
      if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({ email: email.value.trim(), password: password.value });
        if (error) return msgArea.append(message(friendlyError(error)));
        if (!data.session) {
          showLogin({ notice: 'Account created. Check your email for a confirmation link, then sign in here.' });
        }
        // If email confirmation is turned off, the app moves on automatically.
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.value.trim(), password: password.value });
        if (error) msgArea.append(message(friendlyError(error)));
      }
    });
  } },
    el('p', { class: 'lead' }, isSignUp ? 'Create the parent account for your family.' : 'Parent sign in'),
    el('label', { for: 'email' }, 'Email'), email,
    el('label', { for: 'password' }, 'Password'), password,
    msgArea,
    submit,
    el('div', { class: 'row row-links' },
      el('button', { type: 'button', class: 'link', onclick: () => showLogin({ mode: isSignUp ? 'signin' : 'signup' }) },
        isSignUp ? 'I already have an account' : 'Create an account'),
      isSignUp ? null : el('button', { type: 'button', class: 'link', onclick: () => showForgotPassword(email.value) }, 'Forgotten password?'),
    ),
  );

  const logo = el('img', { class: 'login-logo', src: 'img/brand/goshawk-full.png', alt: 'Goshawk Academy goshawk', width: 277, height: 480 });
  show(screen({ title: 'Goshawk Academy' }, el('div', { class: 'centre' }, logo, form)));
}

function showForgotPassword(prefill = '') {
  const msgArea = el('div');
  const email = el('input', { type: 'email', id: 'email', value: prefill, autocomplete: 'email', autofocus: true });
  const submit = el('button', { class: 'btn btn-wide', type: 'submit' }, 'Send reset email');
  const form = el('form', { class: 'card form', onsubmit: async (e) => {
    e.preventDefault();
    msgArea.replaceChildren();
    if (!email.value.includes('@')) return msgArea.append(message('Enter your email address.'));
    await busy(submit, async () => {
      const redirectTo = location.origin + location.pathname;
      const { error } = await supabase.auth.resetPasswordForEmail(email.value.trim(), { redirectTo });
      msgArea.append(error ? message(friendlyError(error)) : message('If that email has an account, a reset link is on its way.', 'ok'));
    });
  } },
    el('p', { class: 'lead' }, 'We will email you a link to choose a new password.'),
    el('label', { for: 'email' }, 'Email'), email, msgArea, submit,
  );
  show(screen({ title: 'Reset password', onBack: () => showLogin() }, el('div', { class: 'centre' }, form)));
}

// Shown after following the reset link in the email.
export function showNewPassword(onDone) {
  const msgArea = el('div');
  const password = el('input', { type: 'password', id: 'password', autocomplete: 'new-password', autofocus: true });
  const submit = el('button', { class: 'btn btn-wide', type: 'submit' }, 'Save new password');
  const form = el('form', { class: 'card form', onsubmit: async (e) => {
    e.preventDefault();
    msgArea.replaceChildren();
    if (password.value.length < 8) return msgArea.append(message('Passwords need at least 8 characters.'));
    await busy(submit, async () => {
      const { error } = await supabase.auth.updateUser({ password: password.value });
      if (error) return msgArea.append(message(error.message));
      onDone();
    });
  } },
    el('label', { for: 'password' }, 'New password'), password, msgArea, submit,
  );
  show(screen({ title: 'Choose a new password' }, el('div', { class: 'centre' }, form)));
}
