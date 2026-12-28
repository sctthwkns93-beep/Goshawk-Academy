// The golden compass that opens the hatch to the Old Geography Room (Scott, 28 Dec 2026). It works just as
// the golden hourglass does (js/data/dig-feather.js), with a question about directions in place of a times
// table. Kept with the rest of the dig (js/data/dig-save.js):
//   compass: the day it was found. geo_hatch: the day the lid was opened with it.
//   compass_fled: { day, n }, how many times it has moved that day. compass_ask: { day, n, ask, answers }.
import { directionQuestion } from '../content/geography.js';
import { localDay } from './progress.js';
import { changeDig, digOf, sendDig } from './dig-save.js';
import { featherFor, hidingPlace } from './dig-feather.js';
import { isTester } from './rewards.js';

// Not ready for the children yet: only the Tester has the compass and the room. TO OPEN IT TO EVERY CHILD:
// make this true, give the room its own parent switch, and change the tour's caption and the hatch's words.
const FOR_EVERYONE = false;
export const geographyOn = (child) => FOR_EVERYONE || isTester(child.id);

// The Tester's is always in plain sight in front of the hall pond (Scott), beside the hourglass's places.
const TESTER_PLACES = [{ room: 'atrium', x: 20, y: 16, ox: 0, oy: 0 }, { room: 'atrium', x: 21, y: 16, ox: 0, oy: 0 }];

const fledToday = (child) => { const { compass_fled: f } = digOf(child); return f && f.day === localDay() ? f.n : 0; };

// Where it is now for this child. The same hiding places as the hourglass, in an order of its own, and
// never in the room where the hourglass is.
export function compassFor(child, day = localDay()) {
  const moves = fledToday(child);
  if (isTester(child.id)) return TESTER_PLACES[moves % 2];
  return hidingPlace(child, 'compass', moves, day, featherFor(child, day).room);
}

export function compassQuestion(child) {
  const n = fledToday(child);
  const { compass_ask: ask } = digOf(child);
  if (ask && ask.day === localDay() && ask.n === n) return ask;
  const fresh = { day: localDay(), n, ...directionQuestion(child.year_group) };
  changeDig(child, { compass_ask: fresh });
  return fresh;
}
export function compassFlees(child) { changeDig(child, { compass_fled: { day: localDay(), n: fledToday(child) + 1 } }); sendDig(child); }

export const compassFound = (child) => digOf(child).compass === localDay();
export const geoHatchOpen = (child) => digOf(child).geo_hatch === localDay();
export function findCompass(child) { changeDig(child, { compass: localDay() }); sendDig(child); }
export function openGeoHatch(child) { changeDig(child, { geo_hatch: localDay() }); sendDig(child); }
