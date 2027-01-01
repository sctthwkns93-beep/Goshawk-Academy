// The landing at the top of the grand staircase (Scott, 1 Jan 2027; js/world/maps/landing.js): its carpet,
// banister and the steps going down. Drawn in code, in the colours of the staircase picture.
const OUT = '38, 35, 47'; // the colour outside the rooms (INDOORS_OUTSIDE in engine.js)
const K = '#2b2230';
const WOOD = '#9c5533';
const WOOD_L = '#c17a4b';
const WOOD_D = '#6e3a24';

function px(g, c, x, y, w = 1, h = 1) { g.fillStyle = c; g.fillRect(x, y, w, h); }

// Half of the long carpet: 208 x 24. The left half has its finished edge on the left.
function carpet(name, flip) {
  return {
    name, w: 208, h: 24,
    draw(g) {
      const b = (c, x, y, w, h) => px(g, c, flip ? 208 - x - w : x, y, w, h);
      b('#e2b653', 0, 0, 208, 24);
      b('#274a6e', 1, 1, 207, 22);
      b('#e2b653', 4, 4, 204, 16);
      b('#3b6b9c', 5, 5, 203, 14);
      for (let x = 197; x > 10; x -= 18) { b('#e2b653', x, 10, 4, 4); b('#274a6e', x + 1, 11, 2, 2); }
    },
  };
}

// A length of banister seen from the front, with turned wooden spindles.
function rail(name, w) {
  return {
    name, w, h: 18,
    draw(g) {
      for (let x = 2; x < w - 2; x += 5) {
        px(g, WOOD_D, x, 5, 3, 10);
        px(g, WOOD_L, x, 5, 1, 10);
        px(g, WOOD, x + 1, 5, 1, 10);
        px(g, K, x, 9, 3, 1);
      }
      px(g, K, 0, 1, w, 5); px(g, WOOD, 0, 2, w, 3); px(g, WOOD_L, 0, 2, w, 1);
      px(g, K, 0, 14, w, 4); px(g, WOOD, 0, 15, w, 2); px(g, WOOD_L, 0, 15, w, 1);
    },
  };
}

const shade = (hex, k) => `rgb(${[1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - k))).join(',')})`;

// On the school map, the staircase joining the two floors: down from the landing, then a turn on to the top of
// the hall's stairs. Drawn with its top left at (0, 0), turning right at the bottom (the left hand one).
export function drawMapStairs(g) {
  const flat = 48; // where the steps end and the turn begins
  px(g, K, 0, 0, 76, flat + 2);
  px(g, K, 0, flat, 56, 38);
  for (let y = 0; y < flat; y += 6) {
    px(g, '#efe2c4', 6, y, 64, 4); px(g, '#fbf3df', 6, y, 64, 1); px(g, '#b49f7c', 6, y + 4, 64, 2);
    px(g, '#3b6b9c', 21, y, 34, 4); px(g, '#274a6e', 21, y + 4, 34, 2);
    px(g, '#e2b653', 23, y, 1, 6); px(g, '#e2b653', 52, y, 1, 6);
  }
  px(g, '#efe2c4', 6, flat, 50, 32);
  px(g, '#3b6b9c', 21, flat, 35, 25);
  px(g, '#e2b653', 23, flat, 1, 23); px(g, '#e2b653', 23, flat + 22, 33, 1);
  px(g, WOOD, 1, 0, 4, flat + 37); px(g, WOOD_L, 1, 0, 1, flat + 37);
  px(g, WOOD, 71, 0, 4, flat + 1); px(g, WOOD_L, 71, 0, 1, flat + 1);
  px(g, K, 0, flat + 31, 56, 7); px(g, WOOD, 1, flat + 32, 55, 5); px(g, WOOD_L, 1, flat + 32, 55, 1);
}

export const LANDING_ART = [
  carpet('landing_carpet_l', false),
  carpet('landing_carpet_r', true),
  rail('landing_rail_side', 80),
  rail('landing_rail_mid', 160),
  // The steps down to the hall, seen from the top: blue carpet with brass rods, fading into the dark.
  {
    name: 'landing_steps', w: 76, h: 40,
    draw(g) {
      px(g, K, 0, 0, 76, 40);
      for (let i = 0; i < 7; i++) {
        const y = i * 6;
        const c = (hex) => shade(hex, i * 0.06);
        px(g, c('#efe2c4'), 6, y, 64, 4); px(g, c('#fbf3df'), 6, y, 64, 1); px(g, c('#b49f7c'), 6, y + 4, 64, 2);
        px(g, c('#3b6b9c'), 21, y, 34, 4); px(g, c('#274a6e'), 21, y + 4, 34, 2);
        px(g, c('#e2b653'), 23, y, 1, 6); px(g, c('#e2b653'), 52, y, 1, 6);
        px(g, c('#d9953f'), 19, y + 4, 38, 1);
      }
      for (const x of [0, 70]) { px(g, K, x, 0, 6, 40); px(g, WOOD, x + 1, 0, 4, 40); px(g, WOOD_L, x + 1, 0, 1, 40); px(g, WOOD_D, x + 4, 0, 1, 40); }
      const fade = g.createLinearGradient(0, 12, 0, 38);
      fade.addColorStop(0, `rgba(${OUT}, 0)`);
      fade.addColorStop(1, `rgba(${OUT}, 1)`);
      g.fillStyle = fade;
      g.fillRect(0, 12, 76, 28);
    },
  },
];
