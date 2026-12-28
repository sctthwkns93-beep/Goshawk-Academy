// What is hidden in the school just now (Scott, 28 Dec 2026). Today's golden key comes first: the
// hourglass that opens the hatch (js/data/dig-feather.js). Everything else waits until it is found, and
// then comes out one at a time, the next once the last has been picked up, so the school is never littered.
// Anything that cannot be shown is stepped over, so nothing ever gets stuck: a hunt a parent has switched
// off, something already found today, or something that needs the internet when there is none.
// A treasure already won is never lost: it waits its turn, on another day if need be.
import { carrying, cheeseSeen, coinFound, dailyState } from './daily.js';
import { compassFound, geographyOn } from './compass.js';
import { featherFound } from './dig-feather.js';
import { treasuresWaiting } from './treasure-hunt.js';
import { inQuietHours } from './usage.js';

// The golden keys still to find today: History's hourglass, and Geography's compass for those who have that room.
export const hourglassOut = (child) => child.cave_on !== false && !featherFound(child);
export const compassOut = (child) => geographyOn(child) && !compassFound(child);
export const keysLeft = (child) => Number(hourglassOut(child)) + Number(compassOut(child));
// On the notice board, beside whatever is waiting. "keys" (Scott): the hourglass, and Geography's compass once it is live.
export const LOCKED_WORDS = 'Find today\'s golden keys first';

const cheeseLeft = (child, daily) => {
  if (!daily || daily.offline) return false;
  const t = daily.tasks.find((x) => x.kind === 'cheese');
  return !!t && !t.done && !cheeseSeen(child.id);
};
const lostLeft = (child, daily) => !(daily && daily.lostReturned) && !carrying(child.id);

// 'key', 'cheese', 'lost', 'coin', 'treasure', or null when there is nothing to find.
// daily: from dailyState. coin: true while today's coin is not found. treasures: from treasuresWaiting.
export function huntNow(child, { daily, coin, treasures }) {
  if (inQuietHours(child)) return null;
  if (keysLeft(child)) return 'key';
  if (cheeseLeft(child, daily)) return 'cheese';
  if (lostLeft(child, daily)) return 'lost';
  if (coin) return 'coin';
  return treasures.length ? 'treasure' : null;
}

// For the end of a lesson that has won a treasure: is it already sparkling, or waiting its turn?
export async function treasureIsOut(child) {
  if (inQuietHours(child) || keysLeft(child)) return false;
  const [daily, found, treasures] = await Promise.all([dailyState(child.id), coinFound(child.id), treasuresWaiting(child.id)]);
  return huntNow(child, { daily, coin: !found, treasures }) === 'treasure';
}
