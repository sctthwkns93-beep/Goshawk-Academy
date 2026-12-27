// Things painted onto a room's floor once, in code: stone paths (room.paths) and soft shadows
// under standing props (room.shadows). Drawn into the still background, so they cost nothing
// per frame. Pictures set into the floor, like the crest, are ordinary floor layer props.
import { TILE } from './sprites.js';

const STONE = '#cdc3b0';
const STONE_LIGHT = '#ddd5c4';
const JOINT = '#9b907d';
const EDGE = '#857a68';

// A repeatable number from a tile position, so the stones look different but never change.
function hash(x, y, k) {
  let h = (x * 374761393 + y * 668265263 + k * 2147483647) | 0;
  h = (h ^ (h >>> 13)) * 1274126177;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// Each path is { tiles: [[x, y], ...] } or { ring: { x, y, w, h, hole: { x, y, w, h } } }
// (every tile in the outer box that is not in the hole).
function pathTiles(path) {
  if (path.tiles) return path.tiles;
  const { x, y, w, h, hole } = path.ring;
  const out = [];
  for (let ty = y; ty < y + h; ty++) {
    for (let tx = x; tx < x + w; tx++) {
      const inHole = hole && tx >= hole.x && tx < hole.x + hole.w && ty >= hole.y && ty < hole.y + hole.h;
      if (!inHole) out.push([tx, ty]);
    }
  }
  return out;
}

// One tile of the stone path at pixel X, Y. x and y pick its pattern. The fishing game's bank uses it too.
export function flagstones(g, X, Y, x, y) {
  g.fillStyle = STONE;
  g.fillRect(X, Y, TILE, TILE);
  // Irregular flagstones: one joint up and down, and one across each half.
  const vx = 4 + Math.floor(hash(x, y, 1) * 8);
  const hl = 3 + Math.floor(hash(x, y, 2) * 9);
  const hr = 3 + Math.floor(hash(x, y, 3) * 9);
  g.fillStyle = JOINT;
  g.fillRect(X + vx, Y, 1, TILE);
  g.fillRect(X, Y + hl, vx, 1);
  g.fillRect(X + vx + 1, Y + hr, TILE - vx - 1, 1);
  // A lighter top edge on each stone.
  g.fillStyle = STONE_LIGHT;
  g.fillRect(X, Y, vx, 1);
  g.fillRect(X + vx + 1, Y, TILE - vx - 1, 1);
  g.fillRect(X, Y + hl + 1, vx, 1);
  g.fillRect(X + vx + 1, Y + hr + 1, TILE - vx - 1, 1);
}

function paintPaths(g, room, isFloor) {
  for (const path of room.paths || []) {
    const set = new Set();
    const tiles = pathTiles(path).filter(([x, y]) => isFloor(x, y));
    for (const [x, y] of tiles) set.add(x + ',' + y);
    for (const [x, y] of tiles) {
      const X = x * TILE;
      const Y = y * TILE;
      flagstones(g, X, Y, x, y);
      // A dark edge where the path meets plain floor.
      g.fillStyle = EDGE;
      if (!set.has(x + ',' + (y - 1))) g.fillRect(X, Y, TILE, 1);
      if (!set.has(x + ',' + (y + 1))) g.fillRect(X, Y + TILE - 1, TILE, 1);
      if (!set.has((x - 1) + ',' + y)) g.fillRect(X, Y, 1, TILE);
      if (!set.has((x + 1) + ',' + y)) g.fillRect(X + TILE - 1, Y, 1, TILE);
    }
  }
}

// A soft oval under every prop that stands on the floor and blocks walking.
function paintShadows(g, placed) {
  for (const p of placed) {
    const d = p.def;
    // shadow: how many pixels wide, for things that do not block the way.
    if (d.layer || !(d.shadow || (d.block && d.block[0]))) continue;
    const cx = p.px + d.w / 2;
    const cy = p.py + d.h - 1;
    const rx = (d.shadow || Math.min(d.w, d.block[0] * TILE)) / 2 + 1;
    g.fillStyle = 'rgba(40, 30, 60, 0.07)';
    g.beginPath(); g.ellipse(cx, cy, rx + 1.5, 3.8, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(40, 30, 60, 0.11)';
    g.beginPath(); g.ellipse(cx, cy, rx - 1, 2.4, 0, 0, Math.PI * 2); g.fill();
  }
}

// Called by the engine after the floor and walls, before rugs and wall pictures.
export function paintGround(g, room, placed, isFloor) {
  paintPaths(g, room, isFloor);
  if (room.shadows) paintShadows(g, placed);
}
