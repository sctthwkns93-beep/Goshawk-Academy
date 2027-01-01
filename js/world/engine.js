// School world engine: draws a room on a canvas and walks the character
// to wherever the child taps, or after their finger as they drag. Plain canvas 2D, no libraries.
import { createLife, swayOffset } from './life.js';
import { createNpcs } from './npcs.js';
import { paintGround } from './ground.js';
import { dayState, worldHour } from './daylight.js';
import { blend } from '../statusbar.js';
import { createDigPlay } from './dig-play.js';
import { createTrekPlay } from './trek-play.js';
import { DIG_PROPS } from './dig.js';
import { TILE, FLOORS, WALLS, PROPS, WALKER, fineSprite } from './sprites.js';
import { LETTERS, LETTER_WALL } from './drawn.js';

const SPEED = 72; // pixels per second (about 4.5 tiles)
const STEP_FRAME_MS = 100; // walking animation speed
const IDLE_FRAME_MS = 220;
const BORDER_LIGHT = '#ece9f3';
const BORDER_DARK = '#4a4458';
const INDOORS_OUTSIDE = '#26232f';
const BEAM = 'rgba(255, 246, 214, '; // sunlight colour; the see-through amount is added per stop

// Tiles across and down the view should show at least this many.
const MIN_TILES_W = 14;
const MIN_TILES_H = 12;
// Then pull the camera back a little to show more of the surroundings. Smaller shows more;
// 1 is the original close view. Never so far that the character gets too small to see.
const ZOOM_OUT = 0.8;
const MIN_SCALE = 1.6;

// Finger controls. A quick touch is a tap (walk there, or use the thing). Moving the finger this
// many screen pixels, or holding it this long, makes the character follow it until it lifts.
const DRAG_PIXELS = 10;
const HOLD_MS = 180;
const TAP_MS = 400;
const REACHED = 7; // world pixels: close enough to the finger to stand still
const WALL_MIDDLE = 18.5; // pixels from the top of a two tile wall to the middle of its plain part
const BODY = 5; // half the width of the character's feet, for brushing past furniture

// Door name tags show within TAG_NEAR tiles and fade out by TAG_FAR tiles.
const TAG_NEAR = 2.5;
const TAG_FAR = 4;

// Fixed door signs: a spot with sign: [x, y] (centre, in tiles) gets a plaque painted on the wall
// in its tag colours, drawn with the room so it moves, scales and dims at night like the walls.
// Spots with a sign never show the floating name tag. SIGN_TEXT and SIGN_H are world pixels.
const SIGN_TEXT = 5.5;
const SIGN_H = 11;
const SIGN_PAD = 4;

// Name tag colours over doors (and door signs): background, text.
export const TAG_COLOURS = {
  maths: ['#2ec4b6', '#06302c'],
  english: ['#ff7a59', '#3a1004'],
  science: ['#ffc94d', '#4a3200'],
  hall: ['#ffffff', '#1d1b2a'],
  trophy: ['#f2c14e', '#3a2a00'],
  dig: ['#c9975b', '#2e1a05'],
  bathroom: ['#5ab4e0', '#06263a'],
  garden: ['#8fd16a', '#16330a'],
  arcade: ['#c38bff', '#2a0b4a'],
};

// The colour of light each arcade machine gives off (its sign's colour), and the word on its screen.
const ARCADE_LIGHT = { arcade_hall: '195, 139, 255', arcade_maths: '46, 196, 182', arcade_english: '255, 122, 89', arcade_science: '255, 201, 77' };
const PLAY_WORD = ['###.#...#..#.#', '#.#.#..#.#.#.#', '###.#..###.###', '#...#..#.#..#.', '#...##.#.#..#.'];

function tilesOf(px) { return Math.ceil(px / TILE); }
const isFloor = (c) => c === '.' || c === 'D';

// tour: true is the intro tour's camera-only mode (js/screens/tour.js): no character is drawn, taps
// do nothing, and aim(x, y) points the camera (world pixels). zoom (tour only) shows the room
// closer (above 1) or further away (below 1) than usual.
// picture: true draws the whole room once as a still picture (2 canvas pixels per art pixel, see-through
// outside the walls) and stops; the school map uses it. Use it with tour: true.
export function createWorld(canvas, images, room, { onTap, onUse, onNear, onDoor, entry, onSplash, onWater, onPet, quiet, sitting, play = null, tour = false, zoom = 1, picture = false } = {}) {
  const W = room.grid[0].length;
  const H = room.grid.length;
  // Headroom (room.head): extra rows of wall above row 0, top row first, in the same key as the grid. Only
  // a picture: nothing stands there, and no place in the room changes its number. UP is how many rows.
  const head = room.head || [];
  const UP = head.length;
  const TOP = UP * TILE;
  const cell = (x, y) => (y < 0 ? head[y + UP] : room.grid[y])[x];
  const ctx = canvas.getContext('2d');
  const OUTSIDE = room.outside || INDOORS_OUTSIDE; // the colour round the edge of the room

  // Which tiles can be walked on.
  const solid = room.grid.map((row) => [...row].map((c) => !isFloor(c)));
  // Tiles blocked by the map itself, for things too big or oddly shaped for a prop's own block.
  for (const [x, y, w, h] of room.blocked || []) for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) solid[y + dy][x + dx] = true;
  const placed = room.props.map((p) => {
    const def = PROPS[p.name];
    const tw = tilesOf(def.w);
    const th = tilesOf(def.h);
    // A placed prop can override how much it blocks (p.block), for example the top pair of showers.
    const [bw, bh] = p.gone ? [0, 0] : p.block || def.block; // gone: broken in the Time Machine
    const tiles = [];
    for (let dy = 0; dy < bh; dy++) {
      for (let dx = 0; dx < bw; dx++) {
        const tx = p.x + dx + (def.blockX || 0);
        const ty = p.y + th - 1 - dy - (def.lift || 0);
        if (solid[ty] && tx < W) { solid[ty][tx] = true; tiles.push([tx, ty]); }
      }
    }
    return {
      ...p, def, tiles, src: p,
      // Pixel position: centred on its tiles, sitting on the bottom tile.
      // ox and oy nudge a prop by pixels from its tile position (optional).
      px: p.x * TILE + Math.floor((tw * TILE - def.w) / 2) + (p.ox || 0),
      // hang: the top row of a two tile wall. The picture is centred on it, between the ceiling trim
      // and the skirting board, whatever its size (y and oy are then not used).
      py: p.hang !== undefined ? Math.round(p.hang * TILE + WALL_MIDDLE - def.h / 2) : p.y * TILE + (th * TILE - def.h) + (p.oy || 0),
      // sort: optional pixels to draw it later than its tile says (a trophy inside its glass case).
      sortY: (p.y + th) * TILE + (p.sort || def.sort || 0),
    };
  });

  // Water glints, jumping fish, ripples and butterflies (room.life, see life.js).
  const life = createLife(room, { onSplash });

  const walkable = (x, y) => x >= 0 && y >= 0 && x < W && y < H && !solid[y][x];

  // Classmates and the school cat (room.npcs, see npcs.js).
  const npcs = createNpcs(room, { image: images.npcs, propsImage: images.props, walkable, findPath, onPet });

  // Time of day (rooms with room.daylight): a soft tint, lamps in the evening, fading sunbeams.
  const skyNow = () => (room.daylight ? dayState(worldHour(), Boolean(quiet && quiet())) : null);
  let sky = skyNow();
  const beamAmount = () => (sky ? Math.max(0, 1 - Math.min(1, sky.dark * 1.2)) : 1);
  let beams = Math.round(beamAmount() * 20) / 20;
  let skyClock = 0;
  // Tells the strip behind the clock (js/statusbar.js) the colour around the room, evening tint included.
  function nameTop() {
    if (tour || picture) return;
    const tint = sky && sky.a > 0 ? `rgba(${Math.round(sky.r)}, ${Math.round(sky.g)}, ${Math.round(sky.b)}, ${sky.a.toFixed(3)})` : 'transparent';
    const top = blend(OUTSIDE, tint);
    if (canvas.dataset.top !== top) canvas.dataset.top = top;
  }
  nameTop();

  // The floor, walls and border never move, so draw them once (again when the sunbeams change).
  let skylight = null; // see paintSkylight
  const background = document.createElement('canvas');
  background.width = W * TILE;
  background.height = H * TILE + TOP;
  drawBackground(background.getContext('2d'));

  function drawBackground(g) {
    g.setTransform(1, 0, 0, 1, 0, TOP);
    g.imageSmoothingEnabled = false;
    g.fillStyle = OUTSIDE;
    if (!picture) g.fillRect(0, -TOP, W * TILE, H * TILE + TOP);
    // Outdoors, the whole ground is painted by the map itself (js/world/amazon.js).
    if (room.ground) { g.drawImage(room.ground, 0, 0); paintGround(g, room, placed.filter((p) => !p.gone), () => true); return; }
    const wall = WALLS[room.wall];
    // A room can lay a different floor in parts of it (room.floorAreas: x, y, w, h, floor),
    // for example paving in the Science room greenhouse.
    const floorAt = (x, y) => {
      const a = (room.floorAreas || []).find((f) => x >= f.x && x < f.x + f.w && y >= f.y && y < f.y + f.h);
      return FLOORS[(a && a.floor) || room.floor];
    };
    for (let y = -UP; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const c = cell(x, y);
        if (isFloor(c)) {
          const floor = floorAt(x, y);
          const sx = (floor.col + (x % floor.w)) * TILE;
          const sy = (floor.row + (y % floor.h)) * TILE;
          g.drawImage(images[floor.sheet || 'room'], sx, sy, TILE, TILE, x * TILE, y * TILE, TILE, TILE);
        } else if (c === 'W') {
          const top = y === -UP || cell(x, y - 1) !== 'W';
          // The middle column of the wall block repeats cleanly; the outer two hold end lines.
          // A room can use a different wall in part of it (room.wallAreas: x, w, wall, and y, h when
          // it is not the whole height), for example
          // the tiled bathroom corner of the dorm.
          const wa = (room.wallAreas || []).find((a) => x >= a.x && x < a.x + a.w && (a.y === undefined || (y >= a.y && y < a.y + a.h)));
          const wl = wa ? WALLS[wa.wall] : wall;
          const sx = (wl.col + 1) * TILE;
          const sy = (wl.row + (top ? 0 : 1)) * TILE;
          // A tall wall (rooms with headroom): plain between its ceiling trim and its skirting board.
          const plain = UP && !top && y + 1 < H && cell(x, y + 1) === 'W';
          g.drawImage(images[wl.sheet || 'room'], sx, plain ? wl.row * TILE + TILE - 1 : sy, TILE, plain ? 1 : TILE, x * TILE, y * TILE, TILE, TILE);
        }
      }
    }
    // A light border where the outside meets the room, like a ceiling edge.
    const inside = (x, y) => x >= 0 && y >= -UP && x < W && y < H && cell(x, y) !== '#';
    for (let y = -UP; y < H; y++) {
      for (let x = 0; x < W; x++) {
        if (cell(x, y) !== '#') continue;
        const X = x * TILE;
        const Y = y * TILE;
        const edge = (dx, dy) => inside(x + dx, y + dy);
        g.fillStyle = BORDER_DARK;
        if (edge(0, 1)) g.fillRect(X, Y + TILE - 6, TILE, 6);
        if (edge(0, -1)) g.fillRect(X, Y, TILE, 6);
        if (edge(1, 0)) g.fillRect(X + TILE - 6, Y, 6, TILE);
        if (edge(-1, 0)) g.fillRect(X, Y, 6, TILE);
        g.fillStyle = BORDER_LIGHT;
        if (edge(0, 1)) g.fillRect(X, Y + TILE - 5, TILE, 4);
        if (edge(0, -1)) g.fillRect(X, Y + 1, TILE, 4);
        if (edge(1, 0)) g.fillRect(X + TILE - 5, Y, 4, TILE);
        if (edge(-1, 0)) g.fillRect(X + 1, Y, 4, TILE);
      }
    }
    // Stone paths and soft shadows (see ground.js).
    paintGround(g, room, placed.filter((p) => !p.gone), (x, y) => x >= 0 && y >= 0 && x < W && y < H && isFloor(room.grid[y][x]));
    // Rugs and pictures on walls never overlap the character in front.
    for (const p of placed) {
      if ((p.def.layer === 'floor' || p.def.layer === 'wall') && !p.def.sw) {
        g.drawImage(images[p.def.sheet || 'props'], p.def.sx, p.def.sy, p.def.w, p.def.h, p.px, p.py, p.def.w, p.def.h);
      }
    }
    if (room.skylight) paintSkylight(); else drawBeams(g);
  }

  // Soft see-through beams of sunlight across the floor (room.beams), only on floor tiles.
  // Each beam: x, y (top left, in tiles), w (width), len (length), slant (tiles it
  // shifts right by the far end; negative shifts left).
  function drawBeams(g) {
    if (!room.beams || !room.beams.length || beams <= 0) return;
    g.save();
    g.globalAlpha = beams;
    g.beginPath();
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) if (isFloor(room.grid[y][x])) g.rect(x * TILE, y * TILE, TILE, TILE);
    }
    g.clip();
    for (const b of room.beams) {
      // dir 'right': light from a window in the left wall, spreading across the floor to the
      // right (w is its height, slant moves the far end down).
      // dir 'left' is the same from a window in the right wall: x is where the light starts
      // (the left edge of the window's tile) and it spreads to the left.
      if (b.dir === 'right' || b.dir === 'left') {
        const bx = b.x * TILE;
        const by = b.y * TILE;
        const h = b.w * TILE;
        const sl = (b.slant || 0) * TILE;
        const bx1 = bx + (b.dir === 'left' ? -1 : 1) * b.len * TILE;
        const fadeR = g.createLinearGradient(bx, 0, bx1, 0);
        fadeR.addColorStop(0, BEAM + '0.45)');
        fadeR.addColorStop(0.6, BEAM + '0.22)');
        fadeR.addColorStop(1, BEAM + '0)');
        g.fillStyle = fadeR;
        g.beginPath();
        g.moveTo(bx, by);
        g.lineTo(bx1, by + sl);
        g.lineTo(bx1, by + h + sl);
        g.lineTo(bx, by + h);
        g.closePath();
        g.fill();
        continue;
      }
      const x0 = b.x * TILE;
      const y0 = b.y * TILE;
      const w = b.w * TILE;
      const s = (b.slant || 0) * TILE;
      const y1 = y0 + b.len * TILE;
      const fade = g.createLinearGradient(0, y0, 0, y1);
      fade.addColorStop(0, BEAM + '0.5)');
      fade.addColorStop(0.6, BEAM + '0.26)');
      fade.addColorStop(1, BEAM + '0)');
      g.fillStyle = fade;
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x0 + w, y0);
      g.lineTo(x0 + w + s, y1);
      g.lineTo(x0 + s, y1);
      g.closePath();
      g.fill();
    }
    g.restore();
  }

  // Light from the glass roof (room.skylight): the same beams, but they start high up and fall over the
  // walls and the stairs too, coming in softly. Kept as a layer of its own, drawn over the floor and wall
  // pictures and under everybody.
  function paintSkylight() {
    skylight = skylight || document.createElement('canvas');
    skylight.width = W * TILE;
    skylight.height = H * TILE + TOP;
    if (beams <= 0) return;
    const g = skylight.getContext('2d');
    g.translate(0, TOP);
    g.globalAlpha = beams;
    g.beginPath();
    for (let y = -UP; y < H; y++) for (let x = 0; x < W; x++) if (cell(x, y) !== '#') g.rect(x * TILE, y * TILE, TILE, TILE);
    g.clip();
    for (const b of room.beams) {
      const x0 = b.x * TILE;
      const y0 = b.y * TILE;
      const y1 = y0 + b.len * TILE;
      const w = b.w * TILE;
      const s = b.slant * TILE;
      const fade = g.createLinearGradient(0, y0, 0, y1);
      for (const [at, a] of [[0, 0], [0.3, 0.34], [0.6, 0.24], [1, 0]]) fade.addColorStop(at, `${BEAM}${a})`);
      g.fillStyle = fade;
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x0 + w, y0);
      g.lineTo(x0 + w + s, y1);
      g.lineTo(x0 + s, y1);
      g.closePath();
      g.fill();
    }
  }

  const standing = placed.filter((p) => !p.def.layer);
  const fineFloor = placed.filter((p) => (p.def.layer === 'floor' || p.def.layer === 'wall') && p.def.sw);

  // The walker stands with its feet on the middle of a tile.
  let begin = entry || room.start;
  // Something new may now stand where the child was (a decoration just put out): start beside it.
  if (!tour && !walkable(begin.x, begin.y)) {
    let best = null;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const d = Math.hypot(x - begin.x, y - begin.y);
        if (walkable(x, y) && (!best || d < best.d)) best = { x, y, d };
      }
    }
    if (best) begin = { ...begin, x: best.x, y: best.y };
  }
  const walker = {
    x: begin.x * TILE + TILE / 2,
    y: begin.y * TILE + TILE / 2,
    dir: begin.dir || 'down',
    path: [],
    moving: false,
    clock: 0,
  };
  let marker = null; // where the child last tapped
  // Feel (Phase G): a hop on arrival, little dust puffs behind the feet, sparkles when something is used.
  // All skipped when the device asks for reduced motion.
  const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const arrivedAt = performance.now();
  let puffs = [];
  let puffClock = 0;
  let puffCount = 0;
  let sparkles = [];
  // Confetti: coloured pieces bursting up and fluttering down (a celebration).
  let confetti = [];
  // Glints: a quick four point twinkle at one spot (trophies catching the light).
  let glints = [];
  let twinkleClock = 0;
  let twinkleSeed = 11;
  const spots = room.spots || [];
  let near = null; // the spot the walker is next to, if any

  // ---------- Tapping things ----------
  // Things are used by tapping them: the character walks over, then they open. There is no button.
  // ---------- Sitting on a bench ----------
  // A spot with seat ('left' or 'right') is sat on, not opened. The character's real place stays on
  // the floor beside the bench (walker.x, y), and only its picture moves over (off), so walking away
  // needs nothing special. After a moment something nice happens: the cat comes to nap (spot.cat), or
  // a book comes out; later, the other one too.
  const SIT_FIRST_MS = 2500;
  const SIT_SECOND_MS = 24000;
  const LAP_BOOKS = ['#c0392b', '#2e7d5b', '#3b62b5', '#8e4fb0', '#d9822b'];
  const off = { x: 0, y: 0 };
  let seat = null; // { spot, ms, todo: ['cat', 'book'], book: a colour or null, bookMs }
  let sitSheet = null;
  if (sitting && spots.some((s) => s.seat)) sitting().then((s) => { sitSheet = s; }).catch(() => { /* the bench is then just a bench */ });

  function use(s) {
    lastUsed = s.id;
    if (!s.seat) { if (onUse) onUse(s); return; }
    if (!sitSheet || (seat && seat.spot === s)) return;
    if (seat) npcs.catFree();
    seat = { spot: s, ms: 0, todo: Math.random() < 0.5 ? ['cat', 'book'] : ['book', 'cat'], book: null, bookMs: 0 };
  }

  function updateSeat(dt) {
    if (seat && walker.moving) { seat = null; npcs.catFree(); }
    // The picture glides on to the bench, and back off it.
    const tx = seat ? (seat.spot.x + 0.5) * TILE + (seat.spot.seat === 'right' ? 1 : -1) - walker.x : 0;
    const ty = seat ? (seat.spot.y + 1) * TILE - walker.y : 0;
    const d = Math.hypot(tx - off.x, ty - off.y);
    const k = d ? Math.min(1, (110 * dt) / d) : 1;
    off.x += (tx - off.x) * k;
    off.y += (ty - off.y) * k;
    if (!seat) return;
    seat.settled = d < 1;
    seat.ms += dt * 1000;
    if (seat.book) seat.bookMs += dt * 1000;
    if (seat.todo.length && seat.ms > (seat.todo.length === 2 ? SIT_FIRST_MS : SIT_SECOND_MS)) {
      if (seat.todo.shift() === 'book' || !seat.spot.cat || !npcs.callCat(seat.spot.cat)) {
        if (!seat.book) seat.book = LAP_BOOKS[Math.floor(Math.random() * LAP_BOOKS.length)];
      }
    }
  }

  // The character on the bench, with an open book on its lap once it has got one out.
  function drawSitting(now) {
    const left = seat.spot.seat === 'left';
    const f = calm ? 0 : Math.floor(walker.clock / IDLE_FRAME_MS) % 6;
    const x = Math.round(walker.x + off.x - WALKER.w / 2);
    const y = Math.round(walker.y + off.y + TILE / 2 - WALKER.h);
    ctx.drawImage(sitSheet, (left ? 96 : 0) + f * 16, 0, 16, 32, x, y, 16, 32);
    if (!seat.book) return;
    // Drawn facing right, 8 x 6, and mirrored for the other bench.
    const by = y + 22;
    const px = (colour, bx, dy, w, h) => {
      ctx.fillStyle = colour;
      ctx.fillRect(left ? x + 16 - bx - w : x + bx, by + dy, w, h);
    };
    px('#2b2230', 9, 1, 8, 5);
    px(seat.book, 10, 2, 6, 3);
    px('#fffdf2', 10, 1, 3, 3);
    px('#fffdf2', 13, 1, 3, 3);
    px('#c9bfa6', 13, 1, 1, 3);
    // A page turns every few seconds.
    const turn = seat.bookMs % 4200;
    if (!calm && turn > 3700) px('#ffffff', turn < 3870 ? 14 : turn < 4030 ? 12 : 10, turn < 4030 ? -1 : 0, 2, 3);
  }

  let useTap = null; // the spot to open on arrival
  let lastUsed = null; // for tests
  let tagBoxes = []; // where the name tags were last drawn (screen pixels), so they can be tapped too

  function isNext(s) {
    const tx = Math.floor(walker.x / TILE);
    const ty = Math.floor(walker.y / TILE);
    return tx >= s.x - 1 && tx <= s.x + s.w && ty >= s.y - 1 && ty <= s.y + s.h;
  }

  // The thing under a tap: its own tiles first, then its picture or its name tag.
  function spotAt(at) {
    const things = spots.filter((s) => !s.go);
    const closest = (list) => list.sort((a, b) => Math.hypot(at.x / TILE - a.x - a.w / 2, at.y / TILE - a.y - a.h / 2)
      - Math.hypot(at.x / TILE - b.x - b.w / 2, at.y / TILE - b.y - b.h / 2))[0];
    const onTiles = things.filter((s) => at.x >= s.x * TILE && at.x < (s.x + s.w) * TILE && at.y >= s.y * TILE && at.y < (s.y + s.h) * TILE);
    if (onTiles.length) return closest(onTiles);
    // A thing's fixed sign on the wall opens it too.
    const signed = things.find((s) => s.sign && Math.abs(at.x - s.sign[0] * TILE) < 24 && Math.abs(at.y - s.sign[1] * TILE) < 8);
    if (signed) return signed;
    const sx = (at.x - cam.x) * pixel;
    const sy = (at.y - cam.y) * pixel;
    const tag = tagBoxes.find((b) => sx >= b.x && sx < b.x + b.w && sy >= b.y && sy < b.y + b.h);
    if (tag) return tag.spot;
    // A picture that belongs to a spot (its middle and its foot are on the spot) may stand taller than it.
    const under = placed.filter((p) => p.def.layer !== 'floor' && at.x >= p.px && at.x < p.px + p.def.w && at.y >= p.py && at.y < p.py + p.def.h);
    const onPicture = things.filter((s) => under.some((p) => {
      const mid = p.px + p.def.w / 2;
      const foot = p.py + p.def.h;
      return mid >= s.x * TILE && mid < (s.x + s.w) * TILE && foot > s.y * TILE && foot <= (s.y + s.h) * TILE + 8;
    }));
    return onPicture.length ? closest(onPicture) : null;
  }

  // A spot counts as near when the walker stands on it or on a tile touching it.
  function findNear() {
    const tx = Math.floor(walker.x / TILE);
    const ty = Math.floor(walker.y / TILE);
    // Side by side spots (the arcade cabinets): the one whose middle is closest wins.
    let best = null;
    let bestD = Infinity;
    for (const s of spots) {
      if (s.go) continue; // doors work on their own (see Doors)
      if (tx >= s.x - 1 && tx <= s.x + s.w && ty >= s.y - 1 && ty <= s.y + s.h) {
        const d = Math.abs(tx + 0.5 - (s.x + s.w / 2)) + Math.abs(ty + 0.5 - (s.y + s.h / 2));
        if (d < bestD) { best = s; bestD = d; }
      }
    }
    return best;
  }
  let scale = 3;
  let pixel = 3; // device pixels per world pixel
  let cam = { x: 0, y: 0 };
  let viewW = 0;
  let viewH = 0;
  let running = true;
  let last = performance.now();

  let basePixel = 1;
  let closeBy = 1;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    scale = Math.max(2, Math.min(4, Math.floor(Math.min(
      rect.width / (MIN_TILES_W * TILE), rect.height / (MIN_TILES_H * TILE)))));
    // A room can ask to show more of its height (room.viewTiles), so that its board is in view
    // from the door. Never smaller than 3 on a tablet.
    if (room.viewTiles && scale > 3) scale = Math.max(3, Math.min(scale, Math.floor(rect.height / (room.viewTiles * TILE))));
    // Pull back, but no further than it takes to see the whole room. Steps are whole device pixels,
    // so the pixel art stays crisp.
    const whole = Math.min(rect.width / (W * TILE), rect.height / (H * TILE + TOP));
    const back = tour ? Math.max(scale * ZOOM_OUT, Math.min(scale, whole)) * zoom : Math.max(scale * ZOOM_OUT, Math.min(scale, whole));
    pixel = Math.max(1, Math.ceil(MIN_SCALE * dpr - 0.01), Math.round(back * dpr));
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    basePixel = pixel;
    closeUp(closeBy);
  }

  // Tour mode: how much closer than usual the camera is (1 is usual).
  function closeUp(k) {
    closeBy = k;
    pixel = basePixel * k;
    viewW = canvas.width / pixel;
    viewH = canvas.height / pixel;
  }

  function updateCamera() {
    const mapW = W * TILE;
    const mapH = H * TILE + TOP;
    // Follow the walker; when the room is smaller than the screen, centre it.
    cam.x = mapW <= viewW ? (mapW - viewW) / 2 : clamp(walker.x - viewW / 2, 0, mapW - viewW);
    cam.y = mapH <= viewH ? (mapH - viewH) / 2 - TOP : clamp(walker.y - viewH / 2, -TOP, mapH - viewH - TOP);
    cam.x = Math.round(cam.x);
    cam.y = Math.round(cam.y);
  }

  // A place on the screen, in world pixels.
  function worldAt(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const dpr = canvas.width / rect.width;
    return { x: ((clientX - rect.left) * dpr) / pixel + cam.x, y: ((clientY - rect.top) * dpr) / pixel + cam.y };
  }

  // ---------- Following a finger ----------
  let touch = null; // the finger that is down: { id, x, y, startX, startY, at, moved, follow }
  let slide = null; // a direction to push in when there is no sensible way to the finger
  let replan = 0;

  function fits(x, y) {
    for (const dx of [-BODY, BODY]) for (const dy of [-BODY, BODY]) if (!walkable(Math.floor((x + dx) / TILE), Math.floor((y + dy) / TILE))) return false;
    return true;
  }

  // Can the character walk straight from one place to another?
  function clearWay(a, b) {
    const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 4);
    for (let i = 1; i <= n; i++) if (!fits(a.x + ((b.x - a.x) * i) / n, a.y + ((b.y - a.y) * i) / n)) return false;
    return true;
  }

  // ---------- Doors ----------
  // A child goes through a door by walking into it or tapping it; there is no button. Two kinds:
  // a gap at the edge of a room (walkable doorway tiles), and a door drawn on a wall, where the
  // character stands on the floor below it and pushes up, or keeps a finger on the door.
  const doors = spots.filter((s) => s.go).map((s) => {
    const gap = walkable(s.x, s.y);
    const left = s.x * TILE;
    const right = (s.x + s.w) * TILE;
    const foot = (s.y + s.h) * TILE;
    return { spot: s, gap, left, right, foot, mid: (left + right) / 2 };
  });
  let doorTap = null; // the door the child tapped, while the character walks to it
  let doorPush = 0; // how long the character has been pushing up at a wall door
  let leaving = false; // going through: fingers are ignored until the next room opens

  // ---------- The Time Machine ----------
  // Breaking things and enemies (dig-play.js), in the rooms that are given play.
  // Outdoors on a trip (room.trip) it is mud, ants and rain instead (trek-play.js).
  const dig = play && !tour ? (room.trip ? createTrekPlay : createDigPlay)({
    ctx, W, H, walker, walkable, fits, findPath, placed, room, calm, play, weaponImage: play && play.weapon && images[`weapon_${play.weapon.id}`], lidImage: play && images.gear_lid,
    picture: (name) => { const d = PROPS[name]; return { image: fineSprite(images, d, pixel), w: d.w, h: d.h }; },
    view: () => ({ x: cam.x, y: cam.y, w: viewW, h: viewH }),
    // Stop here: a walk begun with a tap, and whatever was to be opened at the end of it.
    halt() { walker.path = []; useTap = null; doorTap = null; touch = null; slide = null; },
    // Something was broken: its floor can be walked on, and its shadow goes.
    clearTiles(list) { for (const [x, y] of list) solid[y][x] = false; drawBackground(background.getContext('2d')); },
  }) : null;

  // ---------- Stepping on things ----------
  // A spot with step ({ x, y, rx, ry }, an oval in world pixels) lies flat in the floor and opens when
  // the character's feet come on to it (the portal). It opens once, then not again until they have
  // stepped off, or tapped it.
  const steps = spots.filter((s) => s.step);
  const onStep = (s) => ((walker.x - s.step.x) / s.step.rx) ** 2 + ((walker.y + 6 - s.step.y) / s.step.ry) ** 2 <= 1;
  const stepTile = (s) => ({ x: s.x + Math.floor(s.w / 2), y: s.y });
  let stoodOn; // the one underfoot (not set until the first look, so arriving on one does not open it)

  function checkSteps() {
    if (tour || leaving || !steps.length) return;
    const s = steps.find(onStep) || null;
    const fresh = s && stoodOn !== undefined && s !== stoodOn;
    stoodOn = s;
    if (!fresh || useTap === s) return;
    // Let go of the finger and walk to the middle; it opens on arrival, like a tap.
    touch = null;
    slide = null;
    walkTo(stepTile(s));
    useTap = s;
  }

  // The door (or its sign) at a place in the room, with a little room to spare for small fingers.
  function doorAt(x, y) {
    return doors.find((d) => {
      const s = d.spot;
      if (x >= d.left - 8 && x < d.right + 8 && y >= s.y * TILE - (d.gap ? 8 : 4) && y < d.foot + (d.gap ? 8 : 2)) return true;
      return Boolean(s.sign) && Math.abs(x - s.sign[0] * TILE) < 24 && Math.abs(y - s.sign[1] * TILE) < 7;
    })
      // A way in with a picture bigger than its doorway (the grand stairs): touch: areas in tiles, [x, y, w, h].
      || doors.find((d) => (d.spot.touch || []).some(([tx, ty, tw, th]) => x >= tx * TILE && x < (tx + tw) * TILE && y >= ty * TILE && y < (ty + th) * TILE)) || null;
  }

  // The tile to walk to for a door: the doorway itself, or the floor just below a wall door.
  function doorTile(d) {
    const s = d.spot;
    const tx = clamp(Math.floor(walker.x / TILE), s.x, s.x + s.w - 1);
    return d.gap ? { x: tx, y: clamp(Math.floor(walker.y / TILE), s.y, s.y + s.h - 1) } : { x: tx, y: s.y + s.h };
  }

  const inGap = (x, y) => doors.some((d) => d.gap && x >= d.spot.x && x < d.spot.x + d.spot.w && y >= d.spot.y && y < d.spot.y + d.spot.h);
  const atDoor = (d) => (d.gap
    ? walker.x >= d.left && walker.x < d.right && walker.y >= d.spot.y * TILE && walker.y < d.foot
    : walker.x >= d.left - 8 && walker.x <= d.right + 4 && walker.y >= d.foot && walker.y <= d.foot + 12);

  function checkDoors(dt) {
    if (tour || leaving || !onDoor) return;
    const d = doors.find(atDoor);
    if (!d) { doorPush = 0; return; }
    let go = d.gap || (doorTap === d && !walker.path.length);
    if (!go && touch && touch.follow) {
      // Pushing up at a wall door, not brushing past it.
      const to = worldAt(touch.x, touch.y);
      const up = d.foot - to.y;
      const wanted = up > 6 && (doorAt(to.x, to.y) === d || walker.y - to.y > 2 * Math.abs(to.x - walker.x));
      doorPush = wanted ? doorPush + dt : 0;
      go = doorPush > 0.12;
    }
    // The screen says no while a pop-up is open; it is asked again on the next frame.
    if (!go || onDoor(d.spot) === false) return;
    leaving = true;
    slide = null;
    doorTap = null;
    // A step into the doorway while the screen fades.
    walker.path = d.gap ? [] : [{ x: d.mid, y: d.foot + 6 }, { x: d.mid, y: d.foot - 6 }];
  }

  function follow(dt) {
    slide = null;
    if (leaving) return;
    if (!touch) return;
    if (!touch.follow) {
      if (performance.now() - touch.at < HOLD_MS) return;
      touch.follow = true;
    }
    // Worked out afresh every time, because the camera moves under the finger.
    const to = worldAt(touch.x, touch.y);
    const dx = to.x - walker.x;
    const dy = to.y - walker.y;
    const dist = Math.hypot(dx, dy);
    if (dist < (walker.moving ? REACHED : REACHED + 4)) { walker.path = []; return; }
    if (clearWay(walker, to)) { walker.path = [to]; replan = 0; return; }
    // Something is in the way: go round it, unless that would be a long detour. Then just push
    // towards the finger and slide along whatever is there.
    replan -= dt;
    if (replan > 0 && walker.path.length) return;
    replan = 0.12;
    const from = { x: Math.floor(walker.x / TILE), y: Math.floor(walker.y / TILE) };
    const door = doorAt(to.x, to.y);
    const tile = door ? doorTile(door) : { x: Math.floor(to.x / TILE), y: Math.floor(to.y / TILE) };
    const path = walkable(tile.x, tile.y) ? findPath(from, tile) : null;
    if (path && path.length && path.length <= dist / TILE + 6) {
      const points = path.map((t) => ({ x: t.x * TILE + TILE / 2, y: t.y * TILE + TILE / 2 }));
      while (points.length > 1 && clearWay(walker, points[1])) points.shift();
      walker.path = points;
      return;
    }
    walker.path = [];
    replan = 0;
    slide = { x: dx / dist, y: dy / dist };
  }

  // Push one way, sliding along walls. True if the character got anywhere.
  function push(move) {
    const x = walker.x + slide.x * move;
    const y = walker.y + slide.y * move;
    const goX = Math.abs(slide.x) > 0.2 && fits(x, walker.y);
    if (goX) walker.x = x;
    const goY = Math.abs(slide.y) > 0.2 && fits(walker.x, y);
    if (goY) walker.y = y;
    if (goX || goY) face(goX ? slide.x : 0, goY ? slide.y : 0);
    else face(slide.x, slide.y);
    return goX || goY;
  }

  // Turn to face the way it is going. It keeps facing the same way on near diagonals, so it does not flicker.
  function face(dx, dy) {
    if (!dx && !dy) return;
    const sideways = walker.dir === 'left' || walker.dir === 'right';
    if (Math.abs(dx) * (sideways ? 1.3 : 1) > Math.abs(dy) * (sideways ? 1 : 1.3)) walker.dir = dx > 0 ? 'right' : 'left';
    else walker.dir = dy > 0 ? 'down' : 'up';
  }

  function walkTo(target) {
    const from = { x: Math.floor(walker.x / TILE), y: Math.floor(walker.y / TILE) };
    const goal = walkable(target.x, target.y) ? target : nearestWalkable(target);
    if (!goal) return;
    let path = findPath(from, goal);
    // Outdoors, the other side of a stream may be out of reach: go to the nearest place this side of it.
    if (!path && room.wide) {
      const seen = new Set([from.y * W + from.x]);
      const queue = [from];
      let best = from;
      const far = (t) => Math.hypot(t.x - goal.x, t.y - goal.y);
      for (let i = 0; i < queue.length; i++) {
        if (far(queue[i]) < far(best)) best = queue[i];
        for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) {
          const n = { x: queue[i].x + dx, y: queue[i].y + dy };
          if (seen.has(n.y * W + n.x) || !walkable(n.x, n.y)) continue;
          seen.add(n.y * W + n.x);
          queue.push(n);
        }
      }
      path = findPath(from, best);
    }
    if (!path) return;
    walker.path = path.map((t) => ({ x: t.x * TILE + TILE / 2, y: t.y * TILE + TILE / 2 }));
    marker = { x: goal.x, y: goal.y, t: 0 };
  }

  function nearestWalkable(t) {
    // Search outwards from the tapped tile for the closest floor tile.
    const seen = new Set();
    const queue = [t];
    while (queue.length) {
      const c = queue.shift();
      const key = c.x + ',' + c.y;
      if (seen.has(key)) continue;
      seen.add(key);
      if (walkable(c.x, c.y) && !inGap(c.x, c.y)) return c; // a tap beside a doorway must not leave the room
      if (seen.size > W * H) break;
      for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) {
        const n = { x: c.x + dx, y: c.y + dy };
        if (n.x >= -1 && n.y >= -1 && n.x <= W && n.y <= H) queue.push(n);
      }
    }
    return null;
  }

  // A* search on the tile grid, 8 directions, never cutting a blocked corner.
  function findPath(a, b) {
    const key = (p) => p.y * W + p.x;
    const h = (p) => {
      const dx = Math.abs(p.x - b.x);
      const dy = Math.abs(p.y - b.y);
      return Math.max(dx, dy) + 0.41 * Math.min(dx, dy);
    };
    const open = [{ ...a, g: 0, f: h(a) }];
    const came = new Map();
    const best = new Map([[key(a), 0]]);
    const closed = new Set();
    while (open.length) {
      let i = 0;
      for (let j = 1; j < open.length; j++) if (open[j].f < open[i].f) i = j;
      const cur = open.splice(i, 1)[0];
      const ck = key(cur);
      if (closed.has(ck)) continue;
      closed.add(ck);
      if (cur.x === b.x && cur.y === b.y) {
        const out = [];
        let k = ck;
        let p = cur;
        while (came.has(k)) {
          out.unshift({ x: p.x, y: p.y });
          p = came.get(k);
          k = key(p);
        }
        return out;
      }
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          if (!dx && !dy) continue;
          const n = { x: cur.x + dx, y: cur.y + dy };
          if (!walkable(n.x, n.y)) continue;
          if (dx && dy && (!walkable(cur.x + dx, cur.y) || !walkable(cur.x, cur.y + dy))) continue;
          const g = cur.g + (dx && dy ? 1.41 : 1) + (room.rough && room.rough.has(`${n.x},${n.y}`) ? 10 : 0); // rough: go round if there is a way
          const nk = key(n);
          if (g >= (best.get(nk) ?? Infinity)) continue;
          best.set(nk, g);
          came.set(nk, { x: cur.x, y: cur.y });
          open.push({ ...n, g, f: g + h(n) });
        }
      }
    }
    return null;
  }

  function update(dt) {
    walker.clock += dt * 1000;
    npcs.update(dt, walker);
    // Follow the clock: check twice a second, redraw the still background only when the sunbeams visibly change.
    skyClock += dt;
    if (room.daylight && skyClock > 0.5) {
      skyClock = 0;
      sky = skyNow();
      nameTop();
      const next = Math.round(beamAmount() * 20) / 20;
      if (next !== beams) { beams = next; drawBackground(background.getContext('2d')); }
    }
    if (marker) {
      marker.t += dt;
      if (marker.t > 0.6) marker = null;
    }
    for (const p of puffs) p.t += dt;
    puffs = puffs.filter((p) => p.t < 0.45);
    for (const sp of sparkles) sp.t += dt;
    sparkles = sparkles.filter((sp) => sp.t < sp.life);
    for (const c of confetti) { c.t += dt; c.vy += 60 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.vx *= 0.98; }
    confetti = confetti.filter((c) => c.t < c.life);
    for (const gl of glints) gl.t += dt;
    glints = glints.filter((gl) => gl.t < 0.55);
    // A twinkling thing (room.twinkle, the bathroom's big mirror): a glint somewhere on it every so often.
    if (room.twinkle) {
      twinkleClock += dt;
      if (twinkleClock > 0.32) {
        twinkleClock = 0;
        twinkleSeed = (twinkleSeed * 9301 + 49297) % 233280;
        const a = twinkleSeed / 233280;
        twinkleSeed = (twinkleSeed * 9301 + 49297) % 233280;
        const b = twinkleSeed / 233280;
        const tw = room.twinkle;
        glint((tw.x + a * tw.w) * TILE, (tw.y + b * tw.h) * TILE);
      }
    }
    walker.steered = Boolean(touch && touch.follow);
    if (dig) dig.update(dt);
    let move = SPEED * dt * (dig && dig.speed ? dig.speed() : 1);
    follow(dt);
    const pushed = slide ? push(move) : false;
    walker.moving = walker.path.length > 0 || pushed;
    updateSeat(dt);
    if (walker.moving && !calm) {
      puffClock += dt;
      if (puffClock > 0.17) {
        puffClock = 0;
        puffCount++;
        const back = { left: [1, 0], right: [-1, 0], up: [0, 1], down: [0, -1] }[walker.dir] || [0, 0];
        const jitter = ((puffCount * 7) % 5) - 2;
        puffs.push({ x: walker.x + back[0] * 4 + (back[0] ? 0 : jitter), y: walker.y + 7 + back[1] * 2 + (back[1] ? 0 : jitter * 0.4), t: 0 });
      }
    } else puffClock = 0.17;
    while (move > 0 && walker.path.length) {
      const next = walker.path[0];
      const dx = next.x - walker.x;
      const dy = next.y - walker.y;
      const dist = Math.hypot(dx, dy);
      face(dx, dy);
      if (dist <= move) {
        walker.x = next.x;
        walker.y = next.y;
        walker.path.shift();
        move -= dist;
      } else {
        walker.x += (dx / dist) * move;
        walker.y += (dy / dist) * move;
        move = 0;
      }
    }
  }

  // The child's own pictures in the frames on the walls (room.frameArt, js/screens/frame.js), cut to the
  // middle of the picture so it fills its frame.
  const frames = room.frameArt ? placed.filter((p) => p.frame && p.def.window) : [];
  function drawFrames() {
    for (const p of frames) {
      const img = room.frameArt(p.frame);
      if (!img) continue;
      const [x, y, w, h] = p.def.window;
      const s = Math.min(img.naturalWidth / w, img.naturalHeight / h);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, (img.naturalWidth - w * s) / 2, (img.naturalHeight - h * s) / 2, w * s, h * s, p.px + x, p.py + y, w, h);
      ctx.imageSmoothingEnabled = false;
    }
  }

  function draw(now = performance.now()) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = OUTSIDE;
    if (picture) ctx.clearRect(0, 0, canvas.width, canvas.height); else ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(pixel, 0, 0, pixel, -cam.x * pixel, -cam.y * pixel);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(background, 0, -TOP);
    // Floor and wall pictures finer than the room's art are drawn here, so their detail is not lost.
    for (const p of fineFloor) ctx.drawImage(fineSprite(images, p.def, pixel), p.px, p.py, p.def.w, p.def.h);
    drawFrames();
    if (skylight) ctx.drawImage(skylight, 0, -TOP);

    if (marker) {
      const r = 3 + marker.t * 8;
      ctx.globalAlpha = Math.max(0, 1 - marker.t / 0.6);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(marker.x * TILE + 8, marker.y * TILE + 10, r, r * 0.55, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    life.drawWater(ctx, now);
    if (dig && dig.drawUnder) dig.drawUnder(now);
    drawPuffs();

    // Things further down the screen are drawn last, so they sit in front.
    // The portal lies flat in the floor, so anyone on it is drawn in front (its raised lid is portal_lid).
    // Outdoors there are hundreds of plants: only those on the screen are drawn.
    const inView = (p) => !room.wide || (p.px < cam.x + viewW && p.px + p.def.w > cam.x && p.py < cam.y + viewH && p.py + p.def.h > cam.y);
    const items = standing.filter((p) => !p.gone && inView(p)).map((p) => ({ y: ['portal', 'portal_closed', 'geography_closed'].includes(p.name) ? p.py : p.sortY, draw: () => {
      if (p.name === 'portal') return drawPortal(p, now);
      if (p.def.swirl) return drawTimeMachine(p, now);
      if (p.def.orbit) return drawGlobe(p, now);
      if (p.name.startsWith('house_jar_')) return drawJar(p, now);
      if (p.name === 'goshawk_statue') return drawStatue(p, now);
      if (p.arcade && !picture) drawArcadeHalo(p, now);
      // A prop with frames (a list of piece names, all the same size) moves through them every
      // ms milliseconds, faster while an experiment on it is playing.
      const d = p.frames ? PROPS[p.frames[Math.floor(now / (busyFx(p) ? 70 : p.ms || 150)) % p.frames.length]] : p.def;
      if (d.sw) {
        // fade: a tree turns see-through while the child is behind it.
        if (d.fade) {
          const behind = walker.x > p.px - 2 && walker.x < p.px + d.w + 2 && walker.y + 6 > p.py + 6 && walker.y + 8 < p.sortY;
          p.seeThrough = clamp((p.seeThrough || 0) + (behind ? 0.08 : -0.08), 0, 1);
          ctx.globalAlpha = 1 - 0.6 * p.seeThrough;
        }
        // A picture finer than the room's art, drawn whole (see fineSprite). shake: just hit.
        ctx.drawImage(fineSprite(images, d, pixel), p.px + (p.shake > 0 && !calm ? Math.round(Math.sin(p.shake * 60) * 1.5) : 0), p.py, d.w, d.h);
        ctx.globalAlpha = 1;
      } else if (d.sway) {
        // Plants: the leafy top leans a pixel now and then while the pot stays still.
        const cut = Math.round(d.h * d.sway);
        const lean = swayOffset(p, now);
        ctx.drawImage(images[d.sheet || 'props'], d.sx, d.sy, d.w, cut, p.px + lean, p.py, d.w, cut);
        ctx.drawImage(images[d.sheet || 'props'], d.sx, d.sy + cut, d.w, d.h - cut, p.px, p.py + cut, d.w, d.h - cut);
      } else {
        ctx.drawImage(images[d.sheet || 'props'], d.sx, d.sy, d.w, d.h, p.px, p.py, d.w, d.h);
      }
      if (p.arcade && !picture) drawArcadeGlow(p, now);
      // Photos pinned in the journal's boxes: { img, x, y, w, h } from its top left corner.
      if (p.name === 'geo_journal') for (const pin of room.pins || []) if (pin.img.complete && pin.img.naturalWidth) { ctx.imageSmoothingEnabled = true; ctx.drawImage(pin.img, p.px + pin.x, p.py + pin.y, pin.w, pin.h); ctx.imageSmoothingEnabled = false; }
      if (p.name === 'owl_teacher') drawOwlBlink(p, now);
      if (p.name === 'dr_axel') drawAxelBlink(p, now);
      if (p.name === 'mr_inkwell') drawInkwellBlink(p, now);
      if (p.name === 'shower') drawShowerWater(p, now);
    } }));
    // In tour mode the walker is invisible: it only marks where the camera looks (and which door
    // name tags show).
    if (dig) items.push(...dig.items());
    if (!tour && !(dig && dig.hidden())) items.push({ y: seat ? (seat.spot.y + seat.spot.h) * TILE + 0.5 : walker.y + TILE / 2, draw: () => (seat && seat.settled ? drawSitting(now) : drawWalker()) });
    for (const n of npcs.drawables()) items.push({ y: n.y, draw: () => n.draw(ctx, now) });
    items.sort((a, b) => a.y - b.y);
    for (const it of items) it.draw();
    if (dig) dig.drawOver();
    drawSigns();
    life.drawAir(ctx, now);
    drawPins();
    drawClocks(now);
    drawDust(now);
    drawEffects(now);
    drawSparkles();
    drawGlints();
    drawConfetti();
    drawGlow(now);
    drawGuide(now);
    drawNight(now);
    drawTags();
    drawBubble();
  }

  // Certificates pinned on the pupils' work board: setPins(['#e0523f', ...]) gives one colour per
  // certificate, filled in order into the board's six places (3 across, 2 down). A seventh (Year 6 Maths)
  // is pinned on top between the rows.
  const workBoard = placed.find((p) => p.name === 'work_board');
  let pins = [];
  function setPins(list) { pins = (list || []).slice(0, 7); }
  function drawPins() {
    if (!workBoard || !pins.length) return;
    pins.forEach((colour, i) => {
      const x = workBoard.px + (i < 6 ? 5 + (i % 3) * 11 : 10);
      const y = workBoard.py + (i < 6 ? 8 + Math.floor(i / 3) * 9 : 12);
      ctx.fillStyle = '#2b2230';
      ctx.fillRect(x, y, 9, 8);
      ctx.fillStyle = '#fbf6e6';
      ctx.fillRect(x + 1, y + 1, 7, 6);
      ctx.fillStyle = '#c9c1aa';
      ctx.fillRect(x + 2, y + 2, 5, 1);
      ctx.fillRect(x + 2, y + 4, 3, 1);
      ctx.fillStyle = colour;
      ctx.fillRect(x + 5, y + 4, 2, 2);
      ctx.fillStyle = '#e0523f';
      ctx.fillRect(x + 4, y, 1, 1);
    });
  }

  // Live classroom clocks: hour and minute hands show the real time, the red hand ticks seconds.
  const clocks = placed.filter((p) => p.name === 'clock_wall');
  function hand(cx, cy, angle, len, colour) {
    ctx.fillStyle = colour;
    for (let i = 0; i <= len; i += 0.5) {
      ctx.fillRect(Math.round(cx + Math.sin(angle) * i - 0.5), Math.round(cy - Math.cos(angle) * i - 0.5), 1, 1);
    }
  }
  function drawClocks() {
    if (!clocks.length) return;
    const t = new Date();
    const sec = t.getSeconds();
    const min = t.getMinutes() + sec / 60;
    const hr = (t.getHours() % 12) + min / 60;
    for (const c of clocks) {
      const cx = c.px + 7.5;
      const cy = c.py + 7.5;
      hand(cx, cy, (hr / 12) * Math.PI * 2, 2.6, '#2b2230');
      hand(cx, cy, (min / 60) * Math.PI * 2, 4.2, '#2b2230');
      hand(cx, cy, (sec / 60) * Math.PI * 2, 4.6, '#e0523f');
    }
  }

  // Specks of dust floating slowly in the sunlight (room.dust), only inside the beams.
  const motes = [];
  if (room.dust && room.beams) {
    let seed = 7;
    const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    for (const b of room.beams) {
      for (let i = 0; i < 14; i++) {
        const along = rnd();
        const across = rnd();
        let x;
        let y;
        if (b.dir === 'right' || b.dir === 'left') {
          x = (b.x + (b.dir === 'left' ? -1 : 1) * along * b.len * 0.75) * TILE;
          y = (b.y + across * b.w + along * (b.slant || 0) * 0.75) * TILE;
        } else {
          x = (b.x + across * b.w + along * (b.slant || 0) * 0.75) * TILE;
          y = (b.y + along * b.len * 0.75) * TILE;
        }
        if (room.skylight && !isFloor((room.grid[Math.floor(y / TILE)] || [])[Math.floor(x / TILE)])) continue; // over the floor only
        motes.push({ x, y, phase: rnd() * Math.PI * 2, speed: 0.4 + rnd() * 0.6 });
      }
    }
  }
  function drawDust(now) {
    if (!motes.length || beams <= 0) return;
    const t = now / 1000;
    for (const m of motes) {
      const a = (0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t * m.speed * 2 + m.phase))) * beams;
      ctx.fillStyle = `rgba(255, 250, 225, ${a.toFixed(2)})`;
      ctx.fillRect(Math.round(m.x + Math.sin(t * m.speed * 0.5 + m.phase) * 6), Math.round(m.y + Math.cos(t * m.speed * 0.4 + m.phase) * 4), 1, 1);
    }
  }

  // The owl teacher blinks for a moment every few seconds.
  function drawOwlBlink(p, now) {
    if (now % 4200 > 160) return;
    ctx.fillStyle = '#8a5a34';
    ctx.fillRect(p.px + 3, p.py + 8, 5, 3);
    ctx.fillRect(p.px + 9, p.py + 8, 5, 3);
    ctx.fillStyle = '#2b2230';
    ctx.fillRect(p.px + 3, p.py + 9, 5, 1);
    ctx.fillRect(p.px + 9, p.py + 9, 5, 1);
  }

  // Dr Axel blinks too, in his own rhythm.
  function drawAxelBlink(p, now) {
    if ((now + 1700) % 4700 > 160) return;
    ctx.fillStyle = '#f4a6c0';
    ctx.fillRect(p.px + 5, p.py + 6, 2, 2);
    ctx.fillRect(p.px + 9, p.py + 6, 2, 2);
    ctx.fillStyle = '#2b2230';
    ctx.fillRect(p.px + 5, p.py + 7, 2, 1);
    ctx.fillRect(p.px + 9, p.py + 7, 2, 1);
  }

  // Mr Inkwell blinks behind his round glasses.
  function drawInkwellBlink(p, now) {
    if ((now + 900) % 5100 > 170) return;
    for (const cx of [11, 19]) {
      ctx.fillStyle = '#9a63d4';
      ctx.fillRect(p.px + cx - 1, p.py + 8, 3, 5);
      ctx.fillRect(p.px + cx - 2, p.py + 9, 5, 3);
      ctx.fillStyle = '#2b2230';
      ctx.fillRect(p.px + cx - 2, p.py + 10, 5, 1);
    }
  }

  // A small open book: two white pages either side of a red spine. lift (0 to 1) raises the
  // pages like wings for flapping.
  function drawBook(x, y, lift) {
    const up = Math.round(lift * 3);
    ctx.fillStyle = '#2b2230';
    ctx.fillRect(x - 7, y - up, 7, 5); ctx.fillRect(x + 1, y - up, 7, 5);
    ctx.fillRect(x - 1, y - 1, 3, 7);
    ctx.fillStyle = '#f6f3ea';
    ctx.fillRect(x - 6, y + 1 - up, 6, 3); ctx.fillRect(x + 1, y + 1 - up, 6, 3);
    ctx.fillStyle = '#b8b0a0';
    ctx.fillRect(x - 5, y + 2 - up, 4, 1); ctx.fillRect(x + 2, y + 2 - up, 4, 1);
    ctx.fillStyle = '#e0523f';
    ctx.fillRect(x, y, 1, 5);
  }

  // The restless bookcase (library_m): its 5 by 4 compartments, as x, y of the bottom left
  // corner from the spot's top left (the case sits 2 pixels right and 1 up from its spot).
  const CASE_COLS = [6, 17, 28, 39, 50];
  const CASE_ROWS = [15, 24, 33, 42];
  const BOOK_COLOURS = ['#e0523f', '#3f7fe0', '#4cb86b', '#f2c14e', '#9a63d4', '#f08a3a'];

  // Experiments (spot field fx): play(spot) starts a short animation drawn over the room, at the
  // spot's tiles. Each kind is a function of t, from 0 at the start to 1 at the end.
  // Spots marked fx also show a small idle sign of life (the beakers bubble gently).
  let effects = [];
  const FX = {
    // Trophy room: the golden goshawk statue spreads its wings and flaps them three times.
    statue: { ms: 2400, draw(e, t) {
      const cx = e.x + 16;
      const cy = e.y + 6;
      const open = Math.sin(Math.min(1, t * 4) * Math.PI / 2) * (t > 0.85 ? (1 - t) / 0.15 : 1);
      const flap = Math.sin(t * Math.PI * 6) * 3 * open;
      for (const side of [-1, 1]) {
        for (let i = 0; i < 9; i++) {
          const len = Math.round(open * (10 - i * 0.6));
          const x = side < 0 ? cx - 5 - len : cx + 5;
          const y = Math.round(cy + i - flap * (1 - i / 9));
          ctx.fillStyle = '#2b2230';
          ctx.fillRect(x - 1, y, len + 2, 1);
          ctx.fillStyle = i < 3 ? '#fff0b8' : i % 3 === 2 ? '#c98a1e' : '#f2c14e';
          if (len > 0) ctx.fillRect(x, y, len, 1);
        }
      }
    } },
    // Trophy room: the music box lid opens and notes float up while the fanfare plays.
    musicbox: { ms: 2600, draw(e, t) {
      const bx = e.x + 8;
      const by = e.y + 13;
      const lid = Math.min(1, t * 6) * (t > 0.9 ? (1 - t) / 0.1 : 1);
      ctx.fillStyle = '#2b2230';
      ctx.fillRect(bx + 3, by - 3 - Math.round(lid * 6), 18, 3);
      ctx.fillStyle = '#8a4a30';
      ctx.fillRect(bx + 4, by - 2 - Math.round(lid * 6), 16, 1);
      if (lid > 0.5) { ctx.fillStyle = '#5b3520'; ctx.fillRect(bx + 4, by - 2, 16, 2); }
      for (let i = 0; i < 6; i++) {
        const k = (t * 1.6 - i * 0.13);
        if (k <= 0 || k >= 1) continue;
        const x = Math.round(bx + 8 + Math.sin(k * 6 + i) * 6 + (i % 3) * 3 - 3);
        const y = Math.round(by - 6 - k * 26);
        ctx.globalAlpha = Math.sin(k * Math.PI);
        ctx.fillStyle = ['#e0523f', '#3f7fe0', '#4cb86b', '#9a63d4', '#f08a3a', '#2ec4b6'][i];
        ctx.fillRect(x, y, 2, 2); ctx.fillRect(x + 1, y - 4, 1, 4); ctx.fillRect(x + 2, y - 4, 2, 1);
      }
      ctx.globalAlpha = 1;
    } },
    // Fish food: flakes drift down into the water. The tank's fish swim faster meanwhile.
    fish: { ms: 2600, draw(e, t) {
      for (let i = 0; i < 7; i++) {
        const k = Math.max(0, Math.min(1, t * 1.6 - i * 0.08));
        if (k <= 0 || k >= 1) continue;
        const x = e.x + 8 + ((i * 11) % 17) + Math.round(Math.sin(k * 6 + i) * 1.5);
        const y = e.y + 4 + Math.round(k * 20);
        ctx.fillStyle = i % 2 ? '#c8813a' : '#e8a95a';
        ctx.fillRect(x, y, 1, 1);
      }
    } },
    // Bubbling beakers: coloured bubbles pour up out of the flasks, changing colour as they go.
    beakers: { ms: 3200, draw(e, t) { beakerBubbles(e, t, 14); } },
    // Volcano: a glow in the crater, then lava blobs fly up and fall, then a puff of smoke.
    volcano: { ms: 3200, draw(e, t) {
      const cx = e.x + 16;
      const cy = e.y + 8;
      ctx.globalAlpha = 0.45 * Math.sin(Math.min(1, t * 1.2) * Math.PI);
      ctx.fillStyle = '#ff8a3b';
      ctx.fillRect(cx - 5, cy - 3, 10, 5);
      ctx.globalAlpha = 1;
      for (let i = 0; i < 18; i++) {
        const k = (t - 0.1 - i * 0.025) / 0.45;
        if (k <= 0 || k >= 1) continue;
        const vx = ((i * 37) % 21) - 10;
        const x = cx + Math.round(vx * k * 1.4);
        const y = cy - Math.round(30 * k - 34 * k * k);
        ctx.fillStyle = ['#ff4a1c', '#ff8a3b', '#ffd34d'][i % 3];
        ctx.fillRect(x, y, i % 4 === 0 ? 2 : 1, i % 4 === 0 ? 2 : 1);
      }
      for (let i = 0; i < 5; i++) {
        const k = (t - 0.45 - i * 0.06) / 0.5;
        if (k <= 0 || k >= 1) continue;
        ctx.globalAlpha = 0.6 * (1 - k);
        ctx.fillStyle = '#9a9a9a';
        const r = 2 + Math.round(k * 3);
        ctx.fillRect(cx - 4 + i * 2 - r, cy - 6 - Math.round(k * 20) - r, r * 2, r * 2);
      }
      ctx.globalAlpha = 1;
    } },
    // Magnet: the paperclips slide across and stick to the magnet, then drop back (drawClips).
    magnets: { ms: 3000, draw() {} },
    // Telescope: stars twinkle out of the big end.
    telescope: { ms: 2600, draw(e, t) {
      for (let i = 0; i < 9; i++) {
        const k = (t * 2 + i / 9) % 1;
        const x = e.x + 26 + ((i * 13) % 14) - 4;
        const y = e.y - 2 - ((i * 7) % 14);
        ctx.globalAlpha = Math.sin(k * Math.PI);
        ctx.fillStyle = i % 2 ? '#ffd34d' : '#ffffff';
        ctx.fillRect(x, y, 1, 1);
        if (k > 0.3 && k < 0.7) { ctx.fillRect(x - 1, y, 3, 1); ctx.fillRect(x, y - 1, 1, 3); }
      }
      ctx.globalAlpha = 1;
    } },
    // English room: the magnetic letters fly off the wall, whirl round and land back in place.
    letters: { ms: 2800, draw(e, t) {
      const bx = e.x;
      const by = e.y + 4;
      ctx.fillStyle = '#f7f9fc';
      ctx.fillRect(bx + 2, by + 2, 28, 23);
      const k = Math.sin(Math.min(1, t / 0.9) * Math.PI);
      LETTER_WALL.forEach(([l, x, y, c], i) => {
        const a = t * 9 + i * 0.57;
        const lx = Math.round(x + (16 - x + Math.cos(a) * (6 + (i % 3) * 3) - 2) * k);
        const ly = Math.round(y + (11 - y + Math.sin(a) * (5 + (i % 2) * 3) - 2) * k - Math.sin(t * 20 + i) * 2 * k);
        ctx.fillStyle = c;
        LETTERS[l].forEach((row, j) => [...row].forEach((ch, n) => { if (ch === '#') ctx.fillRect(bx + lx + n, by + ly + j, 1, 1); }));
      });
    } },
    // English room: the book on the stand flaps up, flies a loop round the stand and lands again.
    book: { ms: 3600, draw(e, t) {
      const sx = e.x + 15;
      const sy = e.y + 4;
      let x;
      let y;
      if (t < 0.15) { x = sx; y = sy - (t / 0.15) * 14; }
      else if (t < 0.85) {
        const a = ((t - 0.15) / 0.7) * Math.PI * 2;
        x = sx + Math.sin(a) * 26;
        y = sy - 14 - (1 - Math.cos(a)) * 10;
      } else { x = sx; y = sy - 14 + ((t - 0.85) / 0.15) * 14; }
      const flap = t > 0.97 ? 0 : (Math.sin(t * 60) + 1) / 2;
      ctx.globalAlpha = 0.25;
      ctx.fillStyle = '#2b2230';
      ctx.fillRect(Math.round(x) - 5, sy + 20, 11, 2);
      ctx.globalAlpha = 1;
      drawBook(Math.round(x), Math.round(y), flap);
    } },
    // English room: the typewriter's keys clatter and the paper rolls up with lines of typing.
    typewriter: { ms: 3000, draw(e, t) {
      const x = e.x;
      const y = e.y + 1;
      const rise = Math.round(Math.min(1, t / 0.85) * 8);
      ctx.fillStyle = '#2b2230';
      ctx.fillRect(x + 9, y - rise, 14, rise + 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x + 10, y + 1 - rise, 12, rise + 1);
      ctx.fillStyle = '#9a94a8';
      const lines = Math.floor(rise / 2);
      for (let i = 0; i < lines; i++) ctx.fillRect(x + 11, y + 2 - rise + i * 2, i === lines - 1 ? Math.round(3 + ((t * 40) % 7)) : 9 - (i % 3), 1);
      if (t < 0.9) {
        const n = Math.floor(t * 30);
        const key = (n * 5) % 14;
        ctx.fillStyle = '#2b2230';
        ctx.fillRect(x + 6 + (key % 7) * 3, y + 12 + Math.floor(key / 7) * 3, 2, 2);
      }
      if (t > 0.9) {
        ctx.fillStyle = '#ffd34d';
        ctx.fillRect(x + 28, y + 3, 2, 2); ctx.fillRect(x + 30, y + 1, 1, 1); ctx.fillRect(x + 30, y + 5, 1, 1);
      }
    } },
    // English room: books hop out of the restless bookcase and land in other places.
    bookcase: { ms: 3200, draw(e, t) {
      for (let i = 0; i < 6; i++) {
        const k = (t - i * 0.1) / 0.4;
        if (k <= 0 || k >= 1) continue;
        const from = [CASE_COLS[(i * 2) % 5], CASE_ROWS[i % 4]];
        const to = [CASE_COLS[(i * 3 + 1) % 5], CASE_ROWS[(i + 2) % 4]];
        const bx = e.x + Math.round(from[0] + (to[0] - from[0]) * k);
        const by = e.y + Math.round(from[1] + (to[1] - from[1]) * k - Math.sin(k * Math.PI) * 12);
        ctx.fillStyle = '#2b2230';
        ctx.fillRect(bx - 1, by - 8, 5, 9);
        ctx.fillStyle = BOOK_COLOURS[i];
        ctx.fillRect(bx, by - 7, 3, 7);
        ctx.fillStyle = '#f6f3ea';
        ctx.fillRect(bx, by - 5, 3, 1);
      }
    } },
    // Plant machine: the lights blink and a plant grows in the dome: shoot, leaves, then a flower.
    plant: { ms: 4200, draw(e, t) {
      const g = Math.min(1, t / 0.75);
      const top = e.y + 13 - Math.round(g * 9);
      ctx.fillStyle = '#4c9a52';
      ctx.fillRect(e.x + 16, top, 1, e.y + 13 - top);
      if (g > 0.35) {
        ctx.fillStyle = '#7cc26f';
        ctx.fillRect(e.x + 13, e.y + 9, 3, 2); ctx.fillRect(e.x + 17, e.y + 8, 3, 2);
      }
      if (g > 0.65) {
        ctx.fillStyle = '#7cc26f';
        ctx.fillRect(e.x + 12, e.y + 6, 4, 2); ctx.fillRect(e.x + 17, e.y + 5, 4, 2);
      }
      if (g >= 1) {
        ctx.fillStyle = '#ff7ab6';
        ctx.fillRect(e.x + 14, top - 2, 5, 3); ctx.fillRect(e.x + 15, top - 3, 3, 5);
        ctx.fillStyle = '#ffd34d';
        ctx.fillRect(e.x + 16, top - 1, 1, 1);
      }
      const on = Math.floor(t * 12) % 3;
      ctx.fillStyle = ['#ff8a7a', '#fff07a', '#9cf2a8'][on];
      ctx.fillRect(e.x + 6 + on * 5, e.y + 22, 3, 3);
    } },
  };
  // Paperclips on the magnet table: at rest on the right of the table, and while the magnet
  // experiment plays they slide one by one to the magnet's ends, then fall back at the end.
  const CLIPS = [[20, 15], [25, 16], [22, 18], [27, 19], [19, 19]];
  function drawClips(now) {
    for (const s of spots) {
      if (s.fx !== 'magnets') continue;
      const e = effects.find((f) => f.spot === s);
      const t = e ? (now - e.start) / FX.magnets.ms : 0;
      CLIPS.forEach(([x, y], i) => {
        const tip = i % 2 ? [13, 18] : [13, 11];
        let k = Math.max(0, Math.min(1, (t - i * 0.08) / 0.25));
        if (t > 0.85) k = Math.max(0, 1 - (t - 0.85) / 0.15);
        k = k * k;
        const cx = s.x * TILE + Math.round(x + (tip[0] + (i >> 1) * 2 - x) * k);
        const cy = s.y * TILE + Math.round(y + (tip[1] + (i % 3) - y) * k);
        ctx.fillStyle = '#2b2230';
        ctx.fillRect(cx - 1, cy - 1, 5, 3);
        ctx.fillStyle = '#c9d2dc';
        ctx.fillRect(cx, cy, 3, 1);
      });
    }
  }
  const BUBBLE = ['#7cf2b0', '#ff8ad8', '#8ad8ff', '#ffd34d'];
  function beakerBubbles(e, t, count) {
    for (let i = 0; i < count; i++) {
      const life = ((t * (count > 4 ? 3 : 1) + i / count) % 1);
      const x = e.x + 6 + ((i * 7) % 20) + Math.round(Math.sin(life * 9 + i) * 1.5);
      const y = e.y + 6 - Math.round(life * (count > 4 ? 22 : 10));
      ctx.globalAlpha = 1 - life * 0.6;
      ctx.fillStyle = BUBBLE[(i + Math.floor(t * 4)) % BUBBLE.length];
      const r = count > 4 ? (i % 3 === 0 ? 3 : 2) : 1;
      ctx.fillRect(x, y, r, r);
      if (r > 1) { ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y, 1, 1); }
    }
    ctx.globalAlpha = 1;
  }
  function busyFx(p) {
    return effects.some((e) => p.x >= e.spot.x && p.x < e.spot.x + e.spot.w && p.y >= e.spot.y && p.y < e.spot.y + e.spot.h);
  }
  function drawEffects(now) {
    effects = effects.filter((e) => now - e.start < FX[e.kind].ms);
    drawClips(now);
    for (const e of effects) FX[e.kind].draw(e, (now - e.start) / FX[e.kind].ms);
    // Idle: the beakers always bubble a little.
    for (const s of spots) {
      if (s.fx === 'beakers' && !effects.some((e) => e.spot === s)) {
        beakerBubbles({ x: s.x * TILE, y: s.y * TILE }, (now % 2400) / 2400, 3);
      }
    }
  }

  // Lit up so children can see they can be played (Scott, 1 Jan 2027): a pulse of coloured light round the
  // machine and on the floor in front, lamps chasing round its sign, and a bright screen that says PLAY.
  // With reduced motion set on the device it is lit but still.
  function drawArcadeHalo(p, now) {
    const k = calm ? 0.7 : 0.5 + 0.5 * Math.sin(now / 520 + p.x);
    const rgb = ARCADE_LIGHT[p.name] || ARCADE_LIGHT.arcade_hall;
    const light = (x, y, r, squash, a) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(1, squash);
      const g = ctx.createRadialGradient(0, 0, 2, 0, 0, r);
      g.addColorStop(0, `rgba(${rgb}, ${a.toFixed(3)})`);
      g.addColorStop(0.55, `rgba(${rgb}, ${(a * 0.45).toFixed(3)})`);
      g.addColorStop(1, `rgba(${rgb}, 0)`);
      ctx.fillStyle = g;
      ctx.fillRect(-r, -r, r * 2, r * 2);
      ctx.restore();
    };
    light(p.px + 14, p.py + 17, 32, 1, 0.5 + 0.35 * k);
    light(p.px + 14, p.py + 43, 24, 0.35, 0.55 + 0.35 * k);
  }
  function drawArcadeGlow(p, now) {
    const k = calm ? 0.7 : 0.5 + 0.5 * Math.sin(now / 520 + p.x);
    const X = p.px;
    const Y = p.py;
    // The screen: its picture, brightly lit, taking turns with the word PLAY.
    if (calm || (now + p.x * 700) % 2600 < 1400) {
      ctx.fillStyle = '#101a44';
      ctx.fillRect(X + 5, Y + 12, 18, 12);
      ctx.fillStyle = k > 0.5 ? '#fff6a8' : '#ffe14d';
      PLAY_WORD.forEach((row, y) => [...row].forEach((c, x) => { if (c === '#') ctx.fillRect(X + 6 + x, Y + 15 + y, 1, 1); }));
    } else {
      ctx.fillStyle = `rgba(190, 235, 255, ${(0.12 + 0.22 * k).toFixed(2)})`;
      ctx.fillRect(X + 5, Y + 12, 18, 12);
    }
    // Lamps chasing round the sign.
    const step = calm ? 0 : Math.floor(now / 160);
    for (let i = 0; i < 14; i++) {
      ctx.fillStyle = calm || (i + step) % 3 === 0 ? '#ffffff' : 'rgba(60, 30, 20, 0.45)';
      if (i < 7) ctx.fillRect(X + 2 + i * 4 - (i > 3 ? 1 : 0), Y + 1, 1, 1);
      else ctx.fillRect(X + 2 + (13 - i) * 4 - (13 - i > 3 ? 1 : 0), Y + 8, 1, 1);
    }
  }

  // A small bouncing "!" bubble over spots marked glow: true (the Maths board), so the child
  // can see where to go. Hidden while the walker is next to that spot.
  // The guide: a gold arrow bouncing over the place to go next (setGuide). When that place is out of
  // view, the arrow sits at the edge of the screen and points towards it.
  let guide = null;
  function drawGuide(now) {
    if (!guide || guide === near) return;
    const door = Boolean(guide.go);
    const x = (guide.x + guide.w / 2) * TILE;
    const y = guide.y * TILE + (door ? 24 : 2); // over the door itself, below its sign
    const m = 20;
    const ex = clamp(x, cam.x + m, cam.x + viewW - m);
    const ey = clamp(y, cam.y + m + 14, cam.y + viewH - m - 14);
    const away = Math.abs(ex - x) > 8 || Math.abs(ey - y) > 24;
    const angle = away ? Math.atan2(y - ey, x - ex) : Math.PI / 2;
    const bob = calm ? 0 : Math.sin(now / 220) * 2.5;
    ctx.save();
    ctx.translate(Math.round(ex), Math.round(away ? ey : y - 8));
    ctx.rotate(angle);
    ctx.translate(Math.round(bob), 0);
    const shape = (grow) => {
      ctx.beginPath();
      ctx.moveTo(9 + grow, 0); ctx.lineTo(0, -8 - grow); ctx.lineTo(0, -3 - grow); ctx.lineTo(-8 - grow, -3 - grow);
      ctx.lineTo(-8 - grow, 3 + grow); ctx.lineTo(0, 3 + grow); ctx.lineTo(0, 8 + grow);
      ctx.closePath();
      ctx.fill();
    };
    ctx.fillStyle = '#2b2230';
    shape(1.5);
    ctx.fillStyle = '#ffd34d';
    shape(0);
    ctx.restore();
  }

  // Walk to a spot (a door is walked through) as if the child had tapped it.
  function walkToSpot(s) {
    useTap = null;
    const door = doors.find((d) => d.spot === s);
    if (door) { walkTo(doorTile(door)); doorTap = door; return; }
    doorTap = null;
    if (s.step) { walkTo(stepTile(s)); return; }
    if (s.stand) { walkTo(s.stand); return; } // where to use it from
    walkTo({ x: s.x + Math.floor(s.w / 2), y: s.y + s.h });
  }

  function drawGlow(now) {
    for (const s of spots) {
      if (!s.glow || s === near || s === guide) continue;
      const bob = Math.round(Math.sin(now / 260) * 2);
      const cx = Math.round((s.x + s.w / 2) * TILE);
      const top = s.y * TILE - 13 + bob;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.fillRect(cx - 5, top + 1, 11, 12);
      ctx.fillStyle = '#2b2230';
      ctx.fillRect(cx - 6, top - 1, 12, 12);
      ctx.fillStyle = '#ffd34d';
      ctx.fillRect(cx - 5, top, 10, 10);
      ctx.fillStyle = '#2b2230';
      ctx.fillRect(cx - 1, top + 2, 2, 4);
      ctx.fillRect(cx - 1, top + 7, 2, 2);
      ctx.fillRect(cx - 1, top + 11, 2, 2);
    }
  }

  // Door names, drawn at screen size so the words stay sharp and readable.
  // Door signs (see SIGN_TEXT): a framed plaque with a light top edge, a shaded bottom edge, a
  // screw at each end and a soft shadow on the wall, lettered in Lexend so it stays sharp.
  function drawSigns() {
    ctx.setTransform(pixel, 0, 0, pixel, -cam.x * pixel, -cam.y * pixel);
    ctx.font = `700 ${SIGN_TEXT}px Lexend, system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const s of spots) {
      const text = s.signText || s.tag; // signText: words for the sign only, not the map
      if (!s.sign || !text) continue;
      const [bg, fg] = TAG_COLOURS[s.colour] || TAG_COLOURS.hall;
      const w = Math.round(ctx.measureText(text).width) + SIGN_PAD * 2;
      const x = Math.round(s.sign[0] * TILE - w / 2);
      const y = Math.round(s.sign[1] * TILE - SIGN_H / 2);
      ctx.fillStyle = 'rgba(29,27,42,0.28)';
      ctx.fillRect(x + 1, y + 1, w, SIGN_H);
      ctx.fillStyle = fg;
      ctx.fillRect(x, y, w, SIGN_H);
      ctx.fillStyle = bg;
      ctx.fillRect(x + 1, y + 1, w - 2, SIGN_H - 2);
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fillRect(x + 1, y + 1, w - 2, 1);
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.fillRect(x + 1, y + SIGN_H - 2, w - 2, 1);
      ctx.fillStyle = fg;
      ctx.globalAlpha = 0.55;
      ctx.fillRect(x + 2, y + 5, 1, 1);
      ctx.fillRect(x + w - 3, y + 5, 1, 1);
      ctx.globalAlpha = 1;
      ctx.fillText(text, x + w / 2, y + SIGN_H / 2 + 0.4);
    }
  }

  function drawTags() {
    const dpr = canvas.width / canvas.getBoundingClientRect().width || 1;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const size = Math.round(15 * dpr);
    ctx.font = `700 ${size}px Lexend, system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    tagBoxes = [];
    for (const s of spots) {
      if (!s.tag || s.sign) continue;
      // Names only appear when the goshawk is close, to encourage exploring:
      // fully shown within TAG_NEAR tiles, fading out by TAG_FAR tiles.
      const gapX = Math.max(s.x * TILE - walker.x, 0, walker.x - (s.x + s.w) * TILE);
      const gapY = Math.max(s.y * TILE - walker.y, 0, walker.y - (s.y + s.h) * TILE);
      const tiles = Math.hypot(gapX, gapY) / TILE;
      const alpha = clamp((TAG_FAR - tiles) / (TAG_FAR - TAG_NEAR), 0, 1);
      if (alpha <= 0) continue;
      ctx.globalAlpha = alpha;
      const [bg, fg] = TAG_COLOURS[s.colour] || TAG_COLOURS.hall;
      // tagX: optional pixels to move a name sideways, to match a picture drawn off its tiles.
      const wx = (s.x + s.w / 2) * TILE + (s.tagX || 0);
      // Side doorways: name above the opening. Doors in a wall: name on the wall above.
      // tagDown: optional pixels to move a name down, so it does not cover what it names.
      const wy = s.y * TILE - (room.grid[s.y][s.x] === 'D' ? 6 : -2) + (s.tagDown || 0);
      const padX = 8 * dpr;
      const h = size + 8 * dpr;
      const w = ctx.measureText(s.tag).width + padX * 2;
      let x = (wx - cam.x) * pixel;
      // Never tuck a tag under the Home button and title bar at the top of the screen.
      const y = Math.max((wy - cam.y) * pixel, 56 * dpr);
      x = Math.max(w / 2 + 4 * dpr, Math.min(canvas.width - w / 2 - 4 * dpr, x));
      ctx.fillStyle = 'rgba(29,27,42,0.85)';
      roundRect(x - w / 2, y - h / 2 + 2 * dpr, w, h, 8 * dpr);
      ctx.fillStyle = bg;
      roundRect(x - w / 2, y - h / 2, w, h, 8 * dpr);
      ctx.fillStyle = fg;
      ctx.fillText(s.tag, x, y + dpr);
      tagBoxes.push({ spot: s, x: x - w / 2, y: y - h / 2, w, h });
    }
    ctx.globalAlpha = 1;
  }

  // The colour of the hour over everything, then a warm glow round each lit lamp.
  function drawNight(now) {
    if (!sky || (sky.a < 0.005 && sky.dark < 0.02)) return;
    if (sky.a > 0) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = `rgba(${Math.round(sky.r)}, ${Math.round(sky.g)}, ${Math.round(sky.b)}, ${sky.a.toFixed(3)})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    if (sky.dark < 0.05) return;
    ctx.setTransform(pixel, 0, 0, pixel, -cam.x * pixel, -cam.y * pixel);
    ctx.globalCompositeOperation = 'lighter';
    const flicker = 1 + Math.sin(now / 900) * 0.03;
    for (const p of placed) {
      for (const l of p.def.lights || (p.def.light ? [p.def.light] : [])) {
      const cx = p.px + l.x;
      const cy = p.py + l.y;
      const r = l.r * flicker;
      const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, r);
      g.addColorStop(0, `rgba(255, 214, 140, ${(0.5 * sky.dark * (l.soft || 1)).toFixed(3)})`);
      g.addColorStop(0.45, `rgba(255, 190, 110, ${(0.2 * sky.dark * (l.soft || 1)).toFixed(3)})`);
      g.addColorStop(1, 'rgba(255, 170, 90, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      }
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  // A speech bubble over a classmate or the cat. Drawn in screen pixels so the words stay sharp.
  function drawBubble() {
    const b = npcs.currentBubble();
    if (!b) return;
    const dpr = canvas.width / canvas.getBoundingClientRect().width || 1;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const size = Math.round(14 * dpr);
    const lineH = Math.round(size * 1.3);
    const maxW = Math.min(230 * dpr, canvas.width - 24 * dpr);
    ctx.font = `600 ${size}px Lexend, system-ui, sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    // Wrap the words to fit.
    const lines = [];
    for (const text of b.lines) {
      let line = '';
      for (const word of text.split(' ')) {
        const tryLine = line ? line + ' ' + word : word;
        if (line && ctx.measureText(tryLine).width > maxW - 20 * dpr) { lines.push(line); line = word; } else line = tryLine;
      }
      lines.push(line);
    }
    const nameH = b.name ? lineH : 0;
    const w = Math.min(maxW, Math.max(...lines.map((l) => ctx.measureText(l).width), b.name ? ctx.measureText(b.name).width : 0) + 20 * dpr);
    const h = lines.length * lineH + nameH + 14 * dpr;
    const tipX = (b.x - cam.x) * pixel;
    const tipY = (b.y - cam.y) * pixel;
    const x = Math.max(w / 2 + 6 * dpr, Math.min(canvas.width - w / 2 - 6 * dpr, tipX));
    const top = Math.max(tipY - 8 * dpr - h, 56 * dpr);
    ctx.globalAlpha = clamp(b.left / 400, 0, 1);
    ctx.fillStyle = 'rgba(29,27,42,0.85)';
    roundRect(x - w / 2, top + 2 * dpr, w, h, 10 * dpr);
    ctx.fillStyle = '#ffffff';
    roundRect(x - w / 2, top, w, h, 10 * dpr);
    ctx.beginPath();
    ctx.moveTo(Math.max(x - w / 2 + 12 * dpr, Math.min(x + w / 2 - 12 * dpr, tipX)) - 6 * dpr, top + h - 1);
    ctx.lineTo(Math.max(x - w / 2 + 12 * dpr, Math.min(x + w / 2 - 12 * dpr, tipX)) + 6 * dpr, top + h - 1);
    ctx.lineTo(Math.max(x - w / 2 + 12 * dpr, Math.min(x + w / 2 - 12 * dpr, tipX)), Math.min(tipY, top + h + 10 * dpr));
    ctx.fill();
    let ty = top + 7 * dpr + lineH / 2;
    if (b.name) {
      ctx.fillStyle = b.colour || '#1d1b2a';
      ctx.font = `800 ${size}px Lexend, system-ui, sans-serif`;
      ctx.fillText(b.name, x - w / 2 + 10 * dpr, ty);
      ctx.font = `600 ${size}px Lexend, system-ui, sans-serif`;
      ty += lineH;
    }
    ctx.fillStyle = '#1d1b2a';
    for (const l of lines) { ctx.fillText(l, x - w / 2 + 10 * dpr, ty); ty += lineH; }
    ctx.globalAlpha = 1;
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  }

  function drawPuffs() {
    for (const p of puffs) {
      const k = p.t / 0.45;
      ctx.globalAlpha = 0.5 * (1 - k);
      ctx.fillStyle = '#f4efe6';
      const r = 1 + k * 2;
      ctx.beginPath();
      ctx.arc(p.x, p.y - k * 3, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // A few twinkling four point stars rise from a spot that has just been used.
  function sparkle(spot) {
    if (calm || !spot) return;
    const x0 = spot.x * TILE;
    const y0 = spot.y * TILE;
    const w = (spot.w || 1) * TILE;
    const h = (spot.h || 1) * TILE;
    for (let i = 0; i < 9; i++) {
      sparkles.push({
        x: x0 + ((i * 37) % 97) / 97 * w,
        y: y0 + ((i * 53) % 89) / 89 * h,
        vy: -6 - (i % 3) * 3,
        life: 0.6 + (i % 4) * 0.12,
        gold: i % 2 === 0,
        t: -(i % 5) * 0.05,
      });
    }
  }

  // A burst of confetti over a spot (x, y, w, h in tiles).
  const CONFETTI = ['#e0523f', '#3f7fe0', '#4cb86b', '#f2c14e', '#9a63d4', '#f08a3a', '#2ec4b6', '#ffffff'];
  function burst(spot) {
    if (calm || !spot) return;
    const cx = (spot.x + (spot.w || 1) / 2) * TILE;
    const cy = spot.y * TILE;
    for (let i = 0; i < 56; i++) {
      confetti.push({
        x: cx + (Math.random() - 0.5) * (spot.w || 1) * TILE, y: cy + Math.random() * 6,
        vx: (Math.random() - 0.5) * 70, vy: -40 - Math.random() * 50,
        life: 1.6 + Math.random() * 0.8, t: 0, c: CONFETTI[i % CONFETTI.length], w: 2 + (i % 2),
      });
    }
  }
  function drawConfetti() {
    for (const c of confetti) {
      ctx.globalAlpha = Math.min(1, 2.5 * (1 - c.t / c.life));
      ctx.fillStyle = c.c;
      const flip = Math.floor(c.t * 12 + c.x) % 2;
      ctx.fillRect(Math.round(c.x), Math.round(c.y), flip ? c.w : 2, flip ? 2 : c.w);
    }
    ctx.globalAlpha = 1;
  }

  // Bathroom showers: the water runs while the character stands on the shower's tray (its bottom tile).
  function inShower(p) {
    const tx = Math.floor(walker.x / TILE);
    const ty = Math.floor(walker.y / TILE);
    return ty === p.y + tilesOf(p.def.h) - 1 && tx >= p.x && tx <= p.x + 1;
  }
  function drawShowerWater(p, now) {
    if (!inShower(p)) return;
    const t = now / 1000;
    for (let i = 0; i < 6; i++) {
      const x = p.px + 8 + i * 2;
      for (let k = 0; k < 5; k++) {
        const y = p.py + 12 + ((t * 40 + k * 6 + (i % 2) * 3) % 28);
        ctx.fillStyle = k % 2 ? '#7cc4f0' : '#5aaee8';
        ctx.fillRect(x, Math.round(y), 1, 3);
      }
    }
    // Little splashes on the tray.
    ctx.fillStyle = '#e4f5ff';
    for (let i = 0; i < 4; i++) {
      if (Math.floor(t * 8 + i) % 2) ctx.fillRect(p.px + 7 + i * 5, p.py + 41 + (i % 2), 1, 1);
    }
  }

  // A glint at a pixel position in the room (x, y in world pixels).
  function glint(x, y) {
    if (calm) return;
    glints.push({ x: Math.round(x), y: Math.round(y), t: 0 });
  }
  function drawGlints() {
    for (const gl of glints) {
      const k = Math.sin(Math.PI * (gl.t / 0.55));
      const r = k > 0.66 ? 3 : k > 0.33 ? 2 : 1;
      ctx.globalAlpha = Math.min(1, 0.4 + k);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(gl.x - r, gl.y, r * 2 + 1, 1);
      ctx.fillRect(gl.x, gl.y - r, 1, r * 2 + 1);
      ctx.fillStyle = '#fff3b0';
      ctx.fillRect(gl.x, gl.y, 1, 1);
    }
    ctx.globalAlpha = 1;
  }

  function drawSparkles() {
    for (const sp of sparkles) {
      if (sp.t < 0) continue;
      const k = sp.t / sp.life;
      const size = Math.sin(Math.PI * k) > 0.5 ? 2 : 1;
      const x = Math.round(sp.x);
      const y = Math.round(sp.y + sp.vy * sp.t);
      ctx.globalAlpha = Math.min(1, 1.6 * (1 - k));
      ctx.fillStyle = sp.gold ? '#ffd84a' : '#ffffff';
      ctx.fillRect(x - size, y, size * 2 + 1, 1);
      ctx.fillRect(x, y - size, 1, size * 2 + 1);
    }
    ctx.globalAlpha = 1;
  }

  // The magic portal: an open hatch with steps going down into teal and gold light. The light
  // breathes, and sparks drift up out of it. With reduced motion asked for, it is a steady glow.
  function drawPortal(p, now) {
    const { w, h } = p.def;
    const t = calm ? 0 : now / 1000;
    const beat = Math.sin(t * 2);
    ctx.drawImage(fineSprite(images, p.def, pixel), p.px, p.py, w, h);
    // The middle of the opening, and the light at the bottom of the steps.
    const cx = p.px + w / 2;
    const cy = p.py + h - 26.7;
    const lx = cx + 3;
    const ly = cy + 5;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy, 17, 10.4, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.globalCompositeOperation = 'lighter';
    const teal = ctx.createRadialGradient(cx, cy - 4, 1, cx, cy - 4, 19);
    teal.addColorStop(0, `rgba(50, 190, 180, ${(0.12 + 0.12 * beat).toFixed(3)})`);
    teal.addColorStop(1, 'rgba(30, 150, 150, 0)');
    ctx.fillStyle = teal;
    ctx.fillRect(cx - 19, cy - 23, 38, 38);
    const gold = ctx.createRadialGradient(lx, ly, 1, lx, ly, 13);
    gold.addColorStop(0, `rgba(255, 205, 90, ${(0.16 + 0.14 * beat).toFixed(3)})`);
    gold.addColorStop(1, 'rgba(255, 180, 60, 0)');
    ctx.fillStyle = gold;
    ctx.fillRect(lx - 13, ly - 13, 26, 26);
    ctx.restore();
    if (calm) return;
    for (let i = 0; i < 8; i++) {
      const k = (t * 0.4 + i / 8) % 1;
      const n = Math.floor(t * 0.4 + i / 8) + i * 5;
      const x = Math.round(lx + ((n * 11) % 17) - 10 + Math.sin(t * 2 + i) * 2);
      const y = Math.round(ly - k * 33);
      ctx.globalAlpha = Math.min(1, (1 - k) * 1.6);
      ctx.fillStyle = ['#8ff5e6', '#ffe08a', '#ffffff'][i % 3];
      const r = k < 0.5 ? 2 : 1;
      ctx.fillRect(x, y, r, r);
    }
    ctx.globalAlpha = 1;
  }

  // The time machine: the swirl in its doorway turns, its light breathes and sparks drift out. With
  // reduced motion asked for, it is as it was drawn.
  function drawTimeMachine(p, now) {
    const { w, h, sw, sx, sy, sheet, swirl } = p.def;
    ctx.drawImage(fineSprite(images, p.def, pixel), p.px, p.py, w, h);
    if (calm) return;
    const t = now / 1000;
    const k = sw / w; // picture pixels to a game pixel
    const [ox, oy, rx, ry, steps] = swirl; // the middle of the doorway, its size, and where its steps are
    const cx = p.px + ox;
    const cy = p.py + oy;
    ctx.save();
    // The bottom of the oval is behind the steps.
    ctx.beginPath();
    ctx.rect(p.px, p.py, w, steps);
    ctx.clip();
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    ctx.rotate(-t * 0.7);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(images[sheet], sx + (ox - rx) * k, sy + (oy - ry) * k, rx * 2 * k, ry * 2 * k, -rx, -rx, rx * 2, rx * 2);
    ctx.globalCompositeOperation = 'lighter';
    const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, rx);
    glow.addColorStop(0, `rgba(150, 240, 255, ${(0.22 + 0.16 * Math.sin(t * 2)).toFixed(3)})`);
    glow.addColorStop(1, 'rgba(150, 120, 255, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-rx, -rx, rx * 2, rx * 2);
    ctx.restore();
    ctx.imageSmoothingEnabled = false;
    for (let i = 0; i < 7; i++) {
      const s = (t * 0.35 + i / 7) % 1;
      const a = i * 2.4 + Math.floor(t * 0.35 + i / 7) * 1.7;
      const x = Math.round(cx + Math.cos(a) * rx * (0.3 + s));
      const y = Math.round(cy + Math.sin(a) * ry * 0.5 - s * 12);
      ctx.globalAlpha = Math.sin(Math.PI * s);
      ctx.fillStyle = ['#c9fbff', '#ffe9a8', '#e3c8ff'][i % 3];
      ctx.fillRect(x, y, s < 0.5 ? 2 : 1, s < 0.5 ? 2 : 1);
    }
    ctx.globalAlpha = 1;
  }

  // The Geography globe: the time machine's swirl turns and breathes in its doorway, sparks drift out
  // and a paper plane flies round it. With reduced motion asked for, it is as it was drawn.
  function drawGlobe(p, now) {
    const { w, h, doorway, orbit } = p.def;
    ctx.drawImage(fineSprite(images, p.def, pixel), p.px, p.py, w, h);
    if (calm) return;
    const t = now / 1000;
    const [ox, oy, rx, ry, steps] = doorway;
    const cx = p.px + ox;
    const cy = p.py + oy;
    // The swirl is cut from the History machine's picture, so it always matches.
    const from = DIG_PROPS.time_machine;
    const [fx, fy, frx, fry] = from.swirl;
    const k = from.sw / from.w;
    ctx.save();
    ctx.beginPath();
    ctx.rect(p.px, p.py, w, steps);
    ctx.clip();
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    ctx.rotate(-t * 0.7);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(images[from.sheet], from.sx + (fx - frx) * k, from.sy + (fy - fry) * k, frx * 2 * k, fry * 2 * k, -rx, -rx, rx * 2, rx * 2);
    ctx.globalCompositeOperation = 'lighter';
    const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, rx);
    glow.addColorStop(0, `rgba(150, 240, 255, ${(0.22 + 0.16 * Math.sin(t * 2)).toFixed(3)})`);
    glow.addColorStop(1, 'rgba(150, 120, 255, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-rx, -rx, rx * 2, rx * 2);
    ctx.restore();
    ctx.imageSmoothingEnabled = false;
    // Light spilling round the brass ring, breathing in time with the middle.
    ctx.save();
    ctx.beginPath();
    ctx.rect(p.px, p.py, w, steps);
    ctx.clip();
    ctx.beginPath(); // outside the doorway only, so the swirl is not washed out
    ctx.rect(p.px, p.py, w, h);
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.clip('evenodd');
    ctx.globalCompositeOperation = 'lighter';
    const halo = ctx.createRadialGradient(cx, cy, rx, cx, cy, rx * 1.9);
    halo.addColorStop(0, `rgba(150, 220, 255, ${(0.2 + 0.16 * Math.sin(t * 2)).toFixed(3)})`);
    halo.addColorStop(1, 'rgba(150, 120, 255, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(cx - rx * 2, cy - rx * 2, rx * 4, rx * 4);
    ctx.restore();
    for (let i = 0; i < 7; i++) {
      const s = (t * 0.35 + i / 7) % 1;
      const a = i * 2.4 + Math.floor(t * 0.35 + i / 7) * 1.7;
      const x = Math.round(cx + Math.cos(a) * rx * (0.3 + s));
      const y = Math.round(cy + Math.sin(a) * ry * 0.5 - s * 12);
      ctx.globalAlpha = Math.sin(Math.PI * s);
      ctx.fillStyle = ['#c9fbff', '#ffe9a8', '#e3c8ff'][i % 3];
      ctx.fillRect(x, y, s < 0.5 ? 2 : 1, s < 0.5 ? 2 : 1);
    }
    ctx.globalAlpha = 1;
    drawPaperPlane(p, orbit, t);
  }

  // Round the globe once every nine seconds: across the front, then away behind it.
  function drawPaperPlane(p, [ox, oy, rx, ry, lean, gx, gy, gr], t) {
    const at = (a) => {
      const x = Math.cos(a) * rx;
      const y = Math.sin(a) * ry;
      return [p.px + ox + x * Math.cos(lean) - y * Math.sin(lean), p.py + oy + x * Math.sin(lean) + y * Math.cos(lean)];
    };
    ctx.save();
    // On the far half the globe hides it: everything outside the globe is left to draw on.
    const hide = (a) => {
      if (Math.sin(a) >= 0) return false;
      const [x, y] = at(a);
      return Math.hypot(x - p.px - gx, y - p.py - gy) < gr;
    };
    const a = (t / 9) * Math.PI * 2;
    // A dotted trail behind it.
    ctx.fillStyle = '#c9fbff';
    for (let i = 1; i <= 7; i++) {
      const b = a - 0.09 - i * 0.09;
      if (hide(b)) continue;
      const [x, y] = at(b);
      ctx.globalAlpha = 0.8 * (1 - i / 8);
      ctx.fillRect(Math.round(x), Math.round(y), i < 4 ? 2 : 1, i < 4 ? 2 : 1);
    }
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.rect(p.px - 20, p.py - 20, p.def.w + 40, p.def.h + 40);
    if (Math.sin(a) < 0) ctx.arc(p.px + gx, p.py + gy, gr, 0, Math.PI * 2, true);
    ctx.clip();
    const [x, y] = at(a);
    const [nx, ny] = at(a + 0.01);
    const size = 1 + 0.2 * Math.sin(a); // nearer, so a little bigger
    ctx.translate(x, y);
    ctx.rotate(Math.atan2(ny - y, nx - x));
    // Flying leftwards, turn it over so the upper wing stays on top.
    ctx.scale(size, nx < x ? -size : size);
    const wing = (points, colour) => {
      ctx.beginPath();
      points.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
      ctx.closePath();
      ctx.fillStyle = colour;
      ctx.fill();
      ctx.lineWidth = 0.7;
      ctx.strokeStyle = '#3a2a3a';
      ctx.stroke();
    };
    wing([[7, 0], [-6, -5], [-3, 0]], '#ffffff');
    wing([[7, 0], [-3, 0], [-5, 3]], '#c3d6ee');
    ctx.restore();
  }

  // The golden goshawk (a 100 day streak): a soft gold glow that breathes, and gold sparkles drifting
  // up past it. With reduced motion asked for, only a steady glow.
  function drawStatue(p, now) {
    const { w, h } = p.def;
    const t = calm ? 0 : now / 1000;
    const cx = p.px + w / 2;
    const cy = p.py + h * 0.42;
    const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, 58);
    glow.addColorStop(0, `rgba(255, 226, 120, ${(0.7 + 0.15 * Math.sin(t * 1.6)).toFixed(3)})`);
    glow.addColorStop(0.55, 'rgba(255, 214, 90, 0.28)');
    glow.addColorStop(1, 'rgba(255, 214, 90, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 58, cy - 58, 116, 116);
    ctx.fillStyle = 'rgba(30, 20, 30, 0.25)';
    ctx.beginPath();
    ctx.ellipse(cx, p.py + h - 1, 23, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.drawImage(fineSprite(images, p.def, pixel), p.px, p.py, w, h);
    if (calm) return;
    for (let i = 0; i < 12; i++) {
      const k = (t * 0.16 + i / 12) % 1;
      const n = Math.floor(t * 0.16 + i / 12) + i * 7;
      const x = Math.round(cx + ((n * 23) % 81) - 40 + Math.sin(t * 1.3 + i) * 3);
      const y = Math.round(p.py + h - 6 - k * (h + 6));
      ctx.globalAlpha = Math.sin(k * Math.PI) * (0.6 + 0.4 * Math.sin(t * 5 + i * 2));
      ctx.fillStyle = ['#fff6c9', '#ffe278', '#ffffff'][i % 3];
      ctx.fillRect(x, y, 1, 1);
      if (i % 2) { ctx.fillRect(x - 1, y, 3, 1); ctx.fillRect(x, y - 1, 1, 3); }
    }
    ctx.globalAlpha = 1;
  }

  // The house points jar never sits still, so children notice it and want to look: a warm glow that
  // breathes, marbles dropping in, twinkles around it and a little hop now and then. With reduced
  // motion asked for, only a steady glow.
  function drawJar(p, now) {
    const { w, h } = p.def;
    const t = calm ? 0 : now / 1000;
    const cx = p.px + w / 2;
    const glow = ctx.createRadialGradient(cx, p.py + 26, 4, cx, p.py + 26, 30);
    glow.addColorStop(0, `rgba(255, 214, 90, ${(0.55 + 0.25 * Math.sin(t * 3)).toFixed(3)})`);
    glow.addColorStop(1, 'rgba(255, 214, 90, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 30, p.py - 8, 60, 60);
    const beat = t % 3.6; // two quick hops every few seconds
    const hop = !calm && beat < 0.5 ? Math.round(Math.abs(Math.sin(beat * Math.PI * 4)) * 3) : 0;
    ctx.drawImage(fineSprite(images, p.def, pixel), p.px, p.py - hop, w, h);
    if (calm) return;
    const MARBLES = ['#2ec4b6', '#ff7a59', '#ffc94d', '#c38bff', '#5ab4e0', '#7fd069'];
    const drop = (t % 1.2) / 0.8; // a marble falls down the glass, then a short wait
    if (drop < 1) {
      const n = Math.floor(t / 1.2);
      const x = Math.round(cx - 2 + ((n * 7) % 11) - 5);
      const y = Math.round(p.py + 12 + drop * drop * 24 - hop);
      ctx.fillStyle = '#2b2230'; // round, like the marbles in the jar
      ctx.fillRect(x + 1, y, 3, 5);
      ctx.fillRect(x, y + 1, 5, 3);
      ctx.fillStyle = MARBLES[n % MARBLES.length];
      ctx.fillRect(x + 1, y + 1, 3, 3);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x + 1, y + 1, 1, 1);
    }
    [[-4, 8], [w + 3, 14], [-1, 28], [w + 1, 33], [6, -5], [w - 5, -8]].forEach(([dx, dy], i) => {
      const k = Math.sin((t * 2.2 + i * 1.9) % (Math.PI * 2));
      if (k <= 0.2) return;
      const r = k > 0.75 ? 2 : 1;
      const x = p.px + dx;
      const y = p.py + dy;
      ctx.fillStyle = i % 2 ? '#ffffff' : '#ffd84a';
      ctx.fillRect(x - r, y, r * 2 + 1, 1);
      ctx.fillRect(x, y - r, 1, r * 2 + 1);
    });
  }

  function drawWalker() {
    const row = WALKER.order.indexOf(walker.dir);
    const sheet = walker.moving ? images.run : images.idle;
    const frame = Math.floor(walker.clock / (walker.moving ? STEP_FRAME_MS : IDLE_FRAME_MS)) % WALKER.frames;
    const sx = (row * WALKER.frames + frame) * WALKER.w;
    const x = Math.round(walker.x + off.x - WALKER.w / 2);
    const y = Math.round(walker.y + off.y + TILE / 2 - WALKER.h);
    // Soft shadow under the feet.
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath();
    ctx.ellipse(walker.x + off.x, walker.y + off.y + 6, 5, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    // A little hop or two when the goshawk arrives in a room.
    const since = (performance.now() - arrivedAt) / 1000;
    const hop = !calm && since < 0.55 ? Math.abs(Math.sin(Math.PI * since / 0.275)) * 4 * (1 - since / 0.55) : 0;
    ctx.drawImage(sheet, sx, 0, WALKER.w, WALKER.h, x, Math.round(y - hop), WALKER.w, WALKER.h);
  }

  function frame(now) {
    if (!running) return;
    if (!canvas.isConnected) { stop(); return; }
    // Cap the step so a pause (app in the background) does not jump.
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    checkDoors(dt);
    checkSteps();
    if (useTap && !walker.path.length) {
      const s = useTap;
      useTap = null;
      use(s);
    }
    const now2 = findNear();
    if (now2 !== near) {
      near = now2;
      if (onNear) onNear(near);
    }
    updateCamera();
    draw();
    requestAnimationFrame(frame);
  }

  function tap(clientX, clientY) {
    if (leaving) return;
    doorTap = null;
    useTap = null;
    const at = worldAt(clientX, clientY);
    const t = { x: Math.floor(at.x / TILE), y: Math.floor(at.y / TILE) };
    if (life.tapWater(at.x, at.y) && onWater) onWater();
    // Tapping a classmate or the cat: a joke or a meow, and the goshawk stays put.
    if (npcs.tap(at.x, at.y, walker)) return;
    if (dig && dig.over()) return;
    if (onTap && onTap(t) === false) return;
    const door = onDoor ? doorAt(at.x, at.y) : null;
    if (door) {
      walkTo(doorTile(door));
      doorTap = door;
      return;
    }
    const thing = spotAt(at);
    if (thing) {
      // Standing next to it: open straight away. Otherwise walk over first.
      if (thing.step ? onStep(thing) : isNext(thing)) { walker.path = []; use(thing); return; }
      walkToSpot(thing);
      useTap = thing;
      return;
    }
    if (seat) { seat = null; npcs.catFree(); } // a tap on any floor gets up, even the tile beside the bench
    walkTo(t);
  }

  function onDown(e) {
    e.preventDefault();
    if (touch || e.button > 0) return; // one finger at a time
    touch = { id: e.pointerId, x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY, at: performance.now(), moved: false, follow: false };
    replan = 0;
    // Keep hearing from this finger even when it passes over a button.
    try { canvas.setPointerCapture(e.pointerId); } catch { /* not supported: fine */ }
  }

  function onMove(e) {
    if (!touch || e.pointerId !== touch.id) return;
    touch.x = e.clientX;
    touch.y = e.clientY;
    if (!touch.moved && Math.hypot(touch.x - touch.startX, touch.y - touch.startY) > DRAG_PIXELS) {
      touch.moved = true;
      doorTap = null;
      useTap = null;
      touch.follow = true;
    }
  }

  function onUp(e) {
    if (!touch || e.pointerId !== touch.id) return;
    const was = touch;
    touch = null;
    slide = null;
    if (was.follow && !leaving) walker.path = []; // the finger lifted: stop here
    if (e.type === 'pointerup' && !was.moved && performance.now() - was.at < TAP_MS) tap(was.x, was.y);
  }

  // Stops iPads sending a second, pretend click, which could close a card the tap has just opened.
  const noGhost = (e) => e.preventDefault();
  const listeners = [['pointerdown', onDown], ['pointermove', onMove], ['pointerup', onUp], ['pointercancel', onUp], ['touchend', noGhost]];

  const observer = new ResizeObserver(resize);
  if (picture) {
    pixel = 2;
    canvas.width = W * TILE * pixel;
    canvas.height = (H * TILE + TOP) * pixel;
    viewW = W * TILE;
    viewH = H * TILE + TOP;
    cam.y = -TOP;
    draw();
    running = false;
  } else {
    observer.observe(canvas);
    if (!tour) for (const [type, fn] of listeners) canvas.addEventListener(type, fn, { passive: false });
    resize();
    requestAnimationFrame((t) => { last = t; frame(t); });
  }

  function stop() {
    if (running && dig) dig.leave();
    running = false;
    observer.disconnect();
    for (const [type, fn] of listeners) canvas.removeEventListener(type, fn);
  }

  return {
    // Start an experiment's animation (spot.fx), restarting it if it is already playing.
    play(spot) {
      if (!spot || !FX[spot.fx]) return;
      effects = effects.filter((e) => e.spot !== spot);
      effects.push({ kind: spot.fx, spot, x: spot.x * TILE, y: spot.y * TILE, start: performance.now() });
    },
    stop,
    sparkle,
    glint,
    burst,
    walkTo,
    // The guide arrow (a spot's id, or null for none), and walking there.
    setGuide(id) { guide = spots.find((s) => s.id === id) || null; },
    goToSpot(id, open = false) {
      const s = spots.find((x) => x.id === id);
      if (!s) return;
      walkToSpot(s);
      if (open && !s.go) useTap = s;
    },
    near: () => near,
    // For tests: every usable spot, where it is on the page, and the last one opened.
    things: () => spots.filter((x) => !x.go).map((x) => x.id),
    screenOf(id) {
      const x = spots.find((v) => v.id === id);
      const r = canvas.getBoundingClientRect();
      const k = (pixel * r.width) / canvas.width;
      return { x: r.left + ((x.x + x.w / 2) * TILE - cam.x) * k, y: r.top + ((x.y + x.h / 2) * TILE - cam.y) * k };
    },
    // Put the character on floor a few tiles from a spot, ready to be tapped from there.
    standAway(id) {
      const s2 = spots.find((v) => v.id === id);
      for (let d = 3; d < 12; d++) {
        for (const [dx, dy] of [[0, d], [-d, 2], [d, 2], [0, -d]]) {
          const tx = s2.x + Math.floor(s2.w / 2) + dx;
          const ty = s2.y + s2.h - 1 + dy;
          if (walkable(tx, ty) && !inGap(tx, ty)) { walker.x = tx * TILE + TILE / 2; walker.y = ty * TILE + TILE / 2; walker.path = []; lastUsed = null; return true; }
        }
      }
      return false;
    },
    used: () => lastUsed,
    dig: () => dig && dig.debug(),
    swing() { if (dig) dig.swing(); }, // the Time Machine's combat button
    tapAt(x, y) { const r = canvas.getBoundingClientRect(); const k = (pixel * r.width) / canvas.width; return { x: r.left + (x - cam.x) * k, y: r.top + (y - cam.y) * k }; },
    seat: () => seat && { id: seat.spot.id, book: Boolean(seat.book), todo: seat.todo },
    setPins,
    // For tests: where the walker is, in tiles.
    position: () => ({ x: Math.floor(walker.x / TILE), y: Math.floor(walker.y / TILE), moving: walker.moving, px: walker.x, py: walker.y, dir: walker.dir, scale: pixel / (window.devicePixelRatio || 1) }),
    isWalkable: walkable,
    // Tour mode: look at this place (world pixels). The camera stops at the room's edges as usual.
    aim(x, y) { walker.x = x; walker.y = y; walker.path = []; },
    closeUp,
    npcs: () => npcs.debug(),
    // Dorm pets: feed or play (npcs.js care).
    care: (id, what) => npcs.care(id, what, walker),
    sky: () => sky && { ...sky, beams },
  };
}

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
