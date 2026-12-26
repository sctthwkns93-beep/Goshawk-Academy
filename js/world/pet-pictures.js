// A still picture of each kind of pet, for the dorm's shop tiles and the collection album.
import { PROPS } from './sprites.js';
import { GUINEA, GUINEA_COLOURS } from './guinea-art.js';

const NPC_ROW = { cat: 128, dog: 176 }; // walking frames on the classmates sheet
const BUDGIE = ['....kkk.....', '...kyyyk....', '...kyykyo...', '..kgyyyk....', '..kggggGk...', '..kgGgggk...', '...kgggk....', '....kGk.....'];
const BUDGIE_COLOURS = { k: '#2b2230', y: '#f6d646', o: '#f08c28', g: '#5cbe5a', G: '#378c46' };

// images: from loadImages() in sprites.js (null gives an empty picture). A 40 x 40 canvas.
export function petPicture(kind, images) {
  const c = document.createElement('canvas');
  c.width = 40;
  c.height = 40;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  const tank = PROPS.fish_tank_0;
  if (images && NPC_ROW[kind] !== undefined) g.drawImage(images.npcs, 0, NPC_ROW[kind], 16, 16, 4, 4, 32, 32);
  else if (images && kind === 'fish' && tank) g.drawImage(images.props, tank.sx, tank.sy, tank.w, tank.h, 4, 4, 32, 32);
  else if (kind === 'guinea') {
    // 14 x 9 at double size, in the middle.
    GUINEA.forEach((row, j) => [...row].forEach((ch, i) => {
      if (GUINEA_COLOURS[ch]) { g.fillStyle = GUINEA_COLOURS[ch]; g.fillRect(6 + i * 2, 11 + j * 2, 2, 2); }
    }));
  } else if (kind === 'budgie') {
    BUDGIE.forEach((row, j) => [...row].forEach((ch, i) => {
      if (BUDGIE_COLOURS[ch]) { g.fillStyle = BUDGIE_COLOURS[ch]; g.fillRect(2 + i * 3, 8 + j * 3, 3, 3); }
    }));
  }
  return c;
}
