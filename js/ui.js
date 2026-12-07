// Small helpers for building screens without a framework.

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

// Replace the whole screen.
export function show(...nodes) {
  const r = root();
  r.replaceChildren(...nodes);
  r.scrollTop = 0;
  const first = r.querySelector('[autofocus]');
  if (first) first.focus();
}

// A standard screen layout: title bar with optional back button, then content.
export function screen({ title, onBack, actions = [] }, ...content) {
  return el('div', { class: 'screen' },
    el('header', { class: 'bar' },
      onBack ? el('button', { class: 'icon-btn', 'aria-label': 'Back', onclick: onBack }, '‹') : el('span', { class: 'bar-spacer' }),
      el('h1', { class: 'bar-title' }, title),
      el('div', { class: 'bar-actions' }, ...actions),
    ),
    el('main', { class: 'screen-body' }, ...content),
  );
}

// Inline message under a form. type: 'error' | 'info' | 'ok'
export function message(text, type = 'error') {
  return el('p', { class: `msg msg-${type}`, role: type === 'error' ? 'alert' : 'status' }, text);
}

// A friendly confirm dialog drawn on the page (no browser pop-ups).
export function confirmBox({ title, text, confirmLabel = 'Yes', cancelLabel = 'Cancel', danger = false }) {
  return new Promise((resolve) => {
    const close = (answer) => { overlay.remove(); resolve(answer); };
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
