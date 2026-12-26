// A still picture of each kind of pet, for the dorm shop and the collection album.
import { GUINEA, GUINEA_COLOURS } from './guinea-art.js';
import { petColour, petSheet, budgiePaint, BUDGIE } from './pet-colours.js';

const NPC_ROW = { cat: 128, dog: 176 }; // walking frames on the classmates sheet
// The fish by itself, so its colour can be seen (in the room it swims in its tank).
const FISH = [
  '......kkkk....',
  'kk..kkllllkk..',
  'kbkkbbllbbbbk.',
  'kbbbbbbbbbkbbk',
  '.kbbbbbbbbbbbk',
  'kbbbbbbbbbbbk.',
  'kbkkddddddkk..',
  'kk..kkkkkk....',
];

// images: from loadImages() in sprites.js (null gives an empty picture). A 40 x 40 canvas.
// colour: one of the pet's colours (pet-colours.js); without one, its first.
export function petPicture(kind, images, colour) {
  const c = document.createElement('canvas');
  c.width = 40;
  c.height = 40;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  const paint = (rows, colours, size, x, y) => rows.forEach((row, j) => [...row].forEach((ch, i) => {
    if (colours[ch]) { g.fillStyle = colours[ch]; g.fillRect(x + i * size, y + j * size, size, size); }
  }));
  if (images && NPC_ROW[kind] !== undefined) g.drawImage(petSheet(images.npcs, kind, colour), 0, NPC_ROW[kind], 16, 16, 4, 4, 32, 32);
  else if (kind === 'fish') {
    const [b, l, d] = petColour(kind, colour).fish;
    paint(FISH, { k: '#2b2230', b, l, d }, 2, 5, 14);
    g.fillStyle = '#95e3e3';
    for (const [x, y, s] of [[34, 8, 3], [30, 4, 2], [36, 3, 2]]) g.fillRect(x, y, s, s);
  } else if (kind === 'guinea') paint(GUINEA, { ...GUINEA_COLOURS, ...petColour(kind, colour).paint }, 2, 6, 11);
  else if (kind === 'budgie') paint(BUDGIE, budgiePaint(colour), 3, 2, 8);
  return c;
}
