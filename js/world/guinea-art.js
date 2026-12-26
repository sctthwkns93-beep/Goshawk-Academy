// The dorm's guinea pig (14 x 9, facing right), one letter per pixel: brown back, white middle and a
// ginger face. Drawn in its pen by npcs.js and in the shop and album by pet-pictures.js.
export const GUINEA = [
  '...kkkkkkkk...',
  '..kbbbwwwoekk.',
  '.kbbbbwwwoeook',
  'kbbbbbwwwookok',
  'kbbbbbwwwoooop',
  'kBbbbbwwwoooOk',
  '.kBBBBWWWOOOk.',
  '..kkkkkkkkkk..',
  '...pp....pp...',
];
export const GUINEA_STEP = [...GUINEA.slice(0, 8), '..pp....pp....'];
export const GUINEA_COLOURS = { k: '#2b2230', b: '#8a5a34', B: '#6b4326', w: '#fbf6ea', W: '#dcd2c0', o: '#e39a4a', O: '#bd7630', e: '#6b4326', p: '#f2a0a0' };
