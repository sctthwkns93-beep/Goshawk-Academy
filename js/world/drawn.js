// Pictures drawn in code for the Maths classroom (the pack has no maths props).
// Each one is a small pixel picture: name, w, h and a draw(g) that paints it onto a
// canvas context with its top left at (0, 0). sprites.js packs them all into one sheet
// so they work like pack props. Keep the pack style: a dark outline, flat colours.

const K = '#2b2230';
const WOOD = '#c98f4f';
const WOOD_L = '#e0aa64';
const WOOD_D = '#a8703a';
const CREAM = '#f6f3ea';
const BOARD = '#274b3c';
const RED = '#e0523f';
const BLUE = '#3f7fe0';
const YELLOW = '#f2c14e';
const GREEN = '#4cb86b';
const ORANGE = '#f08a3a';
const PURPLE = '#9a63d4';
const TEAL = '#2ec4b6';

function px(g, c, x, y, w = 1, h = 1) {
  g.fillStyle = c;
  g.fillRect(x, y, w, h);
}

// A filled box with a one pixel dark outline.
function box(g, x, y, w, h, fill, edge = K) {
  px(g, edge, x, y, w, h);
  px(g, fill, x + 1, y + 1, w - 2, h - 2);
}

// A filled box with rounded corners (radius r), pixel by pixel so the edges stay crisp.
function rrect(g, c, x, y, w, h, r) {
  for (let j = 0; j < h; j++) {
    const d = j < r ? r - j - 0.5 : j >= h - r ? j - (h - r) + 0.5 : 0;
    const inset = d ? Math.round(r - Math.sqrt(Math.max(0, r * r - d * d))) : 0;
    px(g, c, x + inset, y + j, w - inset * 2, 1);
  }
}

function disc(g, cx, cy, r, fill, edge) {
  for (let y = -r - 1; y <= r + 1; y++) {
    for (let x = -r - 1; x <= r + 1; x++) {
      const d = Math.hypot(x, y);
      if (edge && d <= r + 0.5) px(g, edge, cx + x, cy + y);
      if (d <= r - 0.6) px(g, fill, cx + x, cy + y);
    }
  }
}

// A tiny pixel letter or number: rows of '#' (paint) and '.' (skip), each pixel s by s.
function glyph(g, rows, x, y, s, c) {
  rows.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '#') px(g, c, x + i * s, y + j * s, s, s); }));
}

// Digits (and k for thousands) for the star plaque, 3 x 5 pixels.
const DIGITS = {
  0: ['###', '#.#', '#.#', '#.#', '###'], 1: ['.#.', '##.', '.#.', '.#.', '###'],
  2: ['###', '..#', '###', '#..', '###'], 3: ['###', '..#', '###', '..#', '###'],
  4: ['#.#', '#.#', '###', '..#', '..#'], 5: ['###', '#..', '###', '..#', '###'],
  6: ['###', '#..', '###', '#.#', '###'], 7: ['###', '..#', '.#.', '.#.', '.#.'],
  8: ['###', '#.#', '###', '#.#', '###'], 9: ['###', '#.#', '###', '..#', '###'],
  k: ['#.#', '#.#', '##.', '#.#', '#.#'],
};

// A small wooden lab table: top board at y, legs below.
function table(g, x, y, w, h) {
  px(g, K, x, y, w, 4);
  px(g, '#a8703a', x + 1, y + 1, w - 2, 2);
  px(g, K, x + 2, y + 4, 3, h - 4); px(g, '#6b4426', x + 3, y + 4, 1, h - 5);
  px(g, K, x + w - 5, y + 4, 3, h - 4); px(g, '#6b4426', x + w - 4, y + 4, 1, h - 5);
}

// A terracotta plant pot.
function pot(g, x, y, w, h) {
  px(g, K, x, y, w, h);
  px(g, '#c4683f', x + 1, y + 1, w - 2, h - 2);
  px(g, '#e08a5a', x, y, w, 2);
  px(g, K, x, y + 2, w, 1);
  px(g, '#5a3a22', x + 1, y, w - 2, 1);
}

function bead(g, x, y, c) {
  px(g, K, x, y, 6, 4);
  px(g, c, x + 1, y + 1, 4, 2);
}

// A squashy beanbag, 24 x 18: a wide round base with a dent where somebody has been sitting.
function beanbag(g, c, light, dark) {
  const half = [3, 5, 6, 7, 8, 9, 9, 10, 10, 11, 11, 11, 11, 11, 11, 10, 9, 7];
  half.forEach((h, y) => { px(g, K, 12 - h - 1, y, h * 2 + 2, 1); px(g, c, 12 - h, y, h * 2, 1); });
  px(g, K, 9, 0, 6, 1);
  px(g, light, 9, 2, 4, 1); px(g, light, 7, 3, 3, 2); px(g, light, 5, 6, 2, 3);
  px(g, dark, 8, 8, 9, 1); px(g, dark, 7, 9, 11, 2); px(g, dark, 9, 11, 7, 1);
  px(g, dark, 3, 14, 18, 1); px(g, dark, 3, 15, 18, 1); px(g, dark, 4, 16, 16, 1);
}

export const LETTERS = {
  A: ['.##.', '#..#', '####', '#..#', '#..#'], B: ['###.', '#..#', '###.', '#..#', '###.'],
  C: ['.###', '#...', '#...', '#...', '.###'], W: ['#...#', '#...#', '#.#.#', '##.##', '#...#'],
  O: ['.##.', '#..#', '#..#', '#..#', '.##.'], R: ['###.', '#..#', '###.', '#.#.', '#..#'],
  D: ['###.', '#..#', '#..#', '#..#', '###.'], S: ['.###', '#...', '.##.', '...#', '###.'],
  Z: ['####', '...#', '.##.', '#...', '####'], E: ['####', '#...', '###.', '#...', '####'],
};

// The letters on the magnetic letter wall: letter, x, y, colour. The engine jumbles these.
export const LETTER_WALL = [['W', 3, 4, BLUE], ['O', 10, 5, RED], ['R', 16, 4, GREEN], ['D', 22, 5, ORANGE], ['S', 25, 12, PURPLE],
  ['Z', 4, 12, YELLOW], ['A', 12, 13, TEAL], ['E', 18, 12, RED], ['B', 7, 19, PURPLE], ['C', 15, 20, BLUE], ['A', 22, 19, GREEN]];

// The album cabinet in the trophy room, in the crest's navy and gold.
const NAVY = '#17315e';
const NAVY_D = '#10213f';
const GOLD = '#f2b632';
const GOLD_D = '#b97f12';
const STAR = ['....#....', '....#....', '...###...', '#########', '.#######.', '..#####..', '..#####..', '.###.###.', '.#.....#.'];

// An unlit lamp: one for each page of the album.
function lamp(g, x, y) { px(g, K, x + 1, y, 5, 7); px(g, K, x, y + 1, 7, 5); px(g, '#6b5a45', x + 1, y + 1, 5, 5); px(g, '#857158', x + 2, y + 2, 2, 1); }

// The cabinet's carved top, with a lamp for each prize (fish has two).
function cabinetTop(g) {
  px(g, K, 3, 1, 58, 11); px(g, WOOD, 4, 2, 56, 9); px(g, WOOD_L, 4, 2, 56, 1);
  px(g, K, 0, 9, 64, 3); px(g, WOOD_L, 1, 10, 62, 1);
  [7, 18, 29, 40, 51].forEach((x) => lamp(g, x, 2));
}

// The album itself, closed and standing up, 22 x 26.
function albumClosed(g, x, y) {
  box(g, x, y, 22, 26, NAVY);
  px(g, '#2b4f8f', x + 1, y + 1, 20, 1); px(g, NAVY_D, x + 1, y + 1, 3, 24); px(g, GOLD, x + 4, y + 1, 1, 24);
  px(g, '#fbf6e9', x + 5, y + 23, 16, 2); px(g, '#d9c69a', x + 5, y + 24, 16, 1);
  px(g, GOLD, x + 18, y + 1, 3, 3); px(g, GOLD, x + 18, y + 20, 3, 3); px(g, NAVY, x + 18, y + 3, 1, 1); px(g, NAVY, x + 18, y + 20, 1, 1);
  glyph(g, STAR, x + 8, y + 7, 1, GOLD); px(g, '#ffe08a', x + 12, y + 7, 1, 3);
}

// The arcade machine, one in each room (Scott, 22 Dec 2026): a lit sign in the room's colour, a screen,
// and a control panel with a joystick and buttons.
function arcadeMachine(name, light, dark) {
  return {
    name, w: 28, h: 42,
    draw(g) {
      box(g, 1, 0, 26, 42, '#3a2a63');
      px(g, '#6a52a8', 2, 1, 2, 40);
      px(g, '#2a1d4c', 24, 1, 2, 40);
      // The sign.
      box(g, 0, 0, 28, 10, light);
      px(g, '#fff6d8', 2, 2, 24, 1);
      px(g, dark, 6, 4, 16, 3);
      [4, 23].forEach((x) => px(g, '#fff6d8', x, 5));
      // The screen: a little sky, a hill and a star.
      box(g, 4, 11, 20, 14, '#17224a');
      px(g, '#2f4d94', 5, 12, 18, 7);
      px(g, '#4cb86b', 5, 21, 18, 3); px(g, '#4cb86b', 13, 19, 7, 2);
      px(g, YELLOW, 8, 14, 1, 3); px(g, YELLOW, 7, 15, 3, 1);
      px(g, RED, 16, 16, 2, 2);
      // The control panel.
      box(g, 0, 26, 28, 7, light);
      px(g, dark, 1, 31, 26, 1);
      px(g, K, 7, 25, 1, 4); px(g, RED, 6, 23, 3, 3); px(g, '#ff9c9c', 6, 23);
      px(g, YELLOW, 15, 28, 2, 2); px(g, GREEN, 19, 28, 2, 2); px(g, BLUE, 23, 28, 2, 2);
      // The coin door.
      box(g, 9, 34, 10, 6, '#22183d');
      px(g, YELLOW, 13, 36, 2, 2);
    },
  };
}

// The house points jar in the hall (Scott, 22 Dec 2026): a glass jar of coloured marbles on a plinth.
// level: 0 (empty) to 10 (full).
export const JAR_LEVELS = 10;
function houseJar(level) {
  const MARBLES = [TEAL, '#ff7a59', '#ffc94d', '#c38bff', '#5ab4e0', '#7fd069'];
  return {
    name: `house_jar_${level}`, w: 30, h: 46,
    draw(g) {
      px(g, 'rgba(0,0,0,0.18)', 1, 43, 29, 3);
      // The plinth, with a gold plaque.
      box(g, 2, 33, 26, 12, '#ded7ea');
      px(g, '#ffffff', 3, 34, 24, 1);
      box(g, 9, 36, 12, 6, YELLOW);
      px(g, '#a87400', 12, 38, 6, 2);
      // The glass.
      rrect(g, K, 3, 6, 24, 28, 4);
      rrect(g, '#dff1fa', 4, 7, 22, 26, 3);
      // Marbles, filling from the bottom in rows.
      const top = 32 - Math.round((level / JAR_LEVELS) * 23);
      for (let row = 0, y = level ? 29 : 0; y >= top - 1; y -= 4, row++) {
        for (let i = 0; i < 5; i++) {
          const x = 5 + i * 4 + (row % 2 ? 1 : 0);
          const c = MARBLES[(i * 2 + row * 3 + (i * row) % 4) % MARBLES.length];
          px(g, K, x, y, 4, 4);
          px(g, c, x, y, 3, 3);
          px(g, '#ffffff', x, y, 1, 1);
        }
      }
      px(g, 'rgba(255,255,255,0.75)', 5, 10, 2, 17);
      // The lid.
      box(g, 5, 2, 20, 6, level >= JAR_LEVELS ? '#ffd95e' : RED);
      px(g, 'rgba(255,255,255,0.5)', 6, 3, 18, 1);
      box(g, 12, 0, 6, 3, level >= JAR_LEVELS ? '#ffd95e' : RED);
    },
  };
}

// The hall party (three days after the jar is filled): balloons, flags overhead and a table of cake.
function balloons(name, colours, sway) {
  return {
    name, w: 26, h: 42,
    draw(g) {
      px(g, 'rgba(0,0,0,0.18)', 7, 40, 12, 2);
      [[7, 9], [18, 8], [13, 15]].forEach(([x, y], i) => {
        const cx = x + (i % 2 ? -sway : sway);
        const steps = 36 - (y + 6);
        for (let k = 0; k < steps; k++) px(g, '#6a6478', Math.round(cx + ((13 - cx) * k) / steps), y + 6 + k);
      });
      [[7, 9], [18, 8], [13, 15]].forEach(([x, y], i) => {
        const cx = x + (i % 2 ? -sway : sway);
        disc(g, cx, y, 5, colours[i], K);
        px(g, colours[i], cx - 1, y + 6, 2, 1);
        px(g, 'rgba(255,255,255,0.8)', cx - 3, y - 3, 2, 2);
      });
      box(g, 9, 35, 8, 6, YELLOW);
    },
  };
}
const PARTY = [
  balloons('balloons_a0', [RED, TEAL, YELLOW], 0), balloons('balloons_a1', [RED, TEAL, YELLOW], 1),
  balloons('balloons_b0', ['#c38bff', '#ff7a59', BLUE], 0), balloons('balloons_b1', ['#c38bff', '#ff7a59', BLUE], 1),
  {
    name: 'party_flags', w: 200, h: 16,
    draw(g) {
      const COLOURS = [RED, YELLOW, TEAL, '#c38bff', '#ff7a59', BLUE];
      for (let x = 0; x < 200; x++) px(g, K, x, Math.round(5 * Math.sin((x / 200) * Math.PI)));
      for (let i = 0; i < 16; i++) {
        const x = 4 + i * 12.4 | 0;
        const y = Math.round(5 * Math.sin(((x + 4) / 200) * Math.PI)) + 1;
        for (let r = 0; r < 8; r++) { const half = 4 - Math.floor(r / 2); px(g, K, x + 4 - half - 1, y + r, half * 2 + 2); px(g, COLOURS[i % 6], x + 4 - half, y + r, half * 2); }
      }
    },
  },
  {
    name: 'party_table', w: 46, h: 32,
    draw(g) {
      px(g, 'rgba(0,0,0,0.18)', 1, 30, 44, 2);
      box(g, 0, 14, 46, 16, '#ffffff');
      for (let x = 1; x < 45; x += 6) px(g, '#ff9db4', x, 15, 3, 14);
      box(g, 0, 12, 46, 5, '#fff6e3');
      // The cake: two layers, icing and three candles.
      box(g, 14, 4, 18, 10, '#ffc4d6'); px(g, '#ffffff', 15, 5, 16, 3); px(g, RED, 17, 10, 2, 2); px(g, RED, 22, 10, 2, 2); px(g, RED, 27, 10, 2, 2);
      [17, 22, 27].forEach((x) => { px(g, BLUE, x, 1, 2, 4); px(g, YELLOW, x, 0, 2, 1); });
      // Cups and a plate of biscuits.
      box(g, 3, 8, 5, 6, TEAL); box(g, 8, 8, 5, 6, '#ff7a59');
      box(g, 34, 11, 10, 3, '#dfe6f2'); px(g, '#c98f4f', 35, 9, 3, 2); px(g, '#c98f4f', 39, 9, 3, 2);
    },
  },
];

export const DRAWN = [
  // An empty artwork frame for the hall walls.
  {
    name: 'art_frame', w: 22, h: 18,
    draw(g) {
      box(g, 0, 0, 22, 18, GOLD);
      px(g, '#fff3b0', 1, 1, 20, 1);
      box(g, 3, 3, 16, 12, '#f7f3ea', GOLD_D);
    },
  },
  // The family photo frame in every dorm: a tiny version of the drawing it opens.
  {
    name: 'photo_frame', w: 14, h: 16,
    draw(g) {
      box(g, 0, 0, 14, 16, GOLD);
      box(g, 2, 2, 10, 12, '#f7f3ea', GOLD_D);
      // Red hat with a white band, brown hair, face, red and green clothes, two presents.
      px(g, '#d9432f', 6, 3, 2, 1); px(g, '#d9432f', 5, 4, 4, 2);
      px(g, '#ffffff', 4, 6, 6, 1);
      px(g, '#4a2a18', 4, 7, 6, 1);
      px(g, '#e29a4a', 5, 8, 4, 2); px(g, '#3b3b44', 5, 8); px(g, '#3b3b44', 8, 8);
      px(g, '#d9432f', 6, 10, 2, 1); px(g, '#3f9a4d', 5, 11, 4, 1);
      px(g, '#e29a4a', 6, 12, 2, 1);
      px(g, '#d94f8c', 3, 10, 2, 2); px(g, '#ee8a3c', 9, 9, 2, 3);
    },
  },
  // The second family picture, on the other side of the mirror: a small wand and sparkle.
  {
    name: 'photo_frame_2', w: 14, h: 16,
    draw(g) {
      box(g, 0, 0, 14, 16, GOLD);
      box(g, 2, 2, 10, 12, '#f7f3ea', GOLD_D);
      px(g, '#9ddba0', 4, 3, 5, 5); px(g, '#9ddba0', 3, 4, 7, 3);
      px(g, '#ffffff', 6, 4, 1, 3); px(g, '#ffffff', 5, 5, 3, 1);
      px(g, '#4a2a18', 7, 8); px(g, '#4a2a18', 8, 9); px(g, '#4a2a18', 9, 10, 1, 2);
    },
  },
  ...PARTY,
  ...Array.from({ length: JAR_LEVELS + 1 }, (_, level) => houseJar(level)),
  arcadeMachine('arcade_maths', TEAL, '#0f6f66'),
  arcadeMachine('arcade_english', '#ff7a59', '#a8371c'),
  arcadeMachine('arcade_science', '#ffc94d', '#a87400'),
  arcadeMachine('arcade_hall', '#c38bff', '#5d2f96'),
  // The Maths board: a wide class blackboard with the four operation signs, the one place that
  // opens all the Maths learning (Topic practice, Times tables, Quick-fire, Word problems).
  {
    name: 'maths_board', w: 192, h: 32,
    draw(g) {
      box(g, 0, 0, 192, 29, WOOD_D);
      px(g, WOOD, 1, 1, 190, 1);
      px(g, BOARD, 4, 4, 184, 18);
      px(g, '#1d382d', 4, 4, 184, 1);
      const signs = [
        [['..#..', '..#..', '#####', '..#..', '..#..'], YELLOW],
        [['.....', '.....', '#####', '.....', '.....'], '#f0a0b8'],
        [['#...#', '.#.#.', '..#..', '.#.#.', '#...#'], '#9fe3a0'],
        [['..#..', '.....', '#####', '.....', '..#..'], '#9fd3f5'],
      ];
      signs.forEach(([rows, c], i) => glyph(g, rows, 22 + i * 32, 5, 3, c));
      // Chalk scribbles either side, and a number line along the bottom of the board.
      px(g, CREAM, 8, 8, 8, 1); px(g, CREAM, 8, 12, 5, 1); px(g, CREAM, 8, 16, 9, 1);
      px(g, CREAM, 156, 8, 24, 1); px(g, CREAM, 156, 12, 18, 1); px(g, CREAM, 156, 16, 22, 1);
      // Chalk tray with chalk and a duster.
      px(g, WOOD, 4, 22, 184, 4);
      px(g, CREAM, 90, 22, 6, 2); px(g, '#f0a0b8', 99, 22, 4, 2); px(g, '#9fd3f5', 106, 22, 4, 2);
      px(g, K, 150, 21, 10, 3); px(g, '#8a7a66', 151, 21, 8, 2);
    },
  },
  // The big class blackboard with a number line underneath (the sticker total goes here later).
  {
    name: 'big_board', w: 96, h: 32,
    draw(g) {
      box(g, 0, 0, 96, 22, WOOD_D);
      px(g, WOOD, 1, 1, 94, 1);
      px(g, BOARD, 3, 3, 90, 15);
      px(g, '#1d382d', 3, 3, 90, 1);
      px(g, CREAM, 8, 7, 14, 1); px(g, CREAM, 8, 11, 22, 1); px(g, CREAM, 8, 14, 10, 1);
      px(g, CREAM, 62, 6, 1, 6); px(g, CREAM, 59, 9, 7, 1);
      px(g, CREAM, 72, 7, 8, 1); px(g, CREAM, 72, 12, 8, 1);
      px(g, WOOD, 3, 18, 90, 3);
      px(g, CREAM, 40, 18, 5, 2); px(g, '#f0a0b8', 48, 18, 3, 2);
      // Number line.
      box(g, 2, 24, 92, 8, CREAM);
      px(g, K, 5, 28, 86, 1);
      const cols = [RED, BLUE, YELLOW, GREEN, ORANGE, PURPLE];
      for (let i = 0; i <= 10; i++) px(g, i % 5 === 0 ? RED : cols[i % cols.length], 5 + i * 8 + (i === 10 ? 0 : 0), 25, 2, 6);
    },
  },
  // Times table poster: a colourful grid on cream paper.
  {
    name: 'poster_times', w: 16, h: 22,
    draw(g) {
      box(g, 0, 0, 16, 22, CREAM);
      px(g, TEAL, 2, 2, 12, 3);
      const pal = ['#f7c6c0', '#c9e6f7', '#fbe6a6', '#cdeccb'];
      for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) {
        px(g, pal[(i + j) % 4], 2 + i * 4, 7 + j * 4, 3, 3);
        px(g, K, 3 + i * 4, 8 + j * 4, 1, 1);
      }
    },
  },
  // Round wall clock.
  {
    name: 'clock_wall', w: 14, h: 14,
    draw(g) {
      disc(g, 7, 7, 6.4, CREAM, K);
      px(g, K, 7, 2, 1, 1); px(g, K, 7, 11, 1, 1); px(g, K, 2, 7, 1, 1); px(g, K, 11, 7, 1, 1);
      // No hands here: the world engine draws them live, showing the real time.
    },
  },
  // Station boards and units.
  {
    name: 'st_number', w: 64, h: 28,
    draw(g) {
      box(g, 0, 0, 64, 28, WOOD_D);
      px(g, CREAM, 2, 2, 60, 24);
      px(g, TEAL, 2, 2, 60, 5);
      px(g, K, 3, 3, 1, 1);
      [[13, [RED, RED]], [31, [BLUE, BLUE, BLUE]], [49, [YELLOW]]].forEach(([x, cs]) => {
        px(g, K, x, 9, 1, 15);
        cs.forEach((c, i) => bead(g, x - 2, 10 + i * 4, c));
      });
      px(g, WOOD, 4, 23, 56, 2);
    },
  },
  {
    name: 'st_fractions', w: 64, h: 28,
    draw(g) {
      box(g, 0, 0, 64, 28, WOOD_D);
      px(g, CREAM, 2, 2, 60, 24);
      disc(g, 17, 14, 9, YELLOW, K);
      disc(g, 17, 14, 7, YELLOW, '#c98f4f');
      px(g, WOOD_D, 17, 7, 1, 14); px(g, WOOD_D, 10, 14, 14, 1);
      for (let i = -5; i <= 5; i++) { px(g, WOOD_D, 17 + i, 14 + i); px(g, WOOD_D, 17 + i, 14 - i); }
      px(g, RED, 14, 10, 2, 2); px(g, RED, 20, 17, 2, 2); px(g, GREEN, 13, 17, 2, 2); px(g, RED, 21, 11, 2, 2);
      // A missing slice.
      for (let y = 5; y < 14; y++) for (let x = 18; x < 27; x++) if (x - 17 >= (13 - y) && y < 14 && Math.hypot(x - 17, y - 14) <= 8.5 && x - 17 > 0) px(g, CREAM, x, y);
      box(g, 34, 5, 26, 18, RED);
      // The sign reads 1/4.
      glyph(g, ['.#.', '##.', '.#.', '.#.', '###'], 37, 8, 2, CREAM);
      glyph(g, ['..#', '..#', '.#.', '#..', '#..'], 44, 8, 2, CREAM);
      glyph(g, ['#.#', '#.#', '###', '..#', '..#'], 50, 8, 2, CREAM);
    },
  },
  {
    name: 'st_addsub', w: 32, h: 30,
    draw(g) {
      box(g, 0, 13, 32, 17, WOOD);
      px(g, WOOD_L, 1, 14, 30, 3);
      box(g, 3, 2, 13, 12, '#8fa3b5');
      px(g, '#5fd1a3', 5, 4, 9, 3);
      for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) px(g, CREAM, 5 + i * 3, 8 + j * 3, 2, 2);
      disc(g, 21, 12, 2, YELLOW, K); disc(g, 26, 12, 2, YELLOW, K); disc(g, 24, 9, 2, '#d8d8e0', K);
      box(g, 20, 1, 11, 6, CREAM);
      px(g, RED, 22, 3, 3, 1); px(g, RED, 23, 2, 1, 3);
      px(g, BLUE, 27, 4, 3, 1);
    },
  },
  {
    name: 'st_muldiv', w: 32, h: 30,
    draw(g) {
      box(g, 1, 0, 30, 22, WOOD_D);
      px(g, BOARD, 3, 2, 26, 18);
      const cs = [CREAM, CREAM, YELLOW, CREAM, '#8fd3f4'];
      for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) { px(g, K, 5 + i * 5, 4 + j * 5, 4, 4); px(g, cs[(i + j) % 5], 5 + i * 5, 4 + j * 5, 3, 3); }
      px(g, K, 4, 22, 3, 8); px(g, WOOD, 5, 22, 1, 7);
      px(g, K, 25, 22, 3, 8); px(g, WOOD, 26, 22, 1, 7);
    },
  },
  {
    name: 'st_measure', w: 32, h: 30,
    draw(g) {
      box(g, 0, 14, 32, 16, WOOD);
      px(g, WOOD_L, 1, 15, 30, 3);
      // Scales.
      px(g, K, 9, 4, 1, 10); px(g, K, 5, 4, 9, 1); px(g, K, 6, 13, 7, 1);
      box(g, 2, 8, 6, 3, '#d8d8e0'); box(g, 11, 8, 6, 3, '#d8d8e0');
      px(g, K, 5, 5, 1, 3); px(g, K, 13, 5, 1, 3);
      // Ruler.
      box(g, 18, 18, 12, 5, YELLOW);
      for (let i = 0; i < 5; i++) px(g, K, 20 + i * 2, 19, 1, i % 2 ? 2 : 3);
      // Little clock.
      disc(g, 24, 8, 5, CREAM, K);
      px(g, RED, 24, 5, 1, 3); px(g, K, 24, 8, 3, 1);
    },
  },
  {
    name: 'st_shape', w: 32, h: 30,
    draw(g) {
      box(g, 0, 0, 32, 30, WOOD_D);
      px(g, CREAM, 2, 2, 28, 26);
      px(g, WOOD, 2, 15, 28, 2);
      // Top shelf: triangle, square, circle.
      for (let i = 0; i < 6; i++) px(g, RED, 5 + (5 - i), 6 + i, 1 + i * 2, 1);
      px(g, K, 4, 12, 14, 1);
      px(g, BLUE, 14, 7, 6, 6); px(g, K, 14, 7, 6, 1); px(g, K, 14, 12, 6, 1);
      disc(g, 24, 10, 3, YELLOW, K);
      // Bottom shelf: a small bar chart.
      [[5, 5, GREEN], [11, 8, ORANGE], [17, 4, PURPLE], [23, 9, TEAL]].forEach(([x, h, c]) => {
        px(g, K, x, 26 - h, 5, h); px(g, c, x + 1, 27 - h, 3, h - 1);
      });
    },
  },
  // The times tables machine: a small arcade style cabinet.
  {
    name: 'machine_tables', w: 32, h: 30,
    draw(g) {
      box(g, 2, 0, 28, 30, '#3b4a8a');
      px(g, TEAL, 4, 1, 24, 3);
      box(g, 5, 5, 22, 11, '#14202e');
      [[8, 8], [14, 8], [20, 8], [8, 12], [14, 12], [20, 12]].forEach(([x, y]) => px(g, '#5fe08a', x, y, 3, 2));
      px(g, CREAM, 15, 9, 1, 1);
      box(g, 5, 18, 22, 6, WOOD_L);
      px(g, RED, 8, 20, 3, 2); px(g, BLUE, 14, 20, 3, 2); px(g, YELLOW, 20, 20, 3, 2);
      px(g, K, 13, 26, 6, 2);
    },
  },
  {
    name: 'cubes', w: 16, h: 14,
    draw(g) {
      [[1, 8, RED], [6, 8, BLUE], [11, 8, YELLOW], [3, 3, GREEN], [8, 3, ORANGE]].forEach(([x, y, c]) => box(g, x, y, 5, 5, c));
    },
  },
  {
    name: 'abacus', w: 22, h: 20,
    draw(g) {
      box(g, 0, 0, 22, 18, WOOD_D);
      px(g, CREAM, 2, 2, 18, 14);
      [4, 8, 12].forEach((y, r) => {
        px(g, K, 3, y, 16, 1);
        const c = [RED, BLUE, YELLOW][r];
        for (let i = 0; i < 4; i++) px(g, c, 4 + i * 3, y - 1, 2, 3);
        for (let i = 0; i < 2; i++) px(g, K, 14 + i * 2, y - 1, 1, 3);
      });
      px(g, K, 2, 18, 3, 2); px(g, K, 17, 18, 3, 2);
    },
  },
  {
    name: 'coat_rack', w: 16, h: 30,
    draw(g) {
      px(g, K, 7, 0, 2, 27);
      px(g, WOOD, 7, 1, 1, 25);
      px(g, K, 3, 27, 10, 3); px(g, WOOD_D, 4, 28, 8, 1);
      box(g, 1, 5, 6, 11, RED); px(g, YELLOW, 3, 8, 2, 2);
      box(g, 9, 4, 6, 9, BLUE);
      box(g, 10, 14, 5, 7, GREEN); px(g, K, 11, 13, 3, 1);
    },
  },
  // A rug with a number grid (like a hundred square).
  {
    name: 'rug_numbers', w: 64, h: 48,
    draw(g) {
      px(g, 'rgba(60, 40, 20, 0.28)', 2, 46, 62, 2);
      px(g, 'rgba(60, 40, 20, 0.28)', 62, 2, 2, 44);
      box(g, 0, 0, 62, 46, TEAL);
      px(g, '#1f9c90', 2, 2, 58, 42);
      const pal = ['#f7c6c0', '#c9e6f7', '#fbe6a6', '#cdeccb', '#e3d2f5'];
      for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) {
        px(g, pal[(i + j * 2) % 5], 4 + i * 9, 4 + j * 8, 8, 7);
        px(g, K, 6 + i * 9, 6 + j * 8, 2, 3);
      }
    },
  },
  // A window in the left side wall (the wall is a thin strip seen edge on): frame and glass,
  // drawn in the right hand part of the tile where the wall edge is.
  {
    name: 'window_side', w: 16, h: 32,
    draw(g) {
      px(g, K, 9, 1, 7, 30);
      px(g, CREAM, 10, 2, 5, 28);
      px(g, '#a9d8f2', 11, 3, 3, 12);
      px(g, '#a9d8f2', 11, 17, 3, 12);
      px(g, '#e4f5ff', 11, 3, 1, 5);
      px(g, '#e4f5ff', 11, 17, 1, 5);
    },
  },
  // A little standing sign for the games corner: a board with a joystick on it.
  {
    name: 'sign_games', w: 14, h: 22,
    draw(g) {
      px(g, WOOD_D, 6, 12, 2, 10);
      px(g, K, 3, 20, 8, 2);
      box(g, 0, 0, 14, 13, PURPLE);
      px(g, '#ff5fd2', 1, 1, 12, 1);
      px(g, K, 4, 8, 6, 3); px(g, '#3a2a63', 5, 9, 4, 1);
      px(g, K, 6, 4, 2, 4);
      disc(g, 7, 4, 1, RED, K);
      px(g, YELLOW, 10, 9, 1, 1);
    },
  },
  // The owl teacher: a brown owl with a cream tummy, big eyes and a mortarboard hat.
  // The engine makes her blink now and then (eyes at x 5 and 10, y 9).
  {
    name: 'owl_teacher', w: 16, h: 22,
    draw(g) {
      const BROWN = '#8a5a34';
      const BROWN_D = '#6b4426';
      // Hat.
      px(g, K, 2, 1, 12, 3); px(g, '#3a3340', 3, 2, 10, 1);
      px(g, K, 5, 4, 6, 2);
      px(g, YELLOW, 13, 3, 1, 4); px(g, YELLOW, 12, 7, 2, 1);
      // Body and wings.
      for (let y = 5; y < 21; y++) {
        const half = y < 8 ? 5 : y < 18 ? 6 : 5;
        px(g, K, 8 - half - 1, y, half * 2 + 2, 1);
        px(g, BROWN, 8 - half, y, half * 2, 1);
      }
      px(g, BROWN_D, 2, 11, 2, 7); px(g, BROWN_D, 12, 11, 2, 7);
      // Tummy with little feather marks.
      px(g, CREAM, 5, 12, 6, 7);
      px(g, '#d9c9a8', 6, 14, 1, 1); px(g, '#d9c9a8', 9, 14, 1, 1); px(g, '#d9c9a8', 7, 16, 1, 1); px(g, '#d9c9a8', 10, 17, 1, 1);
      // Eyes and beak.
      disc(g, 5, 9, 2, CREAM, K);
      disc(g, 11, 9, 2, CREAM, K);
      px(g, K, 5, 9, 1, 1); px(g, K, 11, 9, 1, 1);
      px(g, ORANGE, 7, 11, 2, 2); px(g, '#c45f1e', 7, 12, 2, 1);
      // Feet.
      px(g, ORANGE, 5, 21, 2, 1); px(g, ORANGE, 9, 21, 2, 1);
    },
  },
  // The pupils' work board: an empty cork board with a red header strip and six pin marks.
  // The engine pins a certificate in each place the child has earned (see setPins in engine.js).
  {
    name: 'work_board', w: 40, h: 28,
    draw(g) {
      box(g, 0, 0, 40, 28, WOOD_D);
      px(g, WOOD, 1, 1, 38, 1);
      px(g, '#c99a5e', 2, 2, 36, 24);
      for (let i = 0; i < 40; i++) px(g, '#b5854b', 3 + ((i * 7) % 34), 6 + ((i * 11) % 19), 1, 1);
      px(g, RED, 4, 3, 32, 3);
      px(g, CREAM, 6, 4, 6, 1); px(g, CREAM, 14, 4, 10, 1); px(g, CREAM, 26, 4, 8, 1);
      for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) px(g, '#9c7040', 8 + c * 11, 9 + r * 9, 2, 1);
    },
  },

  // ---- the English library (app/english-room-design.md) ----
  // The English board: same size and frame as the Maths and Science boards, with ABC, an open
  // book, speech marks and a pencil in chalk colours. Opens all the English learning.
  {
    name: 'english_board', w: 192, h: 32,
    draw(g) {
      box(g, 0, 0, 192, 29, WOOD_D);
      px(g, WOOD, 1, 1, 190, 1);
      px(g, BOARD, 4, 4, 184, 18);
      px(g, '#1d382d', 4, 4, 184, 1);
      glyph(g, LETTERS.A, 14, 6, 3, '#f0a0b8');
      glyph(g, LETTERS.B, 30, 6, 3, YELLOW);
      glyph(g, LETTERS.C, 46, 6, 3, '#9fd3f5');
      // Open book.
      glyph(g, ['.####...####.', '#....#.#....#', '#.##..#..##.#', '#.....#.....#', '#.##..#..##.#', '#.....#.....#', '.####.#.####.', '.....###.....'], 78, 5, 2, CREAM);
      // Speech marks round a chalk line.
      glyph(g, ['..#...#', '.#...#.', '###.###', '###.###'], 112, 7, 2, '#9fe3a0');
      glyph(g, ['###.###', '###.###', '.#...#.', '#...#..'], 146, 7, 2, '#9fe3a0');
      px(g, CREAM, 129, 13, 14, 1); px(g, CREAM, 129, 17, 10, 1);
      // Pencil.
      for (let i = 0; i < 10; i++) { px(g, i < 2 ? '#f0a0b8' : i > 7 ? CREAM : YELLOW, 180 - i, 6 + i, 3, 3); }
      px(g, CREAM, 162, 19, 8, 1);
      px(g, WOOD, 4, 22, 184, 4);
      px(g, CREAM, 90, 22, 6, 2); px(g, '#f0a0b8', 99, 22, 4, 2); px(g, '#9fd3f5', 106, 22, 4, 2);
      px(g, K, 150, 21, 10, 3); px(g, '#8a7a66', 151, 21, 8, 2);
    },
  },
  // Mr Inkwell, the English teacher: a purple octopus in round glasses and a bow tie, with a
  // pencil in one arm, an open book in another and a wave from a third.
  {
    name: 'mr_inkwell', w: 30, h: 28,
    draw(g) {
      const P = '#9a63d4'; const PL = '#b98ae8'; const PD = '#7446ad';
      const arm = (pts) => {
        pts.forEach(([x, y]) => px(g, K, x - 1, y - 1, 4, 4));
        pts.forEach(([x, y]) => px(g, P, x, y, 2, 2));
      };
      // Raised arms, then the arms he stands on.
      arm([[8, 17], [6, 17], [4, 16], [3, 14], [3, 12]]);
      arm([[20, 17], [22, 17], [24, 16], [25, 15]]);
      arm([[9, 20], [7, 21], [5, 23], [3, 24], [1, 23]]);
      arm([[19, 20], [21, 21], [23, 23], [25, 24], [27, 23]]);
      arm([[11, 21], [10, 23], [8, 25]]);
      arm([[17, 21], [18, 23], [20, 25]]);
      arm([[13, 22], [13, 24], [12, 25]]);
      arm([[15, 22], [15, 24], [16, 25]]);
      // Head.
      const half = [4, 6, 7, 8, 8, 9, 9, 9, 9, 9, 9, 9, 8, 8, 7, 7, 6, 6, 6, 6, 5];
      half.forEach((h, y) => { px(g, K, 15 - h - 1, y + 1, h * 2 + 2, 1); });
      px(g, K, 11, 0, 8, 1);
      half.forEach((h, y) => { px(g, P, 15 - h, y + 1, h * 2, 1); });
      px(g, PL, 10, 3, 4, 1); px(g, PL, 9, 4, 2, 3); px(g, PD, 20, 4, 2, 2); px(g, PD, 18, 2, 1, 1);
      px(g, P, 13, 22, 4, 3); px(g, P, 10, 20, 10, 2);
      // Glasses and eyes.
      disc(g, 11, 10, 3, '#ffffff', K); disc(g, 19, 10, 3, '#ffffff', K);
      px(g, K, 14, 10, 2, 1);
      px(g, K, 11, 10, 2, 2); px(g, K, 18, 10, 2, 2); px(g, '#ffffff', 11, 10, 1, 1); px(g, '#ffffff', 18, 10, 1, 1);
      // Cheeks and smile.
      px(g, '#f0a0b8', 8, 14, 2, 1); px(g, '#f0a0b8', 20, 14, 2, 1);
      px(g, K, 13, 14, 1, 1); px(g, K, 14, 15, 2, 1); px(g, K, 16, 14, 1, 1);
      // Bow tie.
      px(g, K, 10, 17, 10, 4); px(g, ORANGE, 11, 18, 3, 2); px(g, ORANGE, 16, 18, 3, 2); px(g, YELLOW, 14, 18, 2, 2);
      // Pencil (left) and open book (right).
      px(g, K, 2, 2, 4, 11); px(g, YELLOW, 3, 5, 2, 7); px(g, CREAM, 3, 3, 2, 2); px(g, K, 3, 2, 2, 1); px(g, '#f0a0b8', 3, 11, 2, 1);
      px(g, K, 22, 9, 8, 7); px(g, RED, 23, 14, 6, 1); px(g, CREAM, 23, 10, 3, 4); px(g, CREAM, 27, 10, 2, 4); px(g, '#b8b0a0', 23, 12, 2, 1); px(g, '#b8b0a0', 27, 12, 2, 1);
    },
  },
  // A giant red typewriter on a table, with paper sticking out of the top.
  {
    name: 'typewriter', w: 32, h: 31,
    draw(g) {
      table(g, 0, 19, 32, 12);
      box(g, 9, 0, 14, 10, '#ffffff'); px(g, '#9a94a8', 11, 3, 9, 1); px(g, '#9a94a8', 11, 5, 7, 1);
      box(g, 4, 7, 24, 4, '#4a4458'); px(g, K, 2, 8, 2, 2); px(g, K, 28, 8, 2, 2);
      box(g, 3, 10, 26, 11, RED); px(g, '#f58a78', 4, 11, 24, 1); px(g, '#b83a2b', 4, 19, 24, 1);
      for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++) px(g, CREAM, 6 + i * 3 - (r ? 0 : 0), 13 + r * 3, 2, 2);
    },
  },
  // The magnetic letter wall: a white board covered in colourful letters.
  {
    name: 'letter_wall', w: 32, h: 28,
    draw(g) {
      box(g, 0, 0, 32, 28, '#8f8a9c'); px(g, '#f7f9fc', 2, 2, 28, 24); px(g, '#dfe6f0', 2, 25, 28, 1);
      LETTER_WALL.forEach(([l, x, y, c]) => glyph(g, LETTERS[l], x, y, 1, c));
    },
  },
  // The reading nook's big window: sky, clouds and treetops.
  {
    name: 'window_big', w: 78, h: 29,
    draw(g) {
      box(g, 0, 0, 78, 29, CREAM);
      px(g, '#a9d8f2', 3, 3, 72, 21);
      for (const [x, y, w] of [[9, 7, 10], [44, 6, 12], [62, 10, 8]]) { px(g, '#ffffff', x, y, w, 3); px(g, '#ffffff', x + 2, y - 2, w - 5, 2); }
      for (const [x, r] of [[6, 5], [16, 4], [27, 6], [38, 4], [49, 6], [60, 5], [70, 5]]) {
        for (let y = 24 - r; y < 24; y++) { const h = Math.round(Math.sqrt(r * r - (24 - y - 1) ** 2)) + 1; px(g, '#57a860', Math.max(3, x - h), y, Math.min(75, x + h) - Math.max(3, x - h), 1); }
        px(g, '#7cc47e', x - 1, 25 - r, 3, 1);
      }
      for (const x of [21, 39, 57]) { px(g, K, x - 1, 3, 1, 21); px(g, CREAM, x, 3, 2, 21); px(g, K, x + 2, 3, 1, 21); }
      px(g, K, 2, 24, 74, 1); px(g, '#d9d2c0', 1, 27, 76, 1);
    },
  },
  { name: 'beanbag_red', w: 24, h: 18, draw(g) { beanbag(g, '#ff7a59', '#ffad96', '#d95a3c'); } },
  { name: 'beanbag_yellow', w: 24, h: 18, draw(g) { beanbag(g, '#f6c945', '#ffe694', '#d0a028'); } },
  { name: 'beanbag_teal', w: 24, h: 18, draw(g) { beanbag(g, '#2ec4b6', '#8ae6dc', '#1f9a8f'); } },
  // The dorm's own: the same, but not on the theme colour list (accent-tint.js), so it stays teal.
  { name: 'beanbag_teal_plain', w: 24, h: 18, draw(g) { beanbag(g, '#2ec4b6', '#8ae6dc', '#1f9a8f'); } },
  // A round rainbow rug for the reading nook.
  {
    name: 'rug_rainbow', w: 80, h: 60,
    draw(g) {
      const rings = [[K, 1], ['#f3836b', 0.975], ['#f7b267', 0.83], ['#f7dc7f', 0.68], ['#9bd89c', 0.53], ['#8cc9ee', 0.38], ['#b99be0', 0.22]];
      for (let y = 0; y < 60; y++) for (let x = 0; x < 80; x++) {
        const d = Math.hypot((x - 39.5) / 40, (y - 29.5) / 30);
        for (let i = rings.length - 1; i >= 0; i--) if (d <= rings[i][1]) { px(g, rings[i][0], x, y); break; }
      }
    },
  },
  // ---- the Science lab (app/science-room-design.md) ----
  // The Science board: a wide blackboard with a flask, a planet, a leaf and a lightning bolt in
  // chalk colours. It will open all the Science learning (wired in a later step).
  {
    name: 'science_board', w: 192, h: 32,
    draw(g) {
      box(g, 0, 0, 192, 29, WOOD_D);
      px(g, WOOD, 1, 1, 190, 1);
      px(g, BOARD, 4, 4, 184, 18);
      px(g, '#1d382d', 4, 4, 184, 1);
      const icons = [
        [['..###..', '...#...', '...#...', '..#.#..', '.#...#.', '#.###.#', '#######'], '#9fe3a0'],
        [['.......##', '...###.#.', '..#####..', '.#######.', '..#####..', '.#.###...', '##.......'], YELLOW],
        [['....###', '..#####', '.####.#', '.###.##', '.#.####', '..###..', '#......'], '#9fe3a0'],
        [['...##', '..##.', '.##..', '#####', '..##.', '.##..', '##...'], '#9fd3f5'],
      ];
      icons.forEach(([rows, c], i) => glyph(g, rows, 40 + i * 34, 6, 2, c));
      // A little atom on the left and chalk notes on the right.
      px(g, CREAM, 10, 12, 17, 1); px(g, CREAM, 18, 6, 1, 13);
      px(g, CREAM, 12, 8, 2, 1); px(g, CREAM, 22, 16, 2, 1); px(g, CREAM, 12, 16, 2, 1); px(g, CREAM, 22, 8, 2, 1);
      disc(g, 18, 12, 1, '#f0a0b8');
      px(g, CREAM, 166, 8, 16, 1); px(g, CREAM, 166, 12, 12, 1); px(g, CREAM, 166, 16, 14, 1);
      // Chalk tray with chalk and a duster.
      px(g, WOOD, 4, 22, 184, 4);
      px(g, CREAM, 90, 22, 6, 2); px(g, '#9fe3a0', 99, 22, 4, 2); px(g, YELLOW, 106, 22, 4, 2);
      px(g, K, 150, 21, 10, 3); px(g, '#8a7a66', 151, 21, 8, 2);
    },
  },
  // A window in the RIGHT side wall (mirror of window_side), drawn in the left part of the tile.
  {
    name: 'window_side_r', w: 16, h: 32,
    draw(g) {
      px(g, K, 0, 1, 7, 30);
      px(g, CREAM, 1, 2, 5, 28);
      px(g, '#a9d8f2', 2, 3, 3, 12);
      px(g, '#a9d8f2', 2, 17, 3, 12);
      px(g, '#e4f5ff', 4, 3, 1, 5);
      px(g, '#e4f5ff', 4, 17, 1, 5);
    },
  },
  // A greenhouse glass panel seen edge on: a green metal post with glass, two tiles tall.
  {
    name: 'glass_wall', w: 16, h: 32,
    draw(g) {
      px(g, '#2f5d46', 5, 0, 6, 31);
      px(g, '#bfe6dc', 6, 2, 4, 27);
      px(g, '#e8fbf6', 6, 3, 1, 9);
      px(g, '#2f5d46', 5, 15, 6, 2);
      px(g, K, 4, 30, 8, 2);
    },
  },
  // Odd plants for the lab: a cactus, a Venus flytrap, a giant spotted mushroom, a pitcher plant.
  {
    name: 'cactus', w: 14, h: 22,
    draw(g) {
      pot(g, 2, 15, 10, 7);
      px(g, K, 5, 1, 5, 15); px(g, '#4c9a52', 6, 2, 3, 14); px(g, '#7cc26f', 6, 2, 1, 13);
      px(g, K, 1, 5, 4, 3); px(g, K, 1, 3, 3, 3); px(g, '#4c9a52', 2, 4, 1, 3); px(g, '#4c9a52', 2, 6, 3, 1);
      px(g, K, 10, 7, 3, 3); px(g, K, 11, 5, 3, 3); px(g, '#4c9a52', 12, 6, 1, 3); px(g, '#4c9a52', 10, 8, 2, 1);
      px(g, '#ff7ab6', 6, 0, 3, 1);
      px(g, '#d8f0b0', 7, 5, 1, 1); px(g, '#d8f0b0', 8, 9, 1, 1); px(g, '#d8f0b0', 7, 12, 1, 1);
    },
  },
  {
    name: 'flytrap', w: 16, h: 20,
    draw(g) {
      pot(g, 3, 13, 10, 7);
      px(g, '#4c9a52', 7, 6, 1, 7); px(g, '#4c9a52', 4, 9, 1, 4); px(g, '#4c9a52', 11, 8, 1, 5);
      const jaw = (x, y) => {
        px(g, K, x, y, 6, 5);
        px(g, '#7cc26f', x + 1, y + 1, 4, 1);
        px(g, '#d94a4a', x + 1, y + 2, 4, 1);
        px(g, '#7cc26f', x + 1, y + 3, 4, 1);
        px(g, CREAM, x, y + 1, 1, 1); px(g, CREAM, x + 5, y + 1, 1, 1); px(g, CREAM, x, y + 3, 1, 1); px(g, CREAM, x + 5, y + 3, 1, 1);
      };
      jaw(5, 1); jaw(1, 5); jaw(9, 4);
    },
  },
  {
    name: 'mushroom', w: 16, h: 24,
    draw(g) {
      px(g, K, 5, 11, 6, 12); px(g, CREAM, 6, 11, 4, 11); px(g, '#ddd3c0', 9, 12, 1, 10);
      px(g, K, 4, 21, 8, 3); px(g, '#6b4a2f', 5, 22, 6, 1);
      px(g, K, 1, 4, 14, 8); px(g, K, 3, 2, 10, 2); px(g, K, 5, 1, 6, 1);
      px(g, '#d93b3b', 2, 5, 12, 6); px(g, '#d93b3b', 4, 3, 8, 2); px(g, '#d93b3b', 6, 2, 4, 1);
      px(g, '#f06a5a', 5, 3, 3, 1);
      px(g, CREAM, 4, 5, 2, 2); px(g, CREAM, 9, 4, 2, 1); px(g, CREAM, 11, 7, 2, 2); px(g, CREAM, 7, 8, 2, 1); px(g, CREAM, 3, 9, 1, 1);
      px(g, '#c9bba3', 2, 11, 12, 1);
    },
  },
  {
    name: 'pitcher_plant', w: 14, h: 22,
    draw(g) {
      pot(g, 2, 15, 10, 7);
      px(g, '#4c9a52', 4, 4, 1, 11); px(g, '#4c9a52', 9, 6, 1, 9);
      const cup = (x, y, c) => {
        px(g, K, x, y, 5, 8);
        px(g, c, x + 1, y + 1, 3, 6);
        px(g, '#3b1f3a', x + 1, y + 1, 3, 1);
        px(g, '#7cc26f', x + 1, y + 6, 3, 1);
      };
      cup(1, 2, '#a64ca6'); cup(8, 5, '#c0679a');
      px(g, '#7cc26f', 5, 9, 3, 2);
    },
  },

  // Dr Axel, the Science lab's resident: a pink axolotl in a white lab coat with goggles pushed
  // up on his head and frilly gills either side. Blinks like Professor Hoot (engine.js).
  {
    name: 'dr_axel', w: 16, h: 22,
    draw(g) {
      const PINK = '#f4a6c0';
      const PINK_D = '#e0608a';
      // Gills: three frills each side of the head.
      for (const [x, y] of [[0, 3], [0, 6], [1, 9], [14, 3], [14, 6], [13, 9]]) {
        px(g, K, x, y, 2, 2); px(g, PINK_D, x, y, 1, 1);
      }
      // Head.
      px(g, K, 2, 2, 12, 10); px(g, K, 3, 1, 10, 1); px(g, K, 3, 12, 10, 1);
      px(g, PINK, 3, 2, 10, 10);
      px(g, '#fbd0de', 4, 3, 3, 1);
      // Goggles on his forehead.
      px(g, '#3a3340', 3, 3, 10, 1);
      px(g, K, 4, 2, 3, 3); px(g, '#8fe3f2', 5, 3, 1, 1);
      px(g, K, 9, 2, 3, 3); px(g, '#8fe3f2', 10, 3, 1, 1);
      // Eyes, cheeks and a smile.
      px(g, K, 5, 6, 2, 2); px(g, K, 9, 6, 2, 2);
      px(g, '#ffffff', 5, 6, 1, 1); px(g, '#ffffff', 9, 6, 1, 1);
      px(g, '#f27aa0', 3, 9, 2, 1); px(g, '#f27aa0', 11, 9, 2, 1);
      px(g, K, 7, 9, 2, 1); px(g, K, 6, 8, 1, 1); px(g, K, 9, 8, 1, 1);
      // Lab coat with a pink front, a pocket and a pen.
      px(g, K, 3, 12, 10, 9);
      px(g, '#ffffff', 4, 13, 8, 7);
      px(g, PINK, 7, 13, 2, 7);
      px(g, '#d6dde6', 4, 19, 8, 1);
      px(g, '#d6dde6', 9, 15, 2, 2); px(g, '#4a7bd8', 10, 14, 1, 2);
      // Arms and feet.
      px(g, K, 1, 13, 3, 5); px(g, PINK, 2, 14, 1, 3);
      px(g, K, 12, 13, 3, 5); px(g, PINK, 13, 14, 1, 3);
      px(g, PINK_D, 4, 21, 3, 1); px(g, PINK_D, 9, 21, 3, 1);
    },
  },

  // Science lab experiments, part 2. Each sits on a 2 x 2 tile space; the engine draws what
  // happens when it is tapped (FX in engine.js).
  // A model volcano on a little wooden table.
  {
    name: 'volcano', w: 32, h: 28,
    draw(g) {
      table(g, 0, 17, 32, 11);
      for (let y = 4; y < 18; y++) {
        const half = 3 + Math.round((y - 4) * 0.8);
        px(g, K, 16 - half - 1, y, half * 2 + 2, 1);
        px(g, '#8a5a34', 16 - half, y, half * 2, 1);
        px(g, '#a8703a', 16 - half, y, Math.max(1, Math.round(half * 0.6)), 1);
      }
      px(g, K, 12, 3, 8, 2); px(g, '#5a1d12', 13, 4, 6, 1);
      // Old lava streaks down the side.
      px(g, '#e8572a', 14, 5, 2, 5); px(g, '#e8572a', 13, 10, 2, 3); px(g, '#ffb03b', 14, 6, 1, 3);
      px(g, '#e8572a', 18, 5, 1, 3); px(g, '#e8572a', 19, 8, 1, 2);
    },
  },
  // A table with a big red horseshoe magnet (the paperclips are drawn by the engine so they can move).
  {
    name: 'magnet_table', w: 32, h: 24,
    draw(g) {
      table(g, 0, 13, 32, 11);
      // Horseshoe magnet standing on the table, open side facing right.
      px(g, K, 2, 2, 11, 12);
      px(g, '#d93b3b', 3, 3, 9, 10);
      px(g, K, 6, 6, 7, 4);
      px(g, '#f06a5a', 4, 4, 6, 1);
      px(g, '#c9d2dc', 10, 3, 2, 3); px(g, '#c9d2dc', 10, 10, 2, 3);
      px(g, '#ffffff', 10, 3, 1, 1); px(g, '#ffffff', 10, 10, 1, 1);
    },
  },
  // A brass and navy telescope on a tripod, pointing up towards the greenhouse windows.
  {
    name: 'telescope', w: 24, h: 32,
    draw(g) {
      // Tripod.
      for (let i = 0; i < 12; i++) {
        px(g, K, 11 - Math.round(i * 0.6), 19 + i, 2, 1);
        px(g, K, 12 + Math.round(i * 0.6), 19 + i, 2, 1);
        px(g, K, 12, 19 + i, 1, 1);
      }
      // Tube going up to the right.
      for (let i = 0; i < 16; i++) {
        const x = 3 + i;
        const y = 19 - Math.round(i * 0.95);
        px(g, K, x, y - 2, 3, 5);
      }
      for (let i = 0; i < 16; i++) {
        const x = 4 + i;
        const y = 19 - Math.round(i * 0.95);
        px(g, '#3d4f8a', x, y - 1, 1, 3);
        px(g, '#6a7fc4', x, y - 1, 1, 1);
      }
      px(g, '#e0b03b', 9, 13, 2, 3); px(g, '#e0b03b', 16, 6, 2, 3);
      // Big lens end and small eyepiece.
      px(g, K, 18, 0, 5, 6); px(g, '#e0b03b', 19, 1, 3, 4); px(g, '#a9d8f2', 20, 2, 1, 2);
      px(g, K, 1, 19, 4, 4); px(g, '#e0b03b', 2, 20, 2, 2);
    },
  },
  // The plant growing machine: a metal box with dials and lights under a glass dome of soil.
  {
    name: 'plant_machine', w: 32, h: 32,
    draw(g) {
      // Base box.
      px(g, K, 2, 17, 28, 15);
      px(g, '#8c96a3', 3, 18, 26, 13);
      px(g, '#a9b3bf', 3, 18, 26, 2);
      px(g, '#5c6672', 3, 29, 26, 2);
      // Lights and a dial.
      disc(g, 7, 23, 1, '#e0523f', K); disc(g, 12, 23, 1, '#ffd34d', K); disc(g, 17, 23, 1, '#5cc16a', K);
      disc(g, 24, 23, 3, CREAM, K); px(g, K, 24, 21, 1, 3);
      // Glass dome with soil.
      px(g, K, 6, 3, 20, 15); px(g, K, 8, 1, 16, 2); px(g, K, 10, 0, 12, 1);
      px(g, '#cdeef0', 7, 4, 18, 13); px(g, '#cdeef0', 9, 2, 14, 2); px(g, '#cdeef0', 11, 1, 10, 1);
      px(g, '#ffffff', 9, 4, 1, 6); px(g, '#ffffff', 10, 3, 2, 1);
      px(g, '#6b4a2f', 7, 13, 18, 4); px(g, '#8a6240', 8, 13, 16, 1);
      // A tiny seedling waiting to grow.
      px(g, '#4c9a52', 16, 11, 1, 2); px(g, '#7cc26f', 15, 10, 1, 1); px(g, '#7cc26f', 17, 10, 1, 1);
    },
  },
  // Atrium: a water cooler with a blue jug.
  {
    name: 'water_cooler', w: 14, h: 26,
    draw(g) {
      // Jug.
      px(g, K, 3, 0, 8, 10); px(g, '#8fd0ee', 4, 1, 6, 8); px(g, '#d6f1fb', 4, 1, 2, 7); px(g, '#5fb0d8', 4, 7, 6, 2);
      px(g, K, 5, 9, 4, 1);
      // Body.
      px(g, K, 1, 9, 12, 15); px(g, '#e8edf2', 2, 10, 10, 13); px(g, '#c6cfd8', 9, 10, 3, 13);
      // Taps (cold and hot) and a cup under them.
      px(g, '#3f7fe0', 3, 12, 2, 2); px(g, '#e0523f', 7, 12, 2, 2);
      px(g, K, 3, 17, 8, 3); px(g, '#8a94a0', 4, 18, 6, 1);
      px(g, '#ffffff', 6, 15, 3, 3); px(g, K, 6, 18, 3, 1);
      // Feet.
      px(g, K, 2, 24, 3, 2); px(g, K, 9, 24, 3, 2);
    },
  },
  // Atrium: a cork notice board with pinned notes, hung on a wall.
  {
    name: 'notice_board', w: 40, h: 24,
    draw(g) {
      px(g, K, 0, 0, 40, 24); px(g, WOOD, 1, 1, 38, 22); px(g, WOOD_L, 1, 1, 38, 1);
      px(g, K, 3, 3, 34, 18); px(g, '#d9a566', 4, 4, 32, 16);
      // Cork speckles.
      for (const [x, y] of [[6, 6], [12, 17], [19, 7], [25, 18], [31, 6], [9, 12], [28, 12], [16, 14]]) px(g, '#b98749', x, y, 1, 1);
      // Notes with a red pin each.
      const notes = [[6, 5, '#ffffff'], [14, 6, YELLOW], [22, 5, '#f4a6c0'], [29, 7, '#a9d8f2'], [8, 13, GREEN], [18, 13, '#ffffff'], [26, 14, YELLOW]];
      for (const [x, y, c] of notes) {
        px(g, K, x - 1, y - 1, 8, 9); px(g, c, x, y, 6, 7);
        px(g, '#8d8798', x + 1, y + 2, 4, 1); px(g, '#8d8798', x + 1, y + 4, 3, 1);
        px(g, RED, x + 2, y, 2, 1);
      }
    },
  },
  // Atrium: a floor lamp. It glows in the evening (see light in sprites.js).
  {
    name: 'lamp_floor', w: 10, h: 30,
    draw(g) {
      // Shade, pole and round base.
      px(g, K, 1, 1, 8, 9); px(g, '#f7e2a6', 2, 2, 6, 7); px(g, '#fff3c8', 2, 2, 2, 5); px(g, '#d9b96a', 6, 3, 2, 6);
      px(g, K, 2, 0, 6, 1);
      px(g, K, 4, 10, 2, 15); px(g, '#8a7f95', 4, 11, 1, 13);
      px(g, K, 1, 25, 8, 5); px(g, '#6b5d78', 2, 26, 6, 3); px(g, '#8a7f95', 2, 26, 6, 1);
    },
  },
  // Atrium: a lamp on a wall.
  {
    name: 'lamp_wall', w: 10, h: 14,
    draw(g) {
      px(g, K, 4, 0, 2, 4); px(g, '#8a7f95', 4, 1, 1, 3);
      px(g, K, 1, 4, 8, 9); px(g, '#f7e2a6', 2, 5, 6, 7); px(g, '#fff3c8', 2, 5, 2, 5); px(g, '#d9b96a', 6, 6, 2, 6);
      px(g, K, 2, 13, 6, 1);
    },
  },
  // Lost property (Phase E): one of these turns up somewhere in the atrium each day.
  {
    name: 'lost_lunchbox', w: 12, h: 10,
    draw(g) {
      px(g, K, 4, 0, 4, 1); px(g, K, 3, 1, 1, 2); px(g, K, 8, 1, 1, 2);
      px(g, K, 0, 2, 12, 8); px(g, RED, 1, 3, 10, 6); px(g, '#ff8a78', 1, 3, 10, 1); px(g, '#b8382a', 1, 6, 10, 1);
      px(g, YELLOW, 5, 4, 2, 2);
    },
  },
  {
    name: 'lost_bottle', w: 6, h: 14,
    draw(g) {
      px(g, K, 1, 0, 4, 3); px(g, '#3f7fe0', 2, 1, 2, 1);
      px(g, K, 0, 3, 6, 11); px(g, '#8fd0ee', 1, 4, 4, 9); px(g, '#d6f1fb', 1, 4, 1, 7); px(g, '#3f7fe0', 1, 8, 4, 2);
    },
  },
  {
    name: 'lost_book', w: 13, h: 9,
    draw(g) {
      px(g, K, 0, 0, 13, 9); px(g, '#2a5b8f', 1, 1, 11, 7); px(g, '#4a7fbf', 1, 1, 11, 1);
      px(g, CREAM, 1, 7, 11, 1); px(g, YELLOW, 4, 3, 5, 1); px(g, YELLOW, 5, 5, 3, 1);
    },
  },
  {
    name: 'lost_ball', w: 10, h: 10,
    draw(g) {
      disc(g, 5, 5, 4, '#ffffff', K);
      px(g, K, 4, 4, 2, 2); px(g, K, 2, 2, 1, 1); px(g, K, 7, 2, 1, 1); px(g, K, 2, 7, 1, 1); px(g, K, 7, 7, 1, 1);
    },
  },
  {
    name: 'lost_pencils', w: 14, h: 7,
    draw(g) {
      px(g, K, 0, 0, 14, 7); px(g, GREEN, 1, 1, 12, 5); px(g, '#9be07a', 1, 1, 12, 1);
      px(g, K, 1, 3, 12, 1); px(g, YELLOW, 12, 2, 1, 3);
    },
  },
  // Atrium (Phase F): a school banner that hangs on a wall.
  {
    name: 'banner', w: 12, h: 28,
    draw(g) {
      px(g, K, 0, 0, 12, 3); px(g, WOOD_L, 1, 1, 10, 1);
      px(g, K, 1, 3, 10, 22); px(g, '#2a5b8f', 2, 3, 8, 21); px(g, '#4a7fbf', 2, 3, 2, 21);
      px(g, K, 1, 25, 4, 3); px(g, K, 7, 25, 4, 3); px(g, '#2a5b8f', 2, 25, 2, 2); px(g, '#2a5b8f', 8, 25, 2, 2);
      px(g, '#e2b13c', 2, 5, 8, 1); px(g, '#e2b13c', 2, 22, 8, 1);
      // A gold diamond with a pale goshawk head.
      for (let i = 0; i < 4; i++) { px(g, '#e2b13c', 6 - i - 1, 10 + i, (i + 1) * 2, 1); px(g, '#e2b13c', 6 - i - 1, 17 - i, (i + 1) * 2, 1); }
      px(g, CREAM, 5, 12, 2, 4); px(g, '#8a93a5', 5, 12, 2, 1); px(g, ORANGE, 5, 13, 1, 1);
    },
  },
  // Atrium (Phase F): a wooden tub of mixed flowers.
  {
    name: 'flower_tub', w: 16, h: 20,
    draw(g) {
      // Leaves and blooms.
      px(g, K, 2, 2, 12, 9); px(g, '#3f9b58', 3, 3, 10, 8);
      px(g, '#6fd08a', 3, 3, 4, 2); px(g, '#6fd08a', 9, 5, 3, 2);
      for (const [x, y, c] of [[3, 2, RED], [7, 1, YELLOW], [11, 2, '#f4a6c0'], [5, 5, '#ffffff'], [9, 4, ORANGE], [12, 6, PURPLE], [4, 8, '#f4a6c0'], [8, 8, RED]]) {
        px(g, K, x - 1, y - 1, 4, 4); px(g, c, x, y, 2, 2);
      }
      // The tub.
      px(g, K, 1, 10, 14, 10); px(g, WOOD, 2, 11, 12, 8); px(g, WOOD_L, 2, 11, 12, 1); px(g, WOOD_D, 2, 15, 12, 1); px(g, WOOD_D, 10, 12, 4, 7);
    },
  },
  // Reception desk top: fills the open middle of the U shaped desk, with a notepad, a bell and
  // a little plant. It sits behind the desk picture, so only the gap shows it.
  {
    name: 'desk_top', w: 36, h: 18,
    draw(g) {
      px(g, '#e0b870', 0, 0, 36, 18);
      px(g, K, 0, 0, 36, 1);
      box(g, 3, 10, 9, 6, CREAM);
      px(g, '#9696aa', 5, 12, 5, 1);
      box(g, 15, 11, 5, 4, YELLOW);
      px(g, K, 17, 10, 1, 1);
      box(g, 26, 12, 5, 5, '#a85f41');
      disc(g, 28, 9, 3, GREEN, K);
    },
  },
  // ---------- Trophy room (museum) ----------
  // A glass display case on a wooden base, 4 tiles wide. Four empty stands inside: the trophies
  // themselves are drawn on top by the engine as they are earned.
  {
    name: 'trophy_case', w: 64, h: 32,
    draw(g) {
      box(g, 0, 0, 64, 32, '#7a4a2c');
      // Glass front with a bright top edge and a soft reflection.
      px(g, '#cfe3ee', 1, 1, 62, 17);
      px(g, '#ffffff', 1, 1, 62, 2);
      px(g, '#e6f1f7', 6, 4, 2, 12); px(g, '#e6f1f7', 9, 4, 1, 12);
      px(g, K, 0, 18, 64, 1);
      // Shelf the stands sit on.
      px(g, '#b9cdd8', 1, 15, 62, 3);
      for (let i = 0; i < 4; i++) {
        px(g, K, 5 + i * 15, 12, 9, 4); px(g, '#8ea3b3', 6 + i * 15, 13, 7, 2);
        // Name plate under each stand.
        px(g, '#5b3520', 6 + i * 15, 24, 8, 4);
      }
      px(g, WOOD_D, 1, 19, 62, 1);
      px(g, '#8f5a36', 1, 30, 62, 1);
    },
  },
  // The album cabinet (design A, chosen by Scott 21 Dec 2026): a glass display case with the album on
  // a red cushion, two drawers, and a lamp along the top for each page (lit by album_lamp, below).
  {
    name: 'album_cabinet', w: 64, h: 56,
    draw(g) {
      cabinetTop(g);
      // Glass front: a lit navy alcove with the album standing on a red cushion.
      box(g, 0, 11, 64, 44, WOOD_D); px(g, WOOD, 1, 12, 62, 1); px(g, WOOD, 1, 12, 2, 42); px(g, '#7d5029', 61, 12, 2, 42);
      box(g, 5, 14, 54, 31, NAVY_D);
      for (let y = 0; y < 29; y++) { const w = 10 + Math.round(y * 1.1); px(g, '#24457f', 32 - w / 2, 15 + y, w, 1); }
      px(g, 'rgba(0,0,0,0.25)', 6, 15, 52, 2);
      albumClosed(g, 21, 15);
      px(g, K, 14, 40, 36, 5); px(g, '#c8323c', 15, 41, 34, 3); px(g, '#ef6a6a', 15, 41, 34, 1); px(g, GOLD, 14, 43, 1, 2); px(g, GOLD, 49, 43, 1, 2);
      // Glints on the glass.
      px(g, 'rgba(255,255,255,0.35)', 9, 17, 2, 12); px(g, 'rgba(255,255,255,0.35)', 12, 17, 1, 7); px(g, 'rgba(255,255,255,0.25)', 54, 30, 2, 11);
      px(g, GOLD, 5, 14, 54, 1); px(g, GOLD_D, 5, 44, 54, 1);
      // Two drawers with gold knobs.
      box(g, 4, 46, 27, 8, WOOD); box(g, 33, 46, 27, 8, WOOD); px(g, WOOD_L, 5, 47, 25, 1); px(g, WOOD_L, 34, 47, 25, 1);
      px(g, GOLD, 16, 49, 3, 2); px(g, GOLD, 45, 49, 3, 2);
      px(g, 'rgba(0,0,0,0.18)', 2, 55, 62, 1);
    },
  },
  // A lit lamp for each finished page of the album (drawn over the unlit ones on the cabinet).
  {
    name: 'album_lamp', w: 7, h: 7,
    draw(g) { px(g, GOLD_D, 1, 0, 5, 7); px(g, GOLD_D, 0, 1, 7, 5); px(g, '#ffd95e', 1, 1, 5, 5); px(g, '#fff6c9', 2, 2, 2, 2); },
  },
  // Streak rewards (21 Dec 2026): a framed flame picture (day 7) and a golden flame lamp (day 30).
  // They cannot be bought; the dorm shop shows them as "Streak reward" once won.
  {
    name: 'streak_flame_pic', w: 24, h: 19,
    draw(g) {
      box(g, 0, 0, 24, 19, GOLD);
      px(g, '#ffe08a', 1, 1, 22, 1); px(g, GOLD_D, 1, 17, 22, 1);
      box(g, 3, 3, 18, 13, '#1f3566');
      px(g, '#2b4f8f', 4, 4, 16, 1);
      // The flame: orange outside, yellow middle, a pale core.
      const rows = [
        '.......o.......',
        '......oo.......',
        '......ooo..o...',
        '.....ooyoo.oo..',
        '...o.oyyyooo...',
        '...ooyyyyyyo...',
        '..ooyyywyyyoo..',
        '..oyyywwwyyyo..',
        '..oyyywwwyyyo..',
        '...oyyywyyyo...',
        '....ooooooo....',
      ];
      const c = { o: '#f0622e', y: '#ffc23d', w: '#fff3c8' };
      rows.forEach((r, j) => [...r].forEach((ch, i) => { if (c[ch]) px(g, c[ch], 4 + i, 4 + j); }));
      px(g, '#fff6c9', 2, 2, 2, 1);
    },
  },
  {
    name: 'streak_lamp', w: 12, h: 30,
    draw(g) {
      // Gold shade with a small flame on the front.
      px(g, K, 2, 0, 8, 1); px(g, K, 1, 1, 10, 9);
      px(g, '#ffd95e', 2, 2, 8, 7); px(g, '#fff6c9', 2, 2, 2, 5); px(g, GOLD, 8, 3, 2, 6);
      px(g, '#f0622e', 5, 3, 2, 1); px(g, '#f0622e', 4, 4, 4, 3); px(g, '#ffc23d', 5, 5, 2, 2); px(g, '#f0622e', 5, 7, 2, 1);
      // Gold pole and base.
      px(g, K, 5, 10, 2, 15); px(g, GOLD, 5, 11, 1, 13);
      px(g, K, 1, 25, 10, 5); px(g, GOLD_D, 2, 26, 8, 3); px(g, GOLD, 2, 26, 8, 1);
    },
  },
  // Day 14: a round rug with a flame in the middle, lying flat on the floor.
  {
    name: 'streak_rug', w: 48, h: 30,
    draw(g) {
      const oval = (c, rx, ry) => { for (let y = 0; y < 30; y++) for (let x = 0; x < 48; x++) if (((x - 23.5) / rx) ** 2 + ((y - 14.5) / ry) ** 2 <= 1) px(g, c, x, y); };
      oval(K, 24, 15); oval('#b8352c', 23, 14); oval('#ffc23d', 20.5, 11.8); oval('#1f3566', 19, 10.6); oval('#2b4f8f', 17, 9);
      const rows = [
        '........o........', '.......oo........', '.......ooo...o...', '...o..ooyoo..oo..', '...oo.oyyyo.ooo..', '..ooooyyyyooooo..',
        '..ooyyyywyyyyoo..', '.ooyyyywwwyyyyoo.', '.ooyyywwwwwyyyoo.', '.ooyyywwwwwyyyoo.', '..ooyyywwwyyyoo..', '...oooyyyyyooo...', '.....ooooooo.....',
      ];
      const c = { o: '#f0622e', y: '#ffc23d', w: '#fff3c8' };
      rows.forEach((r, j) => [...r].forEach((ch, i) => { if (c[ch]) px(g, c[ch], 15 + i, 8 + j); }));
    },
  },
  // Day 21: a gold cup with a flame burning in it, on a dark wooden stand.
  {
    name: 'streak_trophy', w: 16, h: 29,
    draw(g) {
      const rows = [
        '.......o........', '......oo........', '......ooo.o.....', '.....ooyo.oo....', '....ooyyyooo....', '....oyywyyoo....', '....oywwwyyo....',
        '.kkkkkkkkkkkkkk.', 'kGkLLGGGGGGGDkGk', 'kGkLLGGGGGGDDkGk', 'kGkLLGGGGGGDDkGk', '.kGkLGGGGGGDkGk.', '..kkkLGGGGDkkk..', '....kLGGGDDk....',
        '.....kGGGDk.....', '......kGDk......', '......kGDk......', '.....kLGGDk.....', '....kLGGGDDk....', '....kkkkkkkk....',
        '..kkkkkkkkkkkk..', '..kllllllllllk..', '..kwwwwwwwwwwk..', '..kwLLLLLLLLwk..', '..kwGGGGGGGGwk..', '..kwwwwwwwwwwk..', '.kkkkkkkkkkkkkk.', '.kllllllllllllk.', '.kkkkkkkkkkkkkk.',
      ];
      const c = { k: K, o: '#f0622e', y: '#ffc23d', w: '#fff3c8', G: '#e8b830', L: '#ffe278', D: '#aa7814', l: '#96643c' };
      rows.forEach((r, j) => [...r].forEach((ch, i) => { if (c[ch]) px(g, ch === 'w' && j > 19 ? '#6b4428' : c[ch], i, j); }));
    },
  },
  // A tall white plinth for the big star in the middle of the room.
  {
    name: 'star_plinth', w: 36, h: 28,
    draw(g) {
      px(g, 'rgba(0,0,0,0.18)', 2, 25, 34, 3);
      box(g, 0, 4, 36, 22, '#ded7ea');
      px(g, '#ffffff', 1, 5, 34, 2);
      // The yellow plaque holds the star count (digits are separate props, see museumProps), so it
      // is wide enough for five digits and tall enough to leave a yellow edge round them.
      box(g, 6, 12, 24, 9, YELLOW);
      // Empty star outline on top until the first stars come in.
      px(g, '#b8b0c8', 12, 2, 12, 3);
    },
  },
  // Three small plinths for the subject mastery cups (Maths, English, Science colour bands).
  {
    name: 'cup_plinths', w: 64, h: 20,
    draw(g) {
      [[2, TEAL], [24, '#ff7a59'], [46, '#ffc94d']].forEach(([x, c]) => {
        px(g, 'rgba(0,0,0,0.18)', x + 1, 17, 16, 3);
        box(g, x, 2, 16, 16, '#ded7ea');
        px(g, c, x + 1, 3, 14, 3);
        px(g, '#b8b0c8', x + 4, 0, 8, 2);
      });
    },
  },
  // A red museum carpet runner with a gold edge, 4 tiles wide (drawn on the floor).
  {
    name: 'carpet_runner', w: 64, h: 304,
    draw(g) {
      px(g, '#8f2f3c', 0, 0, 64, 304);
      px(g, YELLOW, 3, 0, 1, 304); px(g, YELLOW, 60, 0, 1, 304);
      px(g, '#7a2532', 0, 0, 2, 304); px(g, '#7a2532', 62, 0, 2, 304);
      for (let y = 8; y < 304; y += 16) px(g, '#a33a48', 30, y, 4, 4);
    },
  },
  // A certificate board for the wall, 4 tiles wide. Six empty frames; earned certificates are
  // pinned on top by the engine. band: the subject colour along the top.
  ...[['cert_board_maths', TEAL], ['cert_board_english', '#ff7a59'], ['cert_board_science', '#ffc94d']].map(([name, band]) => ({
    name, w: 60, h: 28,
    draw(g) {
      box(g, 0, 0, 60, 28, WOOD_D);
      px(g, '#c99a5e', 1, 1, 58, 26);
      px(g, band, 1, 1, 58, 3);
      for (let i = 0; i < 6; i++) {
        const x = 4 + (i % 3) * 18;
        const y = 7 + Math.floor(i / 3) * 10;
        px(g, '#8a6236', x, y, 16, 9); px(g, '#c99a5e', x + 1, y + 1, 14, 7);
      }
    },
  })),
  // Best scores board: a dark noticeboard with gold lines, ready for the top scores.
  {
    name: 'score_board', w: 60, h: 28,
    draw(g) {
      box(g, 0, 0, 60, 28, '#20344f');
      px(g, YELLOW, 1, 1, 58, 2);
      for (let i = 0; i < 3; i++) { px(g, '#4a6488', 5, 8 + i * 6, 30, 2); px(g, '#6a5a2a', 44, 7 + i * 6, 11, 4); }
    },
  },
  // Trophies that stand inside the trophy room's glass cases, 10 x 11 each (one per badge kind).
  {
    name: 'trophy_cup', w: 10, h: 11,
    draw(g) {
      px(g, K, 0, 0, 10, 6); px(g, YELLOW, 1, 1, 8, 4); px(g, '#fff0b8', 2, 1, 2, 3);
      px(g, K, 2, 6, 6, 1); px(g, '#c98a1e', 3, 6, 4, 1);
      px(g, K, 4, 7, 2, 2); px(g, '#c98a1e', 4, 7, 2, 2);
      px(g, K, 2, 9, 6, 2); px(g, '#c98a1e', 3, 9, 4, 1);
    },
  },
  {
    name: 'trophy_medal', w: 10, h: 11,
    draw(g) {
      px(g, RED, 2, 0, 2, 4); px(g, BLUE, 6, 0, 2, 4);
      disc(g, 5, 7, 3, YELLOW, K); px(g, '#fff0b8', 4, 6, 1, 2);
    },
  },
  {
    name: 'trophy_star', w: 10, h: 11,
    draw(g) {
      const rows = ['....##....', '....##....', '...####...', '##########', '.########.', '..######..', '..######..', '.###..###.', '.##....##.', '..........', '.########.'];
      rows.forEach((r, y) => [...r].forEach((c, x) => { if (c === '#') px(g, y === 10 ? '#c98a1e' : YELLOW, x, y); }));
      px(g, '#fff0b8', 4, 3, 2, 2);
    },
  },
  {
    name: 'trophy_flame', w: 10, h: 11,
    draw(g) {
      const rows = ['....#.....', '...##.....', '...###....', '..####.#..', '..######..', '.########.', '.###..###.', '.##....##.', '..##..##..', '...####...', '.########.'];
      rows.forEach((r, y) => [...r].forEach((c, x) => { if (c === '#') px(g, y === 10 ? '#c98a1e' : y > 5 ? ORANGE : RED, x, y); }));
      px(g, YELLOW, 4, 7, 2, 2);
    },
  },
  {
    name: 'trophy_book', w: 10, h: 11,
    draw(g) {
      box(g, 0, 2, 10, 7, '#4a7fbf'); px(g, CREAM, 1, 3, 8, 5); px(g, K, 5, 3, 1, 5);
      px(g, '#9696aa', 2, 4, 2, 1); px(g, '#9696aa', 6, 4, 2, 1); px(g, '#9696aa', 2, 6, 2, 1); px(g, '#9696aa', 6, 6, 2, 1);
      px(g, '#c98a1e', 1, 9, 8, 2);
    },
  },
  {
    name: 'trophy_crown', w: 10, h: 11,
    draw(g) {
      const rows = ['#...##...#', '##..##..##', '##########', '##########', '##########'];
      rows.forEach((r, y) => [...r].forEach((c, x) => { if (c === '#') px(g, YELLOW, x, y + 3); }));
      px(g, RED, 4, 6, 2, 1); px(g, BLUE, 1, 7, 1, 1); px(g, GREEN, 8, 7, 1, 1);
      px(g, '#c98a1e', 1, 9, 8, 2);
    },
  },
  // A soft golden glow behind the big star once it shines (500 stars).
  {
    name: 'museum_star_glow', w: 40, h: 40,
    draw(g) {
      for (let y = 0; y < 40; y++) for (let x = 0; x < 40; x++) {
        const r = Math.hypot(x - 19.5, y - 19.5);
        if (r < 20) px(g, `rgba(255, 226, 120, ${(0.55 * (1 - r / 20)).toFixed(2)})`, x, y);
      }
    },
  },
  // The big star on the trophy room plinth: a faceted gold star (each point split into a bright and
  // a darker half, like a cut jewel), a dark outline with a warm rim, a ruby in the middle and a few
  // white glints. Drawn from the star's shape, so it stays crisp.
  {
    name: 'museum_star_l', w: 28, h: 28,
    draw(g) {
      const N = 28; const cx = 14; const cy = 14.8; const R = 13.6; const r = 5.9;
      const verts = [];
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5; const rad = i % 2 ? r : R;
        verts.push([cx + Math.sin(a) * rad, cy - Math.cos(a) * rad]);
      }
      const inside = (x, y) => {
        let c = false;
        for (let i = 0, j = 9; i < 10; j = i++) {
          const [xi, yi] = verts[i]; const [xj, yj] = verts[j];
          if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
        }
        return c;
      };
      const mask = [];
      for (let y = 0; y < N; y++) { mask.push([]); for (let x = 0; x < N; x++) mask[y].push(inside(x + 0.5, y + 0.5)); }
      const at = (x, y) => (mask[y] && mask[y][x]) || false;
      const edge = (x, y) => at(x, y) && (!at(x - 1, y) || !at(x + 1, y) || !at(x, y - 1) || !at(x, y + 1));
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        if (!at(x, y)) continue;
        if (edge(x, y)) { px(g, K, x, y); continue; }
        // Which point, and which half of it (the left half catches the light).
        let ang = (Math.atan2(x + 0.5 - cx, -(y + 0.5 - cy)) * 180) / Math.PI;
        if (ang < 0) ang += 360;
        const k = Math.round(ang / 72) % 5;
        let d = ang - k * 72; if (d > 180) d -= 360;
        const lit = d < 0;
        const low = k === 2 || k === 3;
        let col = lit ? '#ffe58a' : (low ? '#d99a26' : '#f2b83a');
        const rim = edge(x - 1, y) || edge(x + 1, y) || edge(x, y - 1) || edge(x, y + 1);
        if (rim) col = lit ? '#f2b83a' : '#b87a18';
        px(g, col, x, y);
      }
      // The ruby in the middle, in a gold setting.
      disc(g, 14, 15, 3, '#e0523f', '#8a5a10');
      px(g, '#ff9a8a', 13, 14, 1, 1); px(g, '#c0301f', 15, 16, 1, 1);
      // Glints.
      [[10, 9], [13, 3], [4, 10], [20, 10]].forEach(([x, y]) => { if (at(x, y) && !edge(x, y)) px(g, '#ffffff', x, y); });
    },
  },
  // Tiny digits for the plaque on the star plinth (3 x 5 pixels each, dark on yellow).
  ...Object.entries(DIGITS).map(([ch, rows]) => ({
    name: `plate_${ch}`, w: 3, h: 5,
    draw(g) { glyph(g, rows, 0, 0, 1, K); },
  })),
  // Subject cups on the trophy room's three plinths.
  ...[['cup_bronze', '#cd8b4e', '#a0612f'], ['cup_silver', '#c0c6d4', '#8a92a4'], ['cup_gold', YELLOW, '#c98a1e']].map(([name, c, d]) => ({
    name, w: 12, h: 14,
    draw(g) {
      px(g, K, 1, 0, 10, 7); px(g, c, 2, 1, 8, 5); px(g, '#ffffff', 3, 1, 1, 3);
      px(g, K, 0, 1, 1, 4); px(g, K, 11, 1, 1, 4); px(g, c, 0, 2, 1, 2); px(g, c, 11, 2, 1, 2);
      px(g, K, 3, 7, 6, 1); px(g, d, 4, 7, 4, 1);
      px(g, K, 5, 8, 2, 3); px(g, d, 5, 8, 2, 3);
      px(g, K, 2, 11, 8, 3); px(g, d, 3, 11, 6, 2);
    },
  })),
  // A certificate pinned on a trophy room board: one per seal colour.
  ...['#3f7fe0', '#4cb86b', '#e0523f', '#9a63d4', '#f08a3a', '#2ec4b6', '#e0a93a', '#4a5fc4'].map((colour) => ({
    name: `cert_pin_${colour.slice(1)}`, w: 16, h: 9,
    draw(g) {
      box(g, 0, 0, 16, 9, '#fbf6e6');
      px(g, '#c9c1aa', 2, 2, 9, 1); px(g, '#c9c1aa', 2, 4, 6, 1);
      px(g, colour, 11, 4, 3, 3);
      px(g, RED, 7, 0, 2, 1);
    },
  })),
  // A lit line on the best scores board (one for each subject's quick-fire best).
  {
    name: 'score_lit', w: 11, h: 4,
    draw(g) { px(g, YELLOW, 0, 0, 11, 4); px(g, '#fff0b8', 1, 1, 4, 1); },
  },
  // The golden goshawk statue on a stone pedestal (its wings flap when tapped: FX statue).
  {
    name: 'goshawk_statue', w: 26, h: 32,
    draw(g) {
      // Pedestal.
      box(g, 2, 21, 22, 11, '#b8b0c8'); px(g, '#d6d0e0', 3, 22, 20, 2); px(g, '#8f879f', 3, 29, 20, 2);
      px(g, YELLOW, 8, 25, 10, 2);
      // Gold goshawk, wings folded, looking left: drawn from a pixel map. G gold, D dark gold,
      // L light gold, k outline, e eye.
      const BIRD = [
        '.....kkkk.....',
        '....kGGGGk....',
        '..kkGeGLGGk...',
        '.kDDkGGLGGk...',
        '..kk.kGLGGk...',
        '....kGLLGGGk..',
        '...kGLLLGDGGk.',
        '...kGLLLGDDGk.',
        '...kGLLGGDDGk.',
        '...kGLLGGDDGk.',
        '...kGGLGGDDGk.',
        '....kGGGDDDk..',
        '....kGGGDDDk..',
        '.....kGGDDk...',
        '.....kDDDDk...',
        '....kDDkDDk...',
        '....kDk.kDk...',
        '...kkk...kkk..',
      ];
      const C = { k: K, G: YELLOW, D: '#c98a1e', L: '#fff0b8', e: K };
      BIRD.forEach((row, y) => [...row].forEach((ch, x) => { if (C[ch]) px(g, C[ch], x + 6, y + 3); }));
    },
  },
  // A wooden music box on a little table (its lid opens and it plays a fanfare: FX musicbox).
  {
    name: 'music_box', w: 24, h: 20,
    draw(g) {
      table(g, 1, 10, 22, 10);
      box(g, 4, 3, 16, 8, '#a85f41'); px(g, '#c97b55', 5, 4, 14, 1);
      px(g, K, 3, 1, 18, 3); px(g, '#8a4a30', 4, 2, 16, 1);
      px(g, YELLOW, 11, 6, 2, 2);
      // The winding key at the side.
      px(g, YELLOW, 20, 5, 2, 1); px(g, YELLOW, 21, 4, 1, 3);
    },
  },
  // The trophy room's hidden gold coin (one a day).
  {
    name: 'gold_coin', w: 8, h: 8,
    draw(g) {
      disc(g, 4, 4, 3, YELLOW, K);
      px(g, '#fff0b8', 3, 2, 1, 2); px(g, '#c98a1e', 4, 3, 1, 3);
    },
  },
  // A lost treasure waiting to be found (js/data/treasure-hunt.js): a gold sparkle, so what it is
  // stays a surprise. The world adds twinkles on top.
  {
    name: 'treasure_glow', w: 20, h: 20,
    draw(g) {
      for (let y = 0; y < 20; y++) for (let x = 0; x < 20; x++) {
        const r = Math.hypot(x - 9.5, y - 9.5);
        if (r < 10) px(g, `rgba(255, 214, 84, ${(0.6 * (1 - r / 10)).toFixed(2)})`, x, y);
      }
      // A four pointed star with a dark edge, so it shows up on every floor.
      const half = [0, 0, 1, 1, 2, 4, 6, 4, 2, 1, 1, 0, 0];
      half.forEach((h, i) => px(g, K, 9 - h - 1, 3 + i, h * 2 + 3, 1));
      px(g, K, 9, 2, 1, 15);
      half.forEach((h, i) => px(g, GOLD, 9 - h, 3 + i, h * 2 + 1, 1));
      px(g, '#ffe08a', 9, 4, 1, 11); px(g, '#ffe08a', 5, 9, 9, 1); px(g, '#ffffff', 8, 8, 3, 3);
    },
  },
  // The secret cheese string hidden somewhere in the school each day (js/data/daily.js). Made from
  // Scott's own drawing (20 Dec 2026), shrunk to 15 x 20 pixels with a hand picked palette and the
  // same dark outline as the other props. L M S D are cheese from light to dark, R r the red
  // wrapper, F f the foil.
  {
    name: 'cheese_string', w: 17, h: 22,
    draw(g) {
      const ROWS = [
      '...............',
      '.....SLMMLLLM..',
      '.....DMMMLLMS..',
      '..SMLLSMLLMMS..',
      '..DDSMSMLLMSMM.',
      '..DMMSSLLMMSSD.',
      '..MLMSSLLMSSLM.',
      '.MLMDDSMMSSSSM.',
      '.MMDDSMSSSMMDD.',
      '...DSMMMSDMLSD.',
      '...DMLMMSDSLMD.',
      '...SLLMSSrSLS..',
      '.ffSLLMSDrSMS..',
      '.fFMLLSS...LM..',
      '.rRMLMSf.......',
      '.RRDSffF.......',
      '.RRRRRrf.......',
      '.RRRRR.........',
      '..RRrr.........',
      '...............',
      ];
      const COL = { L: '#fdf3c4', M: '#f4de96', S: '#e2c078', D: '#c4924e', R: '#d43a3a', r: '#9e2428', F: '#ced2e0', f: '#969cb0' };
      const at = (x, y) => (ROWS[y] && ROWS[y][x] && ROWS[y][x] !== '.' ? ROWS[y][x] : null);
      for (let y = -1; y <= 20; y++) {
        for (let x = -1; x <= 15; x++) {
          if (at(x, y)) continue;
          let near = false;
          for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (at(x + i, y + j)) near = true;
          if (near) px(g, K, x + 1, y + 1);
        }
      }
      for (let y = 0; y < 20; y++) for (let x = 0; x < 15; x++) if (at(x, y)) px(g, COL[at(x, y)], x + 1, y + 1);
    },
  },
  // Hall doors (20 Dec 2026, Scott approved, redrawn in pixel art from his own picture): a wooden double
  // door, left leaf closed with a window, right leaf swung open, warm light and tiny children inside,
  // and a patch of light on the floor. 22 x 32: the door is the top 23 rows, the light spill the rest.
  {
    name: 'door_wood', w: 22, h: 32,
    draw(g) {
      const EDGE = '#3a3a50', W1 = '#ca8854', W2 = '#d9a16a', W3 = '#b35e3f', W4 = '#8f4a33', BRASS = '#f2c94c', BRASS2 = '#b98a2a', STEEL = '#aeb2c4', STEEL2 = '#80849a';
      const GL = '#f6e3a6', GL2 = '#fff6d0', LIGHT = '#fff6c2', WARM = '#ffe38a', PEOPLE = '#d9a45c';
      px(g, EDGE, 0, 0, 22, 23);
      px(g, W1, 1, 1, 20, 21);
      px(g, W2, 1, 1, 20, 1);            // top beam highlight
      px(g, W3, 1, 2, 20, 1);
      px(g, W4, 1, 21, 20, 1);
      px(g, W3, 1, 3, 2, 18); px(g, W3, 19, 3, 2, 18); // jambs
      px(g, W2, 1, 3, 1, 18);
      // opening
      px(g, EDGE, 2, 2, 18, 19);
      // warm room inside
      px(g, LIGHT, 3, 3, 16, 17); px(g, WARM, 3, 12, 16, 8);
      // tiny silhouettes of children in the room
      px(g, PEOPLE, 12, 11, 2, 2); px(g, PEOPLE, 11, 13, 4, 4);
      px(g, PEOPLE, 16, 12, 2, 2); px(g, PEOPLE, 15, 14, 4, 3);
      // left leaf, closed: x 3..10
      px(g, EDGE, 3, 3, 9, 17); px(g, W1, 4, 4, 7, 15);
      px(g, W2, 4, 4, 7, 1);
      px(g, EDGE, 5, 5, 5, 6); px(g, GL, 6, 6, 3, 4); px(g, GL2, 6, 6, 1, 1); px(g, GL2, 7, 7, 1, 1); // window
      px(g, W3, 5, 12, 2, 4); px(g, W3, 8, 12, 2, 4); px(g, W2, 5, 12, 2, 1); px(g, W2, 8, 12, 2, 1); // panels
      px(g, STEEL, 4, 17, 7, 2); px(g, STEEL2, 4, 18, 7, 1); // kick plate
      px(g, BRASS, 10, 10, 1, 3); px(g, BRASS2, 10, 12, 1, 1); // handle
      // right leaf, swung open: a narrow slab seen at an angle, x 16..19
      px(g, EDGE, 15, 3, 5, 17); px(g, W1, 16, 4, 3, 15);
      px(g, W2, 16, 4, 3, 1);
      px(g, EDGE, 16, 6, 3, 4); px(g, GL, 17, 7, 1, 2);
      px(g, W3, 16, 12, 3, 4);
      px(g, STEEL, 16, 17, 3, 2);
      px(g, BRASS, 15, 10, 1, 2);
      // sill and floor line
      px(g, '#c9b78e', 2, 21, 18, 1);
      // light on the floor
      for (let i = 0; i < 6; i++) {
        const w = 8 + i * 3;
        g.globalAlpha = 0.6 - i * 0.09;
        px(g, '#ffe38a', Math.round(11 - w / 2), 23 + i, w, 1);
      }
      g.globalAlpha = 1;
    },
  },
  // Atrium: side-on park benches that face the pond, in the colours of the pack's bench.
  // bench_side_r has its back on the left and faces right; bench_side_l is the mirror image.
  ...[['bench_side_r', false], ['bench_side_l', true]].map(([name, flip]) => ({
    name, w: 16, h: 32,
    draw(g) {
      const X = (x, w = 1) => (flip ? 16 - x - w : x);
      const r = (c, x, y, w, h) => px(g, c, X(x, w), y, w, h);
      const EDGE = '#3a3a50', LIGHT = '#e0d0b2', WOODC = '#d0be9c', MID = '#b99e86', DARK = '#9c786b', SHADE = '#a79796';
      r(SHADE, 3, 27, 12, 4);                    // shadow on the floor
      r(EDGE, 0, 0, 5, 28); r(MID, 1, 1, 3, 26); r(WOODC, 1, 1, 1, 26); // backrest
      r(EDGE, 4, 3, 11, 24); r(WOODC, 5, 4, 9, 22); // seat
      r(MID, 8, 4, 1, 22); r(MID, 11, 4, 1, 22);    // gaps between the slats
      r(LIGHT, 5, 4, 1, 22);
      r(EDGE, 4, 26, 11, 3); r(DARK, 5, 27, 9, 1);  // front edge of the seat
      r(EDGE, 5, 29, 3, 3); r(EDGE, 11, 29, 3, 3);  // legs
      r(SHADE, 6, 29, 1, 2); r(SHADE, 12, 29, 1, 2);
    },
  })),
  // The bathroom (changing room, agreed with Scott 18 Dec 2026). The pack has no mirror, shower or
  // bench of the right kind, so these three are drawn here in the pack's colours.
  // The big gold framed mirror: the centrepiece on the back wall (tap it for the Wardrobe).
  {
    name: 'big_mirror', w: 44, h: 50,
    draw(g) {
      const DARK = '#7a4e1e', GOLD = '#d6a03a', LIGHT = '#f8d678';
      rrect(g, DARK, 0, 0, 44, 50, 8);
      rrect(g, GOLD, 1, 1, 42, 47, 7);
      rrect(g, LIGHT, 2, 2, 40, 5, 3);
      rrect(g, DARK, 5, 5, 34, 39, 5);
      // The glass: pale blue, a touch darker towards the bottom.
      for (let y = 6; y < 43; y++) {
        const t = (y - 6) / 37;
        px(g, `rgb(${Math.round(214 - 50 * t)},${Math.round(236 - 40 * t)},${Math.round(246 - 30 * t)})`, 6, y, 32, 1);
      }
      // Two bright streaks of reflection.
      for (let i = 0; i < 16; i++) {
        px(g, 'rgba(255,255,255,0.67)', 16 - Math.round(i * 0.75), 7 + i, 2, 1);
        px(g, 'rgba(255,255,255,0.43)', 24 - Math.round(i * 0.75), 7 + i, 1, 1);
      }
      disc(g, 22, 2, 2, LIGHT, DARK);
    },
  },
  // A shower cubicle seen from the front: tiled back, chrome pipe and head, a soft grey tap,
  // glass sides and a tray with a drain. The water is drawn by the engine while someone stands in it.
  {
    name: 'shower', w: 32, h: 52,
    draw(g) {
      const OUT = '#3a3e54', TILEC = '#e8f0f8', GROUT = '#c4d4e4', CHROME = '#d2d8e4', CDARK = '#78809a';
      px(g, OUT, 0, 0, 32, 52);
      px(g, TILEC, 1, 1, 30, 40);
      for (let y = 1; y < 41; y += 5) px(g, GROUT, 1, y, 30, 1);
      for (let x = 1; x < 31; x += 6) px(g, GROUT, x, 1, 1, 40);
      px(g, CDARK, 24, 4, 3, 23); px(g, CHROME, 24, 4, 2, 23);
      px(g, CDARK, 12, 4, 15, 3); px(g, CHROME, 12, 4, 15, 1);
      rrect(g, CDARK, 7, 5, 13, 6, 2); rrect(g, CHROME, 8, 5, 11, 4, 2);
      disc(g, 25, 20, 2, '#b8a8a0', OUT);
      px(g, '#b0c4d8', 1, 40, 30, 11);
      px(g, '#fafcff', 1, 40, 30, 2);
      px(g, CDARK, 13, 44, 7, 3); px(g, CDARK, 14, 43, 5, 5);
      px(g, 'rgba(170,220,250,0.43)', 1, 1, 3, 49);
      px(g, 'rgba(170,220,250,0.43)', 28, 1, 3, 49);
    },
  },
  // A changing room bench: three wooden slats on two metal legs.
  {
    name: 'changing_bench', w: 44, h: 20,
    draw(g) {
      const OUT = '#3a3234', METAL = '#606474', MLIGHT = '#969cac';
      px(g, 'rgba(0,0,0,0.16)', 3, 17, 38, 3);
      for (const lx of [5, 35]) {
        px(g, OUT, lx, 9, 4, 10);
        px(g, METAL, lx + 1, 9, 2, 9);
        px(g, MLIGHT, lx + 1, 10);
      }
      px(g, OUT, 6, 14, 32, 2);
      px(g, OUT, 0, 0, 44, 11);
      ['#c48c50', '#b67e44', '#a8723c'].forEach((c, i) => {
        px(g, c, 1, 1 + i * 3, 42, 2);
        if (i === 0) px(g, '#deaa6c', 1, 1, 42, 1);
      });
      px(g, '#805428', 1, 10, 42, 2);
      px(g, OUT, 0, 12, 44, 1);
      for (const x of [12, 30]) { px(g, '#8c6034', x, 2); px(g, '#8c6034', x + 4, 5); }
    },
  },
  // Dorm pet extras (decoration shop): a scratching post, a pet cushion and the rare gold pet palace.
  {
    name: 'pet_post', w: 14, h: 26,
    draw(g) {
      const K = '#2b2230', PURP = '#9670b4', PDARK = '#6e4f8c', ROPE = '#d6b882', RDARK = '#96643c';
      px(g, 'rgba(0,0,0,0.16)', 1, 24, 13, 2);
      px(g, K, 0, 20, 14, 5); px(g, PURP, 1, 21, 12, 3); px(g, PDARK, 1, 23, 12, 1);
      px(g, K, 4, 5, 6, 16); px(g, ROPE, 5, 5, 4, 15);
      for (let y = 7; y < 20; y += 3) px(g, RDARK, 5, y, 4, 1);
      px(g, K, 0, 0, 13, 6); px(g, PURP, 1, 1, 11, 4); px(g, '#b896d2', 1, 1, 11, 1);
      px(g, K, 10, 6, 1, 4); px(g, K, 9, 10, 3, 3); px(g, '#e4572e', 10, 11);
    },
  },
  {
    name: 'pet_cushion', w: 24, h: 12,
    draw(g) {
      const rows = [
        '.....kkkkkkkkkkkkkk.....',
        '...kkrrrrrrrrrrrrrrkk...',
        '..krrrrrrrrrrrrrrrrrrk..',
        '.krrrppppppppppppppprrk.',
        'krrrppppppppppppppppprrk',
        'krrpppppppppppppppppprrk',
        'krrpppppppppppppppppprrk',
        'krrrppppppppppppppppprrk',
        '.krrrppppppppppppppprrk.',
        '..krrrrrrrrrrrrrrrrrrk..',
        '...kkddddddddddddddkk...',
        '.....kkkkkkkkkkkkkk.....',
      ];
      const C = { k: '#2b2230', r: '#d64a4a', d: '#a83636', p: '#f08c82' };
      rows.forEach((row, y) => [...row].forEach((ch, x) => { if (C[ch]) px(g, C[ch], x, y); }));
    },
  },
  {
    name: 'pet_palace', w: 32, h: 32,
    draw(g) {
      const K = '#2b2230', GOLD = '#e8b830', GL = '#ffe278', GD = '#aa7814', WALL = '#784aa0', WD = '#5c3880', DOOR = '#3c1e50';
      px(g, 'rgba(0,0,0,0.16)', 3, 30, 27, 2);
      px(g, K, 3, 14, 26, 17); px(g, WALL, 4, 15, 24, 14); px(g, WD, 4, 27, 24, 2); px(g, GD, 4, 29, 24, 1);
      // Roof: a gold triangle with a dark edge.
      for (let i = 0; i < 14; i++) { px(g, K, 2 + i, 14 - i, 28 - i * 2, 1); if (i < 13) px(g, GOLD, 3 + i, 14 - i, 26 - i * 2, 1); }
      for (let i = 0; i < 8; i++) px(g, GL, 6 + i, 11 - i);
      px(g, GD, 3, 14, 26, 1);
      px(g, K, 14, 0, 4, 3); px(g, GOLD, 15, 0, 2, 2); px(g, GL, 15, 0);
      // Arched door and two little gold windows.
      px(g, K, 11, 18, 10, 12); px(g, K, 12, 17, 8, 1); px(g, DOOR, 12, 19, 8, 10); px(g, DOOR, 13, 18, 6, 1);
      px(g, GL, 6, 18, 3, 3); px(g, GL, 23, 18, 3, 3); px(g, GD, 6, 21, 3, 1); px(g, GD, 23, 21, 3, 1);
    },
  },
  // Dorm: a food bowl and a water bowl, shown once the child has a cat or dog (15 x 6).
  {
    name: 'pet_bowls', w: 15, h: 6,
    draw(g) {
      const rows = ['.kkkkk...kkkkk.', 'kfffffk.kwwwwwk', 'kcCcCck.kcCcCck', '.kccck...kccck.', '..kkk.....kkk..', '...............'];
      const C = { k: '#2b2230', f: '#96643c', w: '#5aa8e6', c: '#d64a4a', C: '#f08c82' };
      rows.forEach((row, y) => [...row].forEach((ch, x) => { if (C[ch]) px(g, C[ch], x, y); }));
    },
  },
  // Dorm: the budgie's perch stand (12 x 28). The bird itself is drawn by npcs.js on the bar.
  {
    name: 'budgie_perch', w: 12, h: 28,
    draw(g) {
      const K = '#2b2230', W = '#8c5c34', WL = '#b27a48';
      px(g, 'rgba(0,0,0,0.16)', 1, 26, 11, 2);
      px(g, K, 0, 4, 12, 3); px(g, W, 1, 5, 10, 1); px(g, WL, 1, 5, 4, 1);
      px(g, K, 5, 7, 3, 18); px(g, W, 6, 7, 1, 18);
      px(g, K, 3, 25, 6, 1); px(g, K, 1, 26, 10, 2); px(g, W, 2, 26, 8, 1); px(g, W, 5, 25, 2, 1);
    },
  },
  // Dorm: the guinea pig's pen (44 x 28), sawdust inside, with a little house, hay and a water bottle.
  // The guinea pig and the bars in front of it are drawn by npcs.js.
  {
    name: 'guinea_pen', w: 44, h: 28,
    draw(g) {
      const K = '#2b2230', BAR = '#c9ccd6', SAW = '#ecd9a8', SAWD = '#d6bd84', W = '#b27a48', WD = '#8c5c34';
      px(g, 'rgba(0,0,0,0.16)', 1, 26, 43, 2);
      px(g, K, 0, 1, 44, 26); px(g, SAW, 1, 12, 42, 14); px(g, '#8f8a9c', 1, 2, 42, 10);
      for (let x = 3; x < 43; x += 4) px(g, BAR, x, 2, 1, 10);
      px(g, BAR, 1, 2, 42, 1); px(g, SAWD, 1, 12, 42, 1);
      for (const [x, y] of [[16, 15], [22, 18], [27, 14], [33, 20], [19, 21], [38, 17]]) px(g, SAWD, x, y, 2, 1);
      // The little wooden house, with a round door.
      px(g, K, 2, 6, 14, 12); px(g, W, 3, 9, 12, 8); px(g, '#d64a4a', 3, 7, 12, 3); px(g, '#a83636', 3, 9, 12, 1);
      px(g, WD, 3, 16, 12, 1); px(g, K, 6, 11, 6, 7); px(g, '#4a2f1c', 7, 12, 4, 6);
      // Hay, and a water bottle on the bars.
      px(g, '#c8b23c', 34, 11, 7, 3); px(g, '#e6d469', 35, 10, 5, 2); px(g, '#c8b23c', 33, 13, 2, 1);
      px(g, K, 25, 3, 5, 8); px(g, '#8fd0f2', 26, 4, 3, 5); px(g, '#e4572e', 26, 3, 3, 1); px(g, BAR, 27, 10, 1, 3);
    },
  },
  // Dorm bedroom: two paint pots and a roller (26 x 21). Tapped to decorate.
  {
    name: 'paint_pots', w: 26, h: 21,
    draw(g) {
      const K = '#2b2230';
      px(g, 'rgba(0,0,0,0.16)', 1, 19, 25, 2);
      for (const [x, c, d] of [[0, '#e0523f', '#b03a2b'], [13, '#3f7fe0', '#2c5cad']]) {
        px(g, K, x, 7, 12, 13); px(g, '#c9ccd6', x + 1, 8, 10, 11); px(g, '#9aa0b0', x + 9, 11, 2, 8); px(g, '#eef0f5', x + 2, 12, 1, 6);
        px(g, c, x + 1, 8, 10, 3); px(g, d, x + 1, 10, 10, 1); px(g, c, x + 3, 11, 2, 4); px(g, c, x + 6, 11, 1, 2);
      }
      px(g, K, 5, 0, 13, 6); px(g, '#ffc94d', 6, 1, 11, 4); px(g, '#ffe39a', 6, 1, 11, 1); px(g, '#d99a1f', 6, 4, 11, 1);
      px(g, K, 18, 2, 3, 1); px(g, K, 20, 2, 1, 6);
    },
  },
  // Dorm pet area: a crate with a paw on it, pet things peeping out (28 x 24). Tapped for the pet shop.
  {
    name: 'paw_crate', w: 28, h: 24,
    draw(g) {
      const K = '#2b2230', W = '#c98b4a', WD = '#9a6430', WL = '#dca566', CREAM = '#f6ead0';
      px(g, 'rgba(0,0,0,0.16)', 1, 22, 27, 2);
      px(g, K, 3, 0, 7, 7); px(g, '#e0523f', 4, 1, 5, 5); px(g, '#f7a093', 5, 1, 2, 1); // a ball
      px(g, K, 12, 1, 13, 6); px(g, '#fffdf2', 13, 2, 3, 4); px(g, '#fffdf2', 21, 2, 3, 4); px(g, '#fffdf2', 16, 3, 5, 2); // a bone
      px(g, K, 0, 6, 28, 17); px(g, W, 1, 7, 26, 15); px(g, WL, 1, 7, 26, 1); px(g, WD, 1, 11, 26, 1); px(g, WD, 1, 17, 26, 1);
      px(g, WD, 1, 7, 2, 15); px(g, WD, 25, 7, 2, 15);
      px(g, CREAM, 8, 9, 12, 11); px(g, CREAM, 9, 8, 10, 13);
      for (const [x, y] of [[9, 12], [11, 10], [15, 10], [17, 12]]) px(g, K, x, y, 2, 2);
      px(g, K, 12, 14, 4, 1); px(g, K, 11, 15, 6, 3);
    },
  },
];
