// "Make your character": shown on a child's first Play, before the school. The character
// stands on one side and the choices are on the other (skin, eyes, hair, hair colour, outfit
// colour). Everything here is free. Saved in the child's avatar as avatar.character.
import { el, show, screen, message } from '../ui.js';
import { applyTheme } from '../themes.js';
import { saveAvatar } from '../data/avatar.js';
import { BODY, EYES, HAIR, OUTFIT } from '../world/character-parts.js';
import { characterOf, characterSheets, characterPreview } from '../world/character.js';

// The free starter outfit (Scott, 18 Dec 2026): outfit 1 in any of its colours.
// Every other outfit and the accessories come with the star shop (Part D).
const FREE_OUTFIT = 1;

const TABS = [
  { key: 'body', label: 'Skin', options: () => BODY, apply: (c, v) => ({ ...c, body: v }), on: (c, v) => c.body === v },
  { key: 'eyes', label: 'Eyes', options: () => EYES, apply: (c, v) => ({ ...c, eyes: v }), on: (c, v) => c.eyes === v },
  {
    key: 'hair', label: 'Hair', options: () => Object.keys(HAIR).map(Number),
    // A new style keeps the hair colour if that style has it.
    apply: (c, v) => ({ ...c, hair: [v, HAIR[v].includes(c.hair[1]) ? c.hair[1] : HAIR[v][0]] }),
    on: (c, v) => c.hair[0] === v,
  },
  { key: 'hairColour', label: 'Hair colour', options: (c) => HAIR[c.hair[0]], apply: (c, v) => ({ ...c, hair: [c.hair[0], v] }), on: (c, v) => c.hair[1] === v },
  { key: 'outfit', label: 'Outfit', options: () => OUTFIT[FREE_OUTFIT], apply: (c, v) => ({ ...c, outfit: [FREE_OUTFIT, v] }), on: (c, v) => c.outfit[1] === v },
];

const pick = (list) => list[Math.floor(Math.random() * list.length)];

export function showCharacterMaker(child, { onDone, onBack }) {
  applyTheme(child.theme);
  let look = characterOf(child);
  if (look.outfit[0] !== FREE_OUTFIT) look = { ...look, outfit: [FREE_OUTFIT, OUTFIT[FREE_OUTFIT][0]] };
  let tab = TABS[0];
  let sheets = null;
  let turn = 3; // facing down
  let drawn = 0; // stops an older, slower picture replacing a newer one

  // The big character: idle animation, tap to turn round.
  const stage = el('canvas', { class: 'maker-stage', width: 16, height: 32, role: 'img', 'aria-label': 'Your character. Tap to turn round.' });
  stage.addEventListener('click', () => { turn = (turn + 1) % 4; });
  const g = stage.getContext('2d');
  let raf = 0;
  const loop = (t) => {
    if (!stage.isConnected) { cancelAnimationFrame(raf); return; }
    if (sheets) {
      g.clearRect(0, 0, 16, 32);
      g.drawImage(sheets.idle, (turn * 6 + (Math.floor(t / 160) % 6)) * 16, 0, 16, 32, 0, 0, 16, 32);
    }
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);

  async function redraw() {
    const n = ++drawn;
    const s = await characterSheets(look).catch(() => null);
    if (n === drawn && s) sheets = s;
  }

  const tabs = el('div', { class: 'slot-tabs', role: 'tablist' });
  const grid = el('div', { class: 'item-grid maker-grid' });
  const note = el('div');

  function drawTabs() {
    tabs.replaceChildren(...TABS.map((t) => el('button', {
      class: 'slot-tab', role: 'tab', 'aria-selected': String(t === tab),
      onclick: () => { tab = t; drawTabs(); drawGrid(); },
    }, t.label)));
  }

  function drawGrid() {
    grid.replaceChildren(...tab.options(look).map((v, i) => {
      const thumb = el('canvas', { class: 'maker-thumb', width: 16, height: 32 });
      characterPreview(tab.apply(look, v)).then((pic) => thumb.getContext('2d').drawImage(pic, 0, 0)).catch(() => {});
      const on = tab.on(look, v);
      return el('button', {
        class: `item-tile${on ? ' item-on' : ''}`, 'aria-pressed': String(on), 'aria-label': `${tab.label} ${i + 1}`,
        onclick: () => { look = tab.apply(look, v); redraw(); drawGrid(); },
      }, thumb);
    }));
  }

  function surprise() {
    const style = pick(Object.keys(HAIR).map(Number));
    look = { body: pick(BODY), eyes: pick(EYES), hair: [style, pick(HAIR[style])], outfit: [FREE_OUTFIT, pick(OUTFIT[FREE_OUTFIT])], acc: null };
    redraw();
    drawGrid();
  }

  const done = el('button', { class: 'btn maker-done', onclick: save }, "Let's go!");
  async function save() {
    done.disabled = true;
    note.replaceChildren();
    const avatar = { ...(child.avatar || {}), character: look };
    try {
      await saveAvatar(child.id, avatar);
      child.avatar = avatar;
      onDone(look);
    } catch {
      done.disabled = false;
      note.replaceChildren(message('Could not save your character. Check the internet connection and try again.'));
    }
  }

  show(screen({ title: 'Make your character', onBack },
    el('div', { class: 'maker-layout' },
      el('div', { class: 'card maker-side' },
        el('p', { class: 'maker-intro' }, 'Choose how you look in the school. You can change it later in the bathroom.'),
        stage,
        el('p', { class: 'maker-hint' }, 'Tap me to turn round'),
        el('button', { class: 'btn btn-small maker-random', onclick: surprise }, 'Surprise me'),
        done, note),
      el('div', { class: 'card avatar-panel maker-panel' }, tabs, grid))));

  drawTabs();
  drawGrid();
  redraw();
}
