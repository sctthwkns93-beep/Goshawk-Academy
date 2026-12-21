// Small helpers for building screens without a framework.
import { bootDone } from './boot.js';

// el('button', { class: 'btn', onclick: fn }, 'Label', childEl)
export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs || {})) {
    if (value === null || value === undefined || value === false) continue;
    if (key.startsWith('on') && typeof value === 'function') {
      node.addEventListener(key.slice(2), value);
    } else if (key === 'class') {
      node.className = value;
    } else if (key === 'html') {
      node.innerHTML = value;
    } else if (value === true) {
      node.setAttribute(key, '');
    } else {
      node.setAttribute(key, value);
    }
  }
  for (const child of children.flat()) {
    if (child === null || child === undefined || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
}

const root = () => document.getElementById('app');

// ---------- Device back button (Android back, iPhone swipe back) ----------
// The app is one web page, so the browser's Back would leave it. We keep one extra
// history entry while there is somewhere to go back to, and turn Back into the app's own back.
let backHandler = null;
let skipNext = false; // ignore the Back we trigger ourselves
const closers = []; // open pop-ups, newest last

function guard() {
  if (!(history.state && history.state.goshawk)) history.pushState({ goshawk: true }, '');
}

window.addEventListener('popstate', () => {
  if (skipNext) {
    skipNext = false;
    // A screen with somewhere to go back to may have appeared in the meantime.
    if (backHandler || closers.length) guard();
    return;
  }
  if (closers.length) {
    closers[closers.length - 1]();
    guard();
    return;
  }
  if (backHandler) {
    const fn = backHandler;
    guard(); // stay in the app; the handler decides where to go
    fn();
  }
  // No handler (profile picker): let the next Back leave the app.
});

// Set what the device back button does on a screen. Screens made with screen({ onBack })
// get it automatically; others can pass it with backTo(node, fn).
export function backTo(node, fn) {
  node.backHandler = fn;
  return node;
}

// Change the current screen's device back action after it is shown.
export function setBackAction(fn) {
  backHandler = fn;
  if (fn) guard();
}

// Pop-ups register a close function so Back closes them first. Returns a function to unregister.
export function openPopup(close) {
  closers.push(close);
  guard();
  return () => {
    const i = closers.indexOf(close);
    if (i >= 0) closers.splice(i, 1);
  };
}

// Replace the whole screen.
export function show(...nodes) {
  const r = root();
  backHandler = nodes.find((n) => n && n.backHandler)?.backHandler || null;
  if (backHandler) guard();
  else if (history.state && history.state.goshawk && !closers.length) {
    // Nowhere to go back to (profile picker): remove our extra entry so one Back leaves the app.
    skipNext = true;
    history.back();
  }
  r.replaceChildren(...nodes);
  // The first screen replaces the loading screen. The launch screen does it itself, once its picture is drawn.
  if (!r.querySelector('.launch')) bootDone();
  r.scrollTop = 0;
  const first = r.querySelector('[autofocus]');
  if (first) first.focus();
}

// A standard screen layout: title bar with optional back button, then content.
export function screen({ title, onBack, actions = [] }, ...content) {
  return backTo(el('div', { class: 'screen' },
    el('header', { class: 'bar' },
      onBack ? el('button', { class: 'icon-btn', 'aria-label': 'Back', onclick: onBack }, '‹') : el('span', { class: 'bar-spacer' }),
      el('h1', { class: 'bar-title' }, title),
      el('div', { class: 'bar-actions' }, ...actions),
    ),
    el('main', { class: 'screen-body' }, ...content),
  ), onBack || null);
}

// Inline message under a form. type: 'error' | 'info' | 'ok'
export function message(text, type = 'error') {
  return el('p', { class: `msg msg-${type}`, role: type === 'error' ? 'alert' : 'status' }, text);
}

// A friendly confirm dialog drawn on the page (no browser pop-ups).
export function confirmBox({ title, text, confirmLabel = 'Yes', cancelLabel = 'Cancel', danger = false }) {
  return new Promise((resolve) => {
    let done = false;
    const close = (answer) => { if (done) return; done = true; forget(); overlay.remove(); resolve(answer); };
    const forget = openPopup(() => close(false));
    const overlay = el('div', { class: 'overlay', role: 'dialog', 'aria-modal': 'true' },
      el('div', { class: 'dialog' },
        el('h2', {}, title),
        text ? el('p', {}, text) : null,
        el('div', { class: 'row' },
          el('button', { class: 'btn btn-ghost', onclick: () => close(false) }, cancelLabel),
          el('button', { class: danger ? 'btn btn-danger' : 'btn', onclick: () => close(true) }, confirmLabel),
        ),
      ),
    );
    document.body.append(overlay);
  });
}

// Disable a button and show "Please wait" while an async task runs.
export async function busy(button, task) {
  const label = button.textContent;
  button.disabled = true;
  button.textContent = 'Please wait';
  try { return await task(); }
  finally { button.disabled = false; button.textContent = label; }
}
