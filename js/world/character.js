// The child's school character: a pixel person built from LimeZu Character Generator layers
// (body, eyes, outfit, hairstyle, accessory, drawn in that order). The layers are baked into
// img/world/character/ by tools/bake-character-art.py. Each sheet holds three rows of 16 x 32
// frames: row 0 a preview (right, up, left, down), row 1 idle and row 2 walk (6 frames per
// direction, in the order right, up, left, down, the same layout as the old stand-in walker).
// The character is saved in the child's avatar (child_profiles.avatar.character).

import { BODY, EYES, HAIR, OUTFIT, ACC } from './character-parts.js';

const BASE = 'img/world/character/';

// The free starter look, used until the child makes their own character.
export const DEFAULT_CHARACTER = { body: 3, eyes: 1, hair: [1, 1], outfit: [1, 1], acc: null };

const pair = (v, list) => Array.isArray(v) && list[String(v[0])] && list[String(v[0])].includes(v[1]);

// A saved character, checked part by part (anything missing or unknown falls back to the default).
export function cleanCharacter(c) {
  const d = DEFAULT_CHARACTER;
  if (!c || typeof c !== 'object') return { ...d };
  return {
    body: BODY.includes(c.body) ? c.body : d.body,
    eyes: EYES.includes(c.eyes) ? c.eyes : d.eyes,
    hair: pair(c.hair, HAIR) ? c.hair : d.hair,
    outfit: pair(c.outfit, OUTFIT) ? c.outfit : d.outfit,
    acc: pair(c.acc, ACC) ? c.acc : null,
  };
}

// The child's character, and whether they still need to make one (first Play).
export const characterOf = (child) => cleanCharacter(child && child.avatar && child.avatar.character);
export const needsCharacter = (child) => !(child && child.avatar && child.avatar.character);

// The sheet file for each layer, in drawing order.
export function layerFiles(c) {
  const files = [`body/b${c.body}.png`, `eyes/e${c.eyes}.png`, `outfit/o${c.outfit[0]}_${c.outfit[1]}.png`, `hair/h${c.hair[0]}_${c.hair[1]}.png`];
  if (c.acc) files.push(`acc/a${c.acc[0]}_${c.acc[1]}.png`);
  return files.map((f) => BASE + f);
}

const cache = new Map();
function load(src) {
  if (!cache.has(src)) {
    cache.set(src, new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => { cache.delete(src); reject(new Error('Could not load ' + src)); };
      img.src = src;
    }));
  }
  return cache.get(src);
}

// Builds the walker sheets for a character: idle and run (384 x 32, same layout as the old
// walker-idle.png and walker-run.png) and preview (64 x 32: facing right, up, left, down).
export async function characterSheets(character) {
  const layers = await Promise.all(layerFiles(cleanCharacter(character)).map(load));
  const strip = (row, w) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = 32;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    for (const img of layers) g.drawImage(img, 0, row * 32, w, 32, 0, 0, w, 32);
    return c;
  };
  return { preview: strip(0, 64), idle: strip(1, 384), run: strip(2, 384) };
}

// The sitting pose (192 x 32: 6 frames facing right, then 6 facing left).
export async function characterSitting(character) {
  const layers = await Promise.all(layerFiles(cleanCharacter(character)).map((f) => load(f.replace(BASE, `${BASE}sit/`))));
  const c = document.createElement('canvas');
  c.width = 192;
  c.height = 32;
  const g = c.getContext('2d');
  for (const img of layers) g.drawImage(img, 0, 0);
  return c;
}

const DIRS = ['right', 'up', 'left', 'down'];

// One still picture of a character (16 x 32), facing dir, from the preview row.
export async function characterPreview(character, dir = 'down') {
  const layers = await Promise.all(layerFiles(cleanCharacter(character)).map(load));
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 32;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  const sx = DIRS.indexOf(dir) * 16;
  for (const img of layers) g.drawImage(img, sx, 0, 16, 32, 0, 0, 16, 32);
  return c;
}

// The main colour of one part (for the Wardrobe's colour dots). It is the commonest colour among
// the pixels that CHANGE between colour versions (compared with a reference version), so shared
// parts such as trousers or skin never decide the dot. kind: 'hair', 'outfit' or 'acc'.
const colourCache = new Map();
function frontPixels(kind, style, colour) {
  const file = { hair: `hair/h${style}_${colour}`, outfit: `outfit/o${style}_${colour}`, acc: `acc/a${style}_${colour}` }[kind];
  return load(`${BASE}${file}.png`).then((img) => {
    const c = document.createElement('canvas');
    c.width = 16;
    c.height = 32;
    const g = c.getContext('2d');
    g.drawImage(img, 48, 0, 16, 32, 0, 0, 16, 32);
    return g.getImageData(0, 0, 16, 32).data;
  });
}
export function partColour(kind, style, colour, ref) {
  const key = `${kind}${style}_${colour}_${ref || ''}`;
  if (!colourCache.has(key)) {
    colourCache.set(key, Promise.all([
      frontPixels(kind, style, colour),
      ref && ref !== colour ? frontPixels(kind, style, ref).catch(() => null) : null,
    ]).then(([d, o]) => {
      const tally = (onlyChanged) => {
        const count = new Map();
        for (let i = 0; i < d.length; i += 4) {
          if (d[i + 3] < 200) continue;
          if (onlyChanged) {
            if (o[i + 3] >= 200 && o[i] === d[i] && o[i + 1] === d[i + 1] && o[i + 2] === d[i + 2]) continue;
          } else if (d[i] + d[i + 1] + d[i + 2] < 150) continue;
          const k = `${d[i]},${d[i + 1]},${d[i + 2]}`;
          count.set(k, (count.get(k) || 0) + 1);
        }
        return [...count.entries()].sort((x, y) => y[1] - x[1])[0];
      };
      const best = (o && tally(true)) || tally(false);
      return best ? `rgb(${best[0]})` : '#888';
    }));
  }
  return colourCache.get(key);
}
