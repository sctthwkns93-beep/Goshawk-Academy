// The lost treasures: 12 rare finds, four for each subject (app/album-design.md).
// Drawn in code like the school supplies in fishing-art.js, one pixel at a time on a 20 x 20
// canvas, then given the same dark outline. Draw them scaled up with image smoothing OFF.
// The ids are saved in the database with 'treasure_' in front, so never change one.
import { canvasOf, pen, outline } from './fishing-art.js';

export const TREASURES = [
  { id: 'abacus', subject: 'maths', name: 'Abacus', fact: 'People have counted with beads on an abacus for hundreds of years, and some still use one today.' },
  { id: 'sundial', subject: 'maths', name: 'Sundial', fact: 'A sundial tells the time with a shadow. As the Sun seems to cross the sky, the shadow moves round the dial.' },
  { id: 'scales', subject: 'maths', name: 'Balance scales', fact: 'When both pans are level, the two sides weigh the same. It works just like an equals sign.' },
  // Took the hourglass's place on 28 Dec 2026, when a golden hourglass became the key to the History hatch.
  // old: a child who had already found the hourglass keeps it, in the same album space.
  { id: 'napiers_bones', subject: 'maths', name: 'Napier\'s bones', fact: 'In 1617, John Napier from Scotland wrote about these numbered rods. Line them up, and tricky multiplying turns into easy adding.',
    old: { id: 'hourglass', subject: 'maths', name: 'Hourglass', fact: 'The sand takes the same time to fall every time you turn it over, so it makes a good timer.' } },
  { id: 'quill', subject: 'english', name: 'Quill and ink', fact: 'People once wrote with feathers dipped in ink. The word "pen" comes from the Latin word for feather.' },
  { id: 'scroll', subject: 'english', name: 'Sealed scroll', fact: 'Letters were closed with melted wax and pressed with a stamp, so you could tell who had sent them.' },
  { id: 'printing_block', subject: 'english', name: 'Printing block', fact: 'The letters on a printing block are back to front, so they come out the right way round on paper.' },
  { id: 'storybook', subject: 'english', name: 'Old storybook', fact: 'Before printing, books were copied out by hand. One book could take many months to finish.' },
  { id: 'ammonite', subject: 'science', name: 'Ammonite fossil', fact: 'Ammonites were sea creatures with spiral shells. They lived at the same time as the dinosaurs.' },
  { id: 'geode', subject: 'science', name: 'Crystal geode', fact: 'A geode looks like a plain rock on the outside, but crystals have slowly grown inside it.' },
  { id: 'meteorite', subject: 'science', name: 'Meteorite', fact: 'A meteorite is a rock from space that has landed on Earth. Many contain iron, so a magnet sticks to them.' },
  { id: 'microscope', subject: 'science', name: 'Brass microscope', fact: 'A microscope makes tiny things look much bigger. It lets scientists see the cells living things are made of.' },
];

// What fills this treasure's album space. found: the treasures a child has (a Map or Set of ids).
// Gives the treasure they found (it may be the old one), or null if the space is still empty.
export const foundIn = (t, found) => (found.has(t.id) ? t : t.old && found.has(t.old.id) ? t.old : null);

const DRAW = {
  abacus({ rect, px }) {
    const W = '#a9683a', L = '#cf8f58', D = '#7a4526';
    rect(1, 1, 18, 18, W);
    rect(3, 3, 14, 14, '#f6ead2');
    rect(1, 1, 18, 1, L); rect(1, 1, 1, 18, L);
    rect(1, 18, 18, 1, D); rect(18, 2, 1, 17, D);
    rect(3, 3, 14, 1, '#d9c6a2');
    const rows = [['#e4572e', '#a8351a', [3, 5, 7, 13, 15]], ['#2ec4b6', '#1a857b', [3, 9, 11, 13, 15]], ['#f2b632', '#b97f12', [3, 5, 7, 9, 15]], ['#3a86ff', '#1f55b5', [3, 5, 11, 13, 15]]];
    rows.forEach(([c, d, xs], j) => {
      const y = 4 + j * 3;
      rect(3, y + 1, 14, 1, '#8d99ae');
      xs.forEach((x) => { rect(x, y, 1, 3, c); rect(x + 1, y, 1, 3, d); });
    });
    rect(3, 16, 14, 1, '#f6ead2');
  },
  sundial({ rect, ellipse, line, px }) {
    const S = '#b9bfca', L = '#dfe3ea', D = '#868d9d';
    rect(7, 11, 6, 6, S); rect(7, 11, 2, 6, L); rect(11, 11, 2, 6, D);
    rect(5, 16, 10, 1, L); rect(4, 17, 12, 2, S); rect(4, 18, 12, 1, D);
    ellipse(9.5, 10, 9, 3.6, D);
    ellipse(9.5, 8.6, 9, 3.6, L);
    ellipse(9.5, 8.6, 7.4, 2.5, '#f3f0e4');
    [[3, 8], [4, 10], [7, 11], [12, 11], [15, 10], [16, 8]].forEach(([x, y]) => px(x, y, '#5f6675'));
    line(10, 9, 14, 10, '#a8a593'); line(10, 10, 13, 10, '#a8a593');
    // The gold pointer that casts the shadow.
    for (let i = 0; i < 8; i += 1) rect(10 - Math.round(i * 0.75), 1 + i, 1 + Math.round(i * 0.75), 1, '#f2b632');
    line(10, 1, 5, 8, '#ffe08a'); line(10, 2, 10, 8, '#b97f12');
  },
  scales({ rect, line, px }) {
    const G = '#f2b632', L = '#ffe08a', D = '#b97f12';
    rect(9, 3, 2, 13, G); rect(9, 3, 1, 13, L);
    rect(8, 1, 4, 2, G); px(8, 1, L); px(9, 1, L);
    rect(2, 4, 16, 1, G); rect(2, 4, 8, 1, L); px(1, 5, G); px(18, 5, G);
    [3, 16].forEach((x) => { line(x, 5, x - 2, 10, '#8d99ae'); line(x, 5, x + 2, 10, '#8d99ae'); });
    [0, 13].forEach((x) => { rect(x, 11, 7, 1, L); rect(x + 1, 12, 5, 1, G); rect(x + 2, 13, 3, 1, D); });
    rect(2, 9, 3, 2, '#2ec4b6'); px(2, 9, '#7be8de');
    rect(15, 9, 3, 2, '#e4572e'); px(15, 9, '#ff8a6b');
    rect(7, 16, 6, 1, L); rect(5, 17, 10, 2, G); rect(5, 18, 10, 1, D);
  },
  hourglass({ rect, px }) {
    const W = '#a9683a', L = '#cf8f58', D = '#7a4526', G = '#d4eef7', S = '#f2c14e', SD = '#cf9526';
    rect(3, 0, 14, 3, W); rect(3, 0, 14, 1, L); rect(3, 2, 14, 1, D);
    rect(3, 17, 14, 3, W); rect(3, 17, 14, 1, L); rect(3, 19, 14, 1, D);
    const half = [5, 5, 5, 4, 3, 2, 1, 1, 2, 3, 4, 5, 5, 5];
    half.forEach((h, i) => { rect(10 - h, 3 + i, h * 2, 1, G); });
    rect(6, 6, 8, 1, S); rect(7, 7, 6, 1, S); rect(8, 8, 4, 1, SD);
    rect(9, 9, 1, 5, S); rect(10, 9, 1, 2, SD);
    rect(8, 13, 4, 1, S); rect(7, 14, 6, 1, S); rect(6, 15, 8, 2, S); rect(6, 16, 8, 1, SD);
    px(6, 4, '#ffffff'); px(6, 5, '#ffffff'); px(6, 13, '#ffffff'); px(6, 14, '#ffffff');
    rect(4, 3, 1, 14, L); rect(15, 3, 1, 14, D);
  },
  napiers_bones({ rect, px }) {
    const W = '#a9683a', L = '#cf8f58', D = '#7a4526', I = '#f6ead2', H = '#fffaf0', S = '#d9c6a2', N = '#8a6a45';
    // The wooden tray.
    rect(0, 4, 20, 16, W); rect(0, 4, 20, 1, L); rect(0, 4, 1, 16, L); rect(19, 5, 1, 15, D); rect(0, 18, 20, 2, D); rect(1, 5, 18, 13, '#5e3520');
    // Three rods, the middle one lifted: a number at the top of each, then boxes with a slanted line.
    const digits = { 4: ['x.x', 'x.x', 'xxx', '..x', '..x'], 2: ['xxx', '..x', 'xxx', 'x..', 'xxx'], 7: ['xxx', '..x', '..x', '.x.', '.x.'] };
    [[1, 2, 4, '#c8402a'], [7, 0, 2, '#1a857b'], [13, 2, 7, '#1f55b5']].forEach(([x, y, n, c]) => {
      rect(x, y, 6, 18 - y, I); rect(x, y, 1, 18 - y, H); rect(x, y, 6, 1, H); rect(x + 5, y, 1, 18 - y, S);
      digits[n].forEach((r, j) => [...r].forEach((v, i) => { if (v === 'x') px(x + 1 + i, y + 1 + j, c); }));
      for (let k = y + 7; k < 18; k += 5) { rect(x, k, 6, 1, N); for (let i = 0; i < 4; i += 1) if (k + 4 - i < 18) px(x + 1 + i, k + 4 - i, c); }
    });
  },
  quill({ rect, line, px }) {
    // The feather, broad at the top right and coming down to a point in the ink pot.
    const F = '#f7f4ea', S = '#cfd6e4', B = '#8fb4e8';
    const rows = [[15, 4], [13, 6], [12, 7], [11, 8], [10, 8], [10, 7], [9, 7], [9, 6], [8, 5], [8, 4]];
    rows.forEach(([x, w], y) => { rect(x, y, w, 1, F); rect(x + w - 2, y, 2, 1, y < 5 ? B : S); });
    px(12, 3, B); px(11, 6, S);
    line(17, 1, 6, 13, '#9a8f7a');
    // Ink pot.
    rect(4, 10, 6, 2, '#5a6fd8'); rect(4, 10, 6, 1, '#93a3f2');
    rect(2, 12, 10, 7, '#2f3f9e'); rect(2, 12, 10, 1, '#5a6fd8'); rect(3, 13, 2, 4, '#7d8ff0'); rect(2, 18, 10, 1, '#1f2a70');
    rect(6, 14, 5, 3, '#f7f4ea'); rect(7, 15, 3, 1, '#8d99ae');
    line(8, 11, 7, 11, '#1b1b2f');
  },
  scroll({ rect, px, ellipse }) {
    const P = '#f3dfb3', L = '#fff3d3', D = '#d3b179', E = '#a97f45';
    rect(2, 5, 16, 9, P); rect(2, 5, 16, 2, L); rect(2, 12, 16, 2, D);
    [[0, 4], [17, 4]].forEach(([x, y]) => { rect(x, y, 3, 11, P); rect(x, y, 3, 2, L); rect(x, y + 9, 3, 2, D); rect(x + 1, y + 4, 1, 3, E); });
    rect(8, 5, 4, 9, '#c8323c'); rect(8, 5, 4, 1, '#ef6a6a'); rect(8, 13, 4, 1, '#8f1f2b');
    rect(7, 14, 2, 4, '#c8323c'); rect(11, 14, 2, 4, '#a52631'); px(8, 17, P); px(8, 17, '#8f1f2b');
    ellipse(9.5, 9.5, 3.2, 3.2, '#e0434a'); ellipse(9.5, 9.5, 1.6, 1.6, '#a52631');
    px(8, 7, '#ff9a94'); px(7, 8, '#ff9a94'); px(9, 9, '#ff9a94'); px(10, 10, '#ff9a94');
  },
  printing_block({ rect, px, line }) {
    // A wooden block seen from the front and above, with a back to front letter R.
    const W = '#c98a52', L = '#e8b783', D = '#8c5a30';
    for (let i = 0; i < 4; i += 1) rect(1 + i, 5 - i, 15, 1, L);
    for (let i = 0; i < 4; i += 1) rect(16 + i, 5 - i, 1, 14, D);
    rect(1, 5, 15, 14, W); rect(1, 5, 15, 1, '#f3cfa3'); rect(1, 18, 15, 1, D);
    line(4, 3, 12, 3, '#d49e69'); line(7, 4, 14, 4, '#d49e69');
    const R = ['.######', '##...##', '##...##', '.######', '..##.##', '.##..##', '##...##', '##...##', '##...##'];
    R.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '#') { px(5 + i, 8 + j, '#33405e'); } }));
    R.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '#' && (j === 0 || R[j - 1][i] !== '#')) px(5 + i, 8 + j, '#6d7fa8'); }));
  },
  storybook({ rect, px }) {
    const C = '#7a45b8', L = '#a678dd', D = '#532c85', G = '#f2b632';
    rect(3, 1, 14, 17, C); rect(3, 1, 14, 1, L); rect(3, 1, 3, 17, D); rect(5, 1, 1, 17, L);
    rect(4, 16, 13, 3, '#f7ecd0'); rect(5, 17, 12, 1, '#d3c199'); rect(3, 16, 1, 3, D); rect(4, 19, 13, 1, D);
    [[14, 1], [14, 13]].forEach(([x, y]) => rect(x, y, 3, 3, G));
    px(14, 3, C); px(14, 13, C); rect(3, 4, 3, 1, G); rect(3, 12, 3, 1, G);
    // A gold star on the cover.
    const S = ['...#...', '...#...', '#######', '.#####.', '..###..', '.##.##.', '.#...#.'];
    S.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '#') px(7 + i, 5 + j, j < 2 ? '#ffe08a' : G); }));
    // A red ribbon bookmark.
    rect(12, 18, 2, 2, '#e0434a');
  },
  ammonite({ px }) {
    const cx = 9, cy = 10;
    // One spiral line that doubles its distance from the middle on every turn, with ribs across
    // the wide outer part of the shell.
    for (let y = 0; y < 20; y += 1) for (let x = 0; x < 20; x += 1) {
      const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy);
      const a = (Math.atan2(dy, dx) + Math.PI * 2) % (Math.PI * 2);
      const outer = 5 * (1.95 ** (a / (Math.PI * 2)));
      if (r > outer + 0.2) continue;
      const inner = outer / 1.95, core = inner / 1.95;
      const lit = dx + dy < 1;
      const rib = Math.floor(a / (Math.PI / 8)) % 2 === 0;
      let c = lit ? '#e8b974' : '#c98f4c';
      if (r > inner + 0.5) c = rib ? (lit ? '#f6d9a4' : '#e0b070') : (lit ? '#d9a562' : '#b67c3e');
      if (Math.abs(r - inner) <= 0.5) c = '#7a4c22';
      if (r < core) c = '#8f5c2c';
      px(x, y, c);
    }
  },
  geode({ px, ellipse }) {
    ellipse(9.5, 10, 9, 8, '#7d7f8e');
    for (let y = 0; y < 20; y += 1) for (let x = 0; x < 20; x += 1) {
      const d = Math.hypot((x - 9.5) / 9.35, (y - 10) / 8.35);
      if (d <= 1 && x + y < 13) px(x, y, '#a3a6b5');
      if (d <= 1 && x + y > 27) px(x, y, '#5d5f6e');
    }
    ellipse(9.8, 10, 7, 6, '#f1e6ff'); ellipse(9.8, 10, 6, 5, '#b57be8'); ellipse(9.8, 10.4, 4, 3, '#7a3fc0'); ellipse(10, 10.6, 2, 1.2, '#4c2185');
    // Crystal points round the rim.
    [[5, 8], [7, 6], [10, 5], [13, 6], [15, 9], [14, 13], [11, 14], [7, 14], [5, 12]].forEach(([x, y]) => {
      const ix = Math.round(x + (9.8 - x) * 0.25), iy = Math.round(y + (10 - y) * 0.25);
      px(x, y, '#ffffff'); px(ix, iy, '#dcb8ff'); px(ix + 1, iy, '#9a5ad6');
    });
    [[8, 8], [12, 9], [9, 12]].forEach(([x, y]) => px(x, y, '#e9d2ff'));
  },
  meteorite({ px, ellipse }) {
    const M = '#645d70', L = '#8d859c', H = '#b3acc0', D = '#443e50', K = '#2b2733';
    ellipse(9.5, 11, 8.5, 7, D); ellipse(11, 8.5, 7, 7, D);
    ellipse(8.5, 9.8, 7.4, 6.6, M); ellipse(10.5, 7.5, 6, 5.6, M);
    ellipse(8.5, 7, 5, 4, L); ellipse(8, 5, 2.5, 1.2, H);
    // Round craters, each with a lit lower rim.
    [[7, 11, 2.4], [13, 7, 1.8], [13, 13, 1.4]].forEach(([x, y, r]) => { ellipse(x + 0.5, y + 0.8, r, r, H); ellipse(x, y, r, r, K); ellipse(x + 0.5, y + 0.6, r - 1, r - 1, D); });
    // Flecks of iron, and a last warm glow underneath from the fall.
    [[4, 8], [10, 4], [9, 7], [16, 10], [10, 14]].forEach(([x, y]) => px(x, y, '#f4f7fc'));
    [[4, 15], [5, 16], [7, 17], [8, 17], [10, 17], [12, 17], [14, 16]].forEach(([x, y], i) => px(x, y, i % 2 ? '#ffb14a' : '#ff7a3c'));
  },
  microscope({ rect, line, px }) {
    const G = '#f2b632', L = '#ffe08a', D = '#b97f12', K = '#4a4e69';
    // Curved arm on the right, tube leaning left.
    rect(12, 5, 3, 2, G); rect(14, 6, 3, 2, G); rect(15, 8, 3, 6, G); rect(17, 8, 1, 6, D); rect(14, 13, 3, 3, G); rect(13, 15, 3, 2, D);
    for (let i = 0; i < 9; i += 1) { const x = 11 - Math.round(i * 0.35); rect(x - 2, 2 + i, 5, 1, G); px(x - 2, 2 + i, L); px(x - 1, 2 + i, L); px(x + 2, 2 + i, D); }
    rect(9, 0, 6, 2, K); rect(9, 0, 6, 1, '#8d93b5');
    rect(9, 4, 5, 1, D);
    rect(6, 11, 4, 1, K); rect(7, 12, 2, 1, '#8d93b5');
    // Stage with a glass slide, then the heavy foot.
    rect(3, 14, 12, 1, K); rect(5, 13, 6, 1, '#a9e4f5'); px(8, 13, '#4bb36b');
    rect(9, 15, 3, 2, D);
    rect(3, 17, 15, 2, G); rect(3, 17, 15, 1, L); rect(3, 18, 15, 1, D);
    line(13, 9, 14, 9, K);
  },
};

const cache = new Map();

// A treasure picture as a small canvas (22 x 22 with its outline).
export function treasureSprite(id) {
  if (!cache.has(id)) {
    const inner = canvasOf(20, 20);
    DRAW[id](pen(inner.getContext('2d')));
    const c = canvasOf(22, 22);
    c.getContext('2d').drawImage(inner, 1, 1);
    outline(c);
    cache.set(id, c);
  }
  return cache.get(id);
}
