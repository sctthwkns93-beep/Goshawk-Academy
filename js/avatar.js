// Draws a child's goshawk: the base bird with their items stacked on top.
// avatar is the saved object, for example { head: 'head_woolly_hat', neck: 'neck_striped_scarf' }.
import { el } from './ui.js';
import { findItem, LAYER_ORDER } from './data/items.js';

const BASE = 'img/avatar/base.webp';
const ITEM_DIR = 'img/avatar/items/';

export function renderAvatar(avatar = {}, { className = '' } = {}) {
  const stage = el('span', { class: `avatar-stage ${className}`.trim(), role: 'img', 'aria-label': 'Goshawk' });
  for (const layer of LAYER_ORDER) {
    const src = layerSource(avatar || {}, layer);
    if (src) stage.append(el('img', { class: 'avatar-layer', src, alt: '', draggable: 'false' }));
  }
  return stage;
}

function layerSource(avatar, layer) {
  if (layer === 'bird') return BASE;
  const [slot, part] = layer.split(':');
  const item = findItem(avatar[slot]);
  if (!item || item.slot !== slot) return null;
  if (part === 'behind') return item.backFile ? ITEM_DIR + item.backFile : null;
  return ITEM_DIR + item.file;
}
