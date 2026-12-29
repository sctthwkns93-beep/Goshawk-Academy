// The map of a trip, with its grid: small in the corner of the screen, and big when it is tapped. The
// river, the stream, the bridges and the trails are on it, but never where the mission is
// hidden. Once Years 2 and 3 have their clue, its square is gold. With binoculars from the shop, the animals are too.
import { el } from '../ui.js';
import { notesOnMap } from '../data/trip.js';
import { TRIPS } from '../content/trip-places.js';
import { SQUARE } from '../world/maps/amazon.js';

const INK = {
  amazon: { t: '#4f7f52', g: '#a9c97a', p: '#e3c78f', w: '#5aa9b0', b: '#8a5a34' },
  sahara: { t: '#b98d62', g: '#f0dfb2', p: '#cfa562', w: '#e0ab52', r: '#7d4526', b: '#e2ac73' }, // r: the ridge
};

// The land as a small picture, made once for each trip.
function landPicture(trip) {
  if (trip.chart) return trip.chart;
  const { W, H, kind } = trip.land;
  const c = document.createElement('canvas');
  c.width = W * 4;
  c.height = H * 4;
  const g = c.getContext('2d');
  kind.forEach((row, y) => row.forEach((k, x) => { g.fillStyle = INK[trip.place][k]; g.fillRect(x * 4, y * 4, 4, 4); }));
  trip.chart = c.toDataURL();
  return trip.chart;
}

// big: with the numbers round the edge, a compass and the canoe marked.
export function tripMap(trip, at, big = false) {
  const { W, H, canoe, stone, bridges } = trip.land;
  const { across, up, letters, east, north } = trip.grid;
  const [left, foot, top] = big ? [8, 8, 2] : [0, 0, 0];
  const lines = [...Array(across + 1).keys()].map((i) => `<path d="M${left + i * SQUARE} ${top}v${H}"/>`).join('') + [...Array(up + 1).keys()].map((i) => `<path d="M${left} ${top + i * SQUARE}h${W}"/>`).join('');
  const word = (x, y, text) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="4.6" font-weight="800" fill="#fffaf0">${text}</text>`;
  // Letters and numbers name the squares, so they sit beside the middle of each. Four figure references
  // name the lines, so they sit at the lines, as on an Ordnance Survey map.
  const shift = letters ? SQUARE / 2 : 0;
  const names = !big ? '' : [...Array(letters ? across : across + 1).keys()].map((i) => word(left + i * SQUARE + shift, top + H + 6, letters ? 'ABCDEFGHIJ'[i] : east + i)).join('')
    + [...Array(letters ? up : up + 1).keys()].map((i) => word(4, top + H - i * SQUARE - shift + 1.7, letters ? i + 1 : north + i)).join('');
  const marks = !big ? '' : `<circle cx="${left + canoe.x + canoe.w / 2}" cy="${top + canoe.y + canoe.h / 2}" r="1.9" fill="#fffaf0" stroke="#1d1b2a" stroke-width="0.6"/>`
    + (trip.done ? `<path d="M${left + trip.land.goal.x} ${top + trip.land.goal.y}v-5l5 1.6-5 1.8" fill="#2f5fc4" stroke="#1d1b2a" stroke-width="0.6"/>` : '')
    + `<g transform="translate(${left + W + 6} ${top + 9})"><path d="M0-5l2.400 7L0 .6-2.400 2z" fill="#ffc94d" stroke="#1d1b2a" stroke-width="0.4"/>${word(0, 7.500, 'N')}</g>`;
  const [sx, sy] = trip.land.goal.square;
  const gold = trip.clue && letters && !trip.done ? `<rect x="${left + sx * SQUARE}" y="${top + H - (sy + 1) * SQUARE}" width="${SQUARE}" height="${SQUARE}" fill="#ffd23f" fill-opacity="0.6" stroke="#fffaf0" stroke-width="0.9"/>` : '';
  // The puzzle still to do: the compass stone, if this trip has it, each broken bridge, and the notes.
  const todo = gold + (!trip.trail.on ? '' : `<circle cx="${left + stone.x + 0.5}" cy="${top + stone.y + 0.5}" r="2.200" fill="#ffc94d" stroke="#1d1b2a" stroke-width="0.7"/><path d="M${left + stone.x + 0.5} ${top + stone.y - 1}l0.900 2.100h-1.800z" fill="#d8412f"/>`)
    + notesOnMap(trip).map(({ x, y }) => `<rect x="${left + x - 1.300}" y="${top + y - 1.600}" width="3.600" height="4.200" rx="0.500" fill="#fffaf0" stroke="#1d1b2a" stroke-width="0.800"/><path d="M${left + x - 0.400} ${top + y - 0.300}h1.800m-1.800 1.400h1.800" stroke="#1d1b2a" stroke-width="0.600"/>`).join('')
    + bridges.filter((b) => !b.mended).map((b) => `<path d="M${left + b.x - 0.6} ${top + b.y - 0.6}l3.200 3.200m0-3.200l-3.200 3.200" stroke="#1d1b2a" stroke-width="1.800"/><path d="M${left + b.x - 0.6} ${top + b.y - 0.6}l3.200 3.200m0-3.200l-3.200 3.200" stroke="#ff7a59" stroke-width="0.900"/>`).join('');
  // A paw print for each animal about just now, for a child with binoculars. They move, so this is drawn again.
  const paws = () => (!trip.gear.binoculars ? '' : trip.land.animals.filter((a) => !a.shot && (a.state || 'here') === 'here').map((a) => {
    const p = a.places[a.at];
    const [x, y] = p.tree || [p.x, p.y];
    return `<g transform="translate(${left + x + 0.5} ${top + y + 0.5})${big ? '' : ' scale(1.3)'}"><circle r="2" fill="#5a2d12" stroke="#fffaf0" stroke-width="0.4"/><g fill="#fffaf0"><ellipse cy="0.6" rx="0.8" ry="0.65"/><circle cx="-0.95" cy="-0.25" r="0.36"/><circle cx="-0.35" cy="-0.85" r="0.36"/><circle cx="0.35" cy="-0.85" r="0.36"/><circle cx="0.95" cy="-0.25" r="0.36"/></g></g>`;
  }).join(''));
  const box = el('div', { class: big ? 'trip-map-big' : 'trip-map', html: `<svg viewBox="0 0 ${left + W + (big ? 12 : 0)} ${top + H + foot}" role="img" aria-label="${TRIPS[trip.place].words.map}">
    <image href="${landPicture(trip)}" x="${left}" y="${top}" width="${W}" height="${H}" preserveAspectRatio="none" style="image-rendering: pixelated"/>
    <g stroke="rgba(29, 27, 42, ${big ? 0.7 : 0.35})" stroke-width="${big ? 0.35 : 0.5}">${lines}</g>${names}${todo}${marks}<g class="trip-paws">${paws()}</g>
    <circle class="trip-here" cx="${left + at.x}" cy="${top + at.y}" r="${big ? 1.8 : 2.6}" fill="#e0523f" stroke="#fff" stroke-width="${big ? 0.7 : 1}"/></svg>` });
  const here = box.querySelector('.trip-here');
  const prints = box.querySelector('.trip-paws');
  let drawn = paws();
  return { box, move({ x, y }) { const now = paws(); if (now !== drawn) { drawn = now; prints.innerHTML = now; } here.setAttribute('cx', left + x); here.setAttribute('cy', top + y); } };
}
