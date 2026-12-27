// The map of the maze being explored in the Time Dig. It fills in as rooms are found: a room not yet
// visited shows as a question mark once a door leading to it has been seen.
const STEP = { n: [0, -1], e: [1, 0], s: [0, 1], w: [-1, 0] };
const [W, H, GX, GY] = [30, 22, 40, 32]; // a room, and the distance from one to the next

// rooms: the visit's rooms by id. here: the id of the one the child is in. Returns an SVG string.
export function mazeMap(rooms, here) {
  const seen = Object.values(rooms).filter((r) => r.seen);
  const shown = new Map(seen.map((r) => [r.id, r]));
  for (const r of seen) for (const id of Object.values(r.doors)) shown.set(id, rooms[id]);
  const list = [...shown.values()];
  const xs = list.map((r) => r.at.x);
  const ys = list.map((r) => r.at.y);
  const [x0, y0] = [Math.min(...xs), Math.min(...ys)];
  const px = (r) => 6 + (r.at.x - x0) * GX;
  const py = (r) => 14 + (r.at.y - y0) * GY;
  const wide = 12 + (Math.max(...xs) - x0) * GX + W;
  const tall = 20 + (Math.max(...ys) - y0) * GY + H;
  const doors = seen.flatMap((r) => Object.keys(r.doors).map((side) => {
    const [dx, dy] = STEP[side];
    const cx = px(r) + W / 2;
    const cy = py(r) + H / 2;
    return `<path d="M${cx} ${cy}l${dx * GX} ${dy * GY}" stroke="#1d1b2a" stroke-width="11"/><path d="M${cx} ${cy}l${dx * GX} ${dy * GY}" stroke="#d9b679" stroke-width="6"/>`;
  }));
  const boxes = list.map((r) => {
    const [x, y] = [px(r), py(r)];
    const mid = `x="${x + W / 2}" y="${y + H / 2 + 5}" text-anchor="middle" font-weight="800" font-size="14"`;
    const inside = !r.seen ? `<text ${mid} fill="#fff">?</text>`
      : r.id === here ? `<circle cx="${x + W / 2}" cy="${y + H / 2}" r="6.5" fill="#e0523f" stroke="#fff" stroke-width="2"/>`
        : r.kind === 'start' ? `<path d="M${x + 9} ${y + 12}l6-6 6 6v6h-12z" fill="#2f3f9e"/>`
          : r.kind === 'chest' ? `<rect x="${x + 8}" y="${y + 6}" width="14" height="11" rx="2" fill="#8a4b2a" stroke="#1d1b2a"/><rect x="${x + 13}" y="${y + 10}" width="4" height="4" fill="#ffc94d"/>` : '';
    const way = r.seen && r.way && r.way.open ? `<circle cx="${x + W - 7}" cy="${y + H - 7}" r="5" fill="#8ff5e6" stroke="#8a5a1e" stroke-width="2.5"/>` : '';
    const gate = r.seen && r.gate ? `<rect x="${x + W / 2 - 6}" y="${y - 9}" width="12" height="10" rx="2" fill="#6b7280" stroke="#1d1b2a" stroke-width="2"/><path d="M${x + W / 2 - 2} ${y - 8}v8M${x + W / 2 + 2} ${y - 8}v8" stroke="#1d1b2a"/>` : '';
    return `${gate}<rect x="${x}" y="${y}" width="${W}" height="${H}" rx="4" fill="${r.seen ? '#f3dcae' : '#7d7787'}" stroke="#1d1b2a" stroke-width="2.5"/>${inside}${way}`;
  });
  return `<svg viewBox="0 0 ${wide} ${tall}" width="${wide}" height="${tall}" role="img" aria-label="Map of the rooms found so far">${doors.join('')}${boxes.join('')}</svg>`;
}
