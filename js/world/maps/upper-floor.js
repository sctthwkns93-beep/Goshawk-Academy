// The shape shared by the Old History Room and the Old Geography Room, so the two always match (Scott,
// 28 Dec 2026): a lower floor with the machine in the middle, and stairs on one side up to a higher floor
// above it, whose whole back wall is one long cupboard. One room is the mirror image of the other.
// 21 x 22 tiles. Rows 1 to 7 are the upper floor, 8 and 9 the drop, 10 to 20 the lower floor.
const W = 21;

// stairs: 'left' or 'right'; the shop goes on the other side.
export function upperFloorRoom(stairs) {
  const sx = stairs === 'left' ? 2 : 16;
  const row = (y) => Array.from({ length: W }, (_, x) => {
    if (y === 21) return x >= 9 && x <= 11 ? 'D' : '#';
    if (x === 0 || x === W - 1 || y === 0) return '#';
    if (y <= 2) return 'W';
    if (y === 8 || y === 9) return x >= sx && x < sx + 3 ? '.' : 'W';
    return '.';
  }).join('');
  return {
    grid: Array.from({ length: 22 }, (_, y) => row(y)),
    // The upper floor's boards are paler, so it reads as higher.
    floorAreas: [{ x: 1, y: 3, w: 19, h: 5, floor: 'dig_pine' }],
    // The machine, leaving a path one tile wide up to its doorway (x, y, w, h).
    blocked: [[7, 10, 7, 4], [7, 14, 3, 3], [11, 14, 3, 3]],
    props: [
      { name: 'dig_stairs_up', x: sx, y: 7 },
      // A banister either side of the stairs. Someone at the edge of the upper floor stands behind it.
      ...(stairs === 'left'
        ? [{ name: 'dig_rail_1', x: 1, y: 7, oy: 2 }, { name: 'dig_rail_15', x: 5, y: 7, oy: 2 }]
        : [{ name: 'dig_rail_15', x: 1, y: 7, oy: 2 }, { name: 'dig_rail_1', x: 19, y: 7, oy: 2 }]),
      { name: 'plant', x: 1, y: 4, ox: -7 },
      { name: 'plant', x: 18, y: 4, ox: 7 },
      { name: 'dig_stairs', x: 9, y: 20 },
    ],
    shopX: stairs === 'left' ? 15 : 1,
    start: { x: 10, y: 19, dir: 'up' },
    machine: { x: 10, y: 15, dir: 'down' }, // on the machine's deck
    cupboard: { x: 10, y: 5, dir: 'up' }, // in front of the cupboard
  };
}

// Three desks down each side, the same places in both rooms. Two kinds take turns; a kind that is three
// tiles tall (tall) starts a row higher.
export function desks([a, b]) {
  return [12, 15, 18].flatMap((y, i) => [2, 17].map((x) => {
    const { name, tall } = (i + (x === 2 ? 0 : 1)) % 2 ? b : a;
    return { name, x, y: tall ? y - 1 : y };
  }));
}
