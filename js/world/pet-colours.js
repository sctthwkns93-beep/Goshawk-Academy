// The colours each dorm pet comes in (Scott, 26 Dec 2026, app/dorm-rework.md). Chosen when it is
// bought, in the price, and saved as dorm.pets.<kind>.colour. The first of each is the one it had
// before colours, and what a pet without a saved colour gets. The school's own cat never changes.
// dot: the button in the shop. map: the art's own colours to new ones (cat and dog, on the
// classmates sheet). eye: a lighter eye, for coats too dark to see one. paint: letters to colours,
// for the pets drawn from letters (budgie and guinea pig). fish: body, light and dark.
const cat = (outline, base, light, dark, deep, mid) => ({ '#3a3a50': outline, '#8b8bab': base, '#9da3b7': light, '#6c6e85': dark, '#46465e': deep, '#565972': mid });
const dog = (outline, base, light, dark) => ({ '#4a2e1a': outline, '#c98c4a': base, '#e8b878': light, '#96602e': dark });

export const PET_COLOURS = {
  cat: [
    { id: 'grey', name: 'Grey', dot: '#8b8bab' },
    { id: 'ginger', name: 'Ginger', dot: '#e08a3c', map: cat('#5a2e16', '#e08a3c', '#f4b46c', '#b8652a', '#7a4420', '#9a5526') },
    { id: 'black', name: 'Black', dot: '#30303c', map: cat('#14141c', '#3d3d4b', '#5a5a6e', '#2a2a36', '#1e1e28', '#2a2a36'), eye: '#ffe14a' },
    { id: 'white', name: 'White', dot: '#f6f6fa', map: cat('#6a6a80', '#f0f0f6', '#ffffff', '#c6c6d6', '#8a8aa0', '#a9a9bd'), eye: '#3a3a50' },
  ],
  dog: [
    { id: 'golden', name: 'Golden', dot: '#c98c4a' },
    { id: 'chocolate', name: 'Chocolate', dot: '#7a4a2a', map: dog('#2b170c', '#7a4a2a', '#a06a40', '#55301a') },
    { id: 'black', name: 'Black', dot: '#30303a', map: dog('#121218', '#3a3a46', '#5c5c6a', '#262630'), eye: '#f0c878' },
    { id: 'cream', name: 'Cream', dot: '#f3e3c3', map: dog('#8a6a48', '#f3e3c3', '#fffaf0', '#d9c19a'), eye: '#4a2e1a' },
  ],
  budgie: [
    { id: 'green', name: 'Green', dot: '#5cbe5a', paint: {} },
    { id: 'blue', name: 'Blue', dot: '#4aa3e8', paint: { y: '#f4f7fb', g: '#4aa3e8', G: '#2c74b8' } },
    { id: 'yellow', name: 'Yellow', dot: '#f6d646', paint: { y: '#ffef7a', g: '#f6cf3a', G: '#d19a1c' } },
    { id: 'white', name: 'White', dot: '#f4f6fb', paint: { y: '#ffffff', g: '#e2e7f1', G: '#b4bed2' } },
  ],
  fish: [
    { id: 'orange', name: 'Orange', dot: '#ed931e', fish: ['#ed931e', '#ffc266', '#b8640f'] },
    { id: 'blue', name: 'Blue', dot: '#3f8ff0', fish: ['#3f8ff0', '#9ccbff', '#1f57b0'] },
    { id: 'pink', name: 'Pink', dot: '#ff7ab8', fish: ['#ff7ab8', '#ffc4e0', '#c8447f'] },
    { id: 'gold', name: 'Gold', dot: '#ffd23c', fish: ['#ffd23c', '#fff3b0', '#c08a10'] },
  ],
  guinea: [
    { id: 'brown', name: 'Brown and white', dot: 'linear-gradient(90deg, #8a5a34 50%, #fbf6ea 50%)', paint: {} },
    { id: 'ginger', name: 'Ginger', dot: '#e39a4a', paint: { b: '#e08f40', B: '#b8682a', w: '#f7cd92', W: '#dba868', o: '#e08f40', O: '#b8682a' } },
    { id: 'black', name: 'Black and white', dot: 'linear-gradient(90deg, #30303c 50%, #fbf6ea 50%)', paint: { b: '#3a3a46', B: '#262630', o: '#3a3a46', O: '#262630', e: '#f2e2c0' } },
    { id: 'cream', name: 'Cream', dot: '#f0dcb4', paint: { b: '#f0dcb4', B: '#d2b884', w: '#fffaf0', W: '#e6d9bf', o: '#f0dcb4', O: '#d2b884', e: '#4a2e1a' } },
  ],
};

// One pet's colour, falling back to its first.
export const petColour = (kind, id) => PET_COLOURS[kind].find((c) => c.id === id) || PET_COLOURS[kind][0];

const BUDGIE_COLOURS = { k: '#2b2230', y: '#f6d646', o: '#f08c28', g: '#5cbe5a', G: '#378c46' };
export const budgiePaint = (id) => ({ ...BUDGIE_COLOURS, ...petColour('budgie', id).paint });
export const BUDGIE = ['....kkk.....', '...kyyyk....', '...kyykyo...', '..kgyyyk....', '..kggggGk...', '..kgGgggk...', '...kgggk....', '....kGk.....'];

// The rows of the classmates sheet each animal is on (tools/bake-npc-art.py): top and height.
const ROWS = { cat: [128, 48], dog: [176, 48] };
const hex = (r, g, b) => '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');
const made = new Map();

// The classmates sheet with this animal in its colour (the sheet itself for the first colour).
export function petSheet(image, kind, id) {
  const c = petColour(kind, id);
  if (!image || !c.map) return image;
  const key = `${kind}:${c.id}`;
  const hit = made.get(key);
  if (hit && hit.image === image) return hit.canvas;
  const canvas = document.createElement('canvas');
  canvas.width = image.width;
  canvas.height = image.height;
  const g = canvas.getContext('2d', { willReadFrequently: true });
  g.drawImage(image, 0, 0);
  const [top, h] = ROWS[kind];
  const w = image.width;
  const data = g.getImageData(0, top, w, h);
  const px = data.data;
  const outline = Object.keys(c.map)[0];
  const old = [];
  for (let i = 0; i < w * h; i++) old.push(px[i * 4 + 3] ? hex(px[i * 4], px[i * 4 + 1], px[i * 4 + 2]) : null);
  for (let i = 0; i < w * h; i++) {
    let to = c.map[old[i]];
    if (!to) continue;
    // The eye is the one outline coloured pixel with fur all round it (walking rows only).
    if (c.eye && old[i] === outline && Math.floor(i / w) < 32
      && [i - 1, i + 1, i - w, i + w].every((j) => old[j] && old[j] !== outline)) to = c.eye;
    for (let k = 0; k < 3; k++) px[i * 4 + k] = parseInt(to.slice(1 + k * 2, 3 + k * 2), 16);
  }
  g.putImageData(data, 0, top);
  made.set(key, { image, canvas });
  return canvas;
}
